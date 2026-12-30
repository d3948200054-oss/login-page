import "server-only";

import { cookies } from "next/headers";
import {
  getUserBySessionToken,
  SESSION_COOKIE,
} from "@/lib/auth-service";

export {
  authenticateUser,
  createSession,
  registerUser,
  revokeSession,
  SESSION_COOKIE,
  SESSION_DURATION_SECONDS,
} from "@/lib/auth-service";

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return getUserBySessionToken(token);
}

export async function setSessionCookie(token, expiresAt) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });
}
