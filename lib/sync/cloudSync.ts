"use client";

import { createClient } from "@/lib/supabase/client";
import {
  exportAllDataAsObject,
  importAllData,
} from "@/lib/dataPersistence";
export async function pullUserData(userId: string): Promise<{
  ok: boolean;
  hadCloudData: boolean;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("user_data")
      .select("data")
      .eq("user_id", userId)
      .maybeSingle();

    if (error) return { ok: false, hadCloudData: false, error: error.message };

    if (!data?.data) {
      return { ok: true, hadCloudData: false };
    }

    const imported = await importAllData(
      typeof data.data === "string" ? data.data : JSON.stringify(data.data)
    );
    return { ok: imported, hadCloudData: true, error: imported ? undefined : "Datos inválidos" };
  } catch (e) {
    return {
      ok: false,
      hadCloudData: false,
      error: e instanceof Error ? e.message : "Error al descargar",
    };
  }
}

export async function pushUserData(userId: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const supabase = createClient();
    const payload = await exportAllDataAsObject();

    const { error } = await supabase.from("user_data").upsert(
      {
        user_id: userId,
        data: payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) return { ok: false, error: error.message };
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Error al subir",
    };
  }
}

export async function syncOnLogin(userId: string): Promise<{ ok: boolean; error?: string }> {
  const pull = await pullUserData(userId);
  if (!pull.ok) return { ok: false, error: pull.error };

  if (!pull.hadCloudData) {
    const push = await pushUserData(userId);
    return push;
  }

  return { ok: true };
}
