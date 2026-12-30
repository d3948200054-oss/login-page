import argon2 from "argon2";
import { createHash, randomBytes } from "node:crypto";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const SESSION_COOKIE = "indrobeam_session";
export const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

const DUMMY_PASSWORD_HASH = argon2.hash(randomBytes(32).toString("base64url"));

export function hashSessionToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function registerUser(input) {
  const passwordHash = await argon2.hash(input.password, {
    type: argon2.argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });

  try {
    await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
      },
    });
    return "created";
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return "already-exists";
    }
    throw error;
  }
}

export async function authenticateUser(email, password) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, passwordHash: true },
  });
  const passwordHash = user?.passwordHash ?? (await DUMMY_PASSWORD_HASH);
  const matches = await argon2.verify(passwordHash, password);

  if (!user || !matches) return null;
  return { id: user.id, name: user.name, email: user.email };
}

export async function createSession(userId) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1_000);

  await prisma.session.create({
    data: {
      tokenHash: hashSessionToken(token),
      userId,
      expiresAt,
    },
  });

  return { token, expiresAt };
}

export async function getUserBySessionToken(token, now = new Date()) {
  if (!/^[A-Za-z0-9_-]{43}$/u.test(token)) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    select: {
      id: true,
      expiresAt: true,
      user: { select: { id: true, name: true, email: true } },
    },
  });

  if (!session) return null;
  if (session.expiresAt <= now) {
    await prisma.session.deleteMany({ where: { id: session.id } });
    return null;
  }

  return session.user;
}

export async function revokeSession(token) {
  if (!/^[A-Za-z0-9_-]{43}$/u.test(token)) return;
  await prisma.session.deleteMany({ where: { tokenHash: hashSessionToken(token) } });
}
