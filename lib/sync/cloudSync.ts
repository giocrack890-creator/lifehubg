"use client";

import {
  exportAllDataAsObject,
  importAllData,
} from "@/lib/dataPersistence";

export async function pullUserData(): Promise<{
  ok: boolean;
  hadCloudData: boolean;
  error?: string;
}> {
  try {
    const res = await fetch("/api/sync", { cache: "no-store" });
    const json = await res.json();

    if (res.status === 401) {
      return { ok: false, hadCloudData: false, error: "Sesión expirada" };
    }
    if (!res.ok) {
      return { ok: false, hadCloudData: false, error: json.error ?? "Error al descargar" };
    }

    if (!json.data) {
      return { ok: true, hadCloudData: false };
    }

    const imported = await importAllData(JSON.stringify(json.data));
    return { ok: imported, hadCloudData: true, error: imported ? undefined : "Datos inválidos" };
  } catch (e) {
    return {
      ok: false,
      hadCloudData: false,
      error: e instanceof Error ? e.message : "Error al descargar",
    };
  }
}

export async function pushUserData(): Promise<{ ok: boolean; error?: string }> {
  try {
    const payload = await exportAllDataAsObject();
    const res = await fetch("/api/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: payload }),
    });
    const json = await res.json();

    if (!res.ok) {
      return { ok: false, error: json.error ?? "Error al subir" };
    }
    return { ok: true };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "Error al subir",
    };
  }
}

export async function syncOnLogin(): Promise<{ ok: boolean; error?: string }> {
  const pull = await pullUserData();
  if (!pull.ok) return { ok: false, error: pull.error };

  if (!pull.hadCloudData) {
    return pushUserData();
  }

  return { ok: true };
}
