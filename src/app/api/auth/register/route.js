import { NextResponse } from "next/server";
import { registrationSchema } from "@/lib/auth-validation";
import { registerUser } from "@/lib/auth";
import { hasTrustedOrigin, readJsonBody } from "@/lib/http";

export async function POST(request) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  }

  const body = await readJsonBody(request);
  if (!body.ok) {
    return NextResponse.json({ error: body.message }, { status: body.status });
  }

  const parsed = registrationSchema.safeParse(body.value);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a name, a valid email, and a password of at least 12 characters." },
      { status: 400 },
    );
  }

  await registerUser(parsed.data);

  return NextResponse.json(
    { message: "If this email can be registered, your account is ready. Try signing in." },
    { status: 202 },
  );
}
