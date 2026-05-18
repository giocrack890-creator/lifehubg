import { getIronSession, type SessionOptions } from "iron-session";
import { cookies } from "next/headers";
import type { AuthUser } from "./types";

export interface SessionData {
  user?: AuthUser;
  isLoggedIn: boolean;
}

function resolveAuthSecret(): string {
  const secret = (
    process.env.AUTH_SECRET ?? "lifehub-dev-secret-cambiar-en-produccion-32chars"
  ).trim();
  if (secret.length < 32) {
    throw new Error("AUTH_SECRET_TOO_SHORT");
  }
  return secret;
}

export function getSessionOptions(): SessionOptions {
  const secret = resolveAuthSecret();

  return {
    password: secret,
    cookieName: "lifehub_session",
    cookieOptions: {
      secure: process.env.NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    },
  };
}

export async function getSession() {
  return getIronSession<SessionData>(cookies(), getSessionOptions());
}
