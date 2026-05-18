"use client";

import type { AuthUser } from "./types";

type AuthApiPayload = { error?: string; user?: AuthUser; ok?: boolean };

async function readApiJson(res: Response): Promise<AuthApiPayload> {
  const text = await res.text();
  try {
    return JSON.parse(text) as AuthApiPayload;
  } catch {
    return {
      error: res.ok
        ? "Respuesta inválida del servidor"
        : `Error del servidor (${res.status}). Revisá el deploy en Netlify.`,
    };
  }
}

export async function signInWithEmail(email: string, password: string) {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await readApiJson(res);
  if (!res.ok) return { ok: false as const, error: data.error ?? "Error al iniciar sesión" };
  return { ok: true as const, user: data.user };
}

export async function signUpWithEmail(email: string, password: string, name?: string) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  });
  const data = await readApiJson(res);
  if (!res.ok) return { ok: false as const, error: data.error ?? "Error al registrarse" };
  return { ok: true as const, user: data.user };
}

export async function signOut() {
  const res = await fetch("/api/auth/logout", { method: "POST" });
  if (!res.ok) return { ok: false as const, error: "Error al cerrar sesión" };
  return { ok: true as const };
}

export async function fetchSession() {
  const res = await fetch("/api/auth/session", { cache: "no-store" });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user ?? null;
}
