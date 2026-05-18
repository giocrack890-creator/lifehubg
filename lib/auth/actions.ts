"use client";

import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export async function signInWithEmail(email: string, password: string) {
  if (!isSupabaseConfigured()) {
    return { ok: false as const, error: "Supabase no está configurado. Añade las variables en .env.local" };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}

export async function signUpWithEmail(email: string, password: string) {
  if (!isSupabaseConfigured()) {
    return { ok: false as const, error: "Supabase no está configurado. Añade las variables en .env.local" };
  }

  const supabase = createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });

  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const, needsConfirmation: true as const };
}

export async function signOut() {
  if (!isSupabaseConfigured()) return { ok: true as const };

  const supabase = createClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false as const, error: error.message };
  return { ok: true as const };
}
