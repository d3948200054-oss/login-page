import { NextResponse } from "next/server";
import { clearSessionCookie, revokeSession, SESSION_COOKIE } from "@/lib/auth";
import { hasTrustedOrigin } from "@/lib/http";
import { cookies } from "next/headers";

export async function POST(request) {
  if (!hasTrustedOrigin(request)) {
    return NextResponse.json({ error: "Request origin is not allowed." }, { status: 403 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) await revokeSession(token);
  await clearSessionCookie();

  return NextResponse.json({ message: "Signed out." }, { headers: { "Cache-Control": "no-store" } });
}
