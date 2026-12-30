import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { prisma } from "@/lib/prisma";
import {
  authenticateUser,
  createSession,
  getUserBySessionToken,
  hashSessionToken,
  registerUser,
} from "@/lib/auth-service";
import { loginSchema, registrationSchema } from "@/lib/auth-validation";
import { hasTrustedOrigin, readJsonBody } from "@/lib/http";

beforeEach(async () => {
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();
});

after(async () => {
  await prisma.$disconnect();
});

test("registration hashes passwords, handles duplicates, and rejects invalid credentials", async () => {
  const input = {
    name: "Avery",
    email: "avery@example.com",
    password: "correct-horse-battery",
  };

  assert.equal(await registerUser(input), "created");
  assert.equal(await registerUser(input), "already-exists");

  const stored = await prisma.user.findUnique({ where: { email: input.email } });
  assert.ok(stored?.passwordHash.startsWith("$argon2id$"));
  assert.notEqual(stored?.passwordHash, input.password);

  assert.deepEqual(await authenticateUser(input.email, input.password), {
    id: stored?.id,
    name: input.name,
    email: input.email,
  });
  assert.equal(await authenticateUser(input.email, "wrong-password"), null);
  assert.equal(await authenticateUser("missing@example.com", "wrong-password"), null);
});

test("expired session tokens are rejected and removed", async () => {
  const input = {
    name: "Avery",
    email: "avery@example.com",
    password: "correct-horse-battery",
  };
  await registerUser(input);
  const user = await prisma.user.findUniqueOrThrow({ where: { email: input.email } });
  const session = await createSession(user.id);
  await prisma.session.update({
    where: { tokenHash: hashSessionToken(session.token) },
    data: { expiresAt: new Date(Date.now() - 1_000) },
  });

  assert.equal(await getUserBySessionToken(session.token), null);
  assert.equal(await prisma.session.count(), 0);
});

test("input schemas normalize email and reject weak passwords and unknown properties", () => {
  assert.equal(
    registrationSchema.safeParse({
      name: " Avery ",
      email: "AVERY@example.com",
      password: "correct-horse-battery",
    }).data?.email,
    "avery@example.com",
  );
  assert.equal(
    registrationSchema.safeParse({
      name: "Avery",
      email: "avery@example.com",
      password: "short",
    }).success,
    false,
  );
  assert.equal(
    loginSchema.safeParse({
      email: "avery@example.com",
      password: "password",
      isAdmin: true,
    }).success,
    false,
  );
});

test("mutations require the trusted origin and JSON bodies are bounded", async () => {
  const trustedRequest = new Request("http://localhost:3000/api/auth/login", {
    headers: { origin: "http://localhost:3000" },
  });
  const foreignRequest = new Request("http://localhost:3000/api/auth/login", {
    headers: { origin: "https://attacker.example" },
  });

  assert.equal(hasTrustedOrigin(trustedRequest), true);
  assert.equal(hasTrustedOrigin(foreignRequest), false);

  const invalidJson = await readJsonBody(
    new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{",
    }),
  );
  assert.equal(invalidJson.ok, false);

  const tooLarge = await readJsonBody(
    new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": "4097" },
      body: "{}",
    }),
  );
  assert.equal(tooLarge.ok, false);
  if (!tooLarge.ok) assert.equal(tooLarge.status, 413);

  assert.equal(registrationSchema.safeParse({}).success, false);
});
