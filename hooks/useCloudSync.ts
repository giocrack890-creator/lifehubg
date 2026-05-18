"use client";

import { useEffect, useRef } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { pushUserData } from "@/lib/sync/cloudSync";
import { useAuthStore } from "@/store/authStore";
import { useTareasStore } from "@/store/tareasStore";
import { useHabitosStore } from "@/store/habitosStore";
import { useMetasStore } from "@/store/metasStore";
import { useAgendaStore } from "@/store/agendaStore";
import { useNotasStore } from "@/store/notasStore";
import { useDiarioStore } from "@/store/diarioStore";
import { useIdeasStore } from "@/store/ideasStore";
import { useFinanzasStore } from "@/store/finanzasStore";
import { useLecturaStore } from "@/store/lecturaStore";
import { useSettingsStore } from "@/store/settingsStore";

const SYNC_DEBOUNCE_MS = 2000;

const DATA_STORES = [
  useTareasStore,
  useHabitosStore,
  useMetasStore,
  useAgendaStore,
  useNotasStore,
  useDiarioStore,
  useIdeasStore,
  useFinanzasStore,
  useLecturaStore,
  useSettingsStore,
] as const;

export function useCloudSync() {
  const user = useAuthStore((s) => s.user);
  const setSyncStatus = useAuthStore((s) => s.setSyncStatus);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const syncingRef = useRef(false);

  useEffect(() => {
    if (!isSupabaseConfigured() || !user?.id) return;

    const schedulePush = () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(async () => {
        if (syncingRef.current) return;
        syncingRef.current = true;
        setSyncStatus("syncing");

        const result = await pushUserData(user.id);
        setSyncStatus(result.ok ? "synced" : "error", result.error ?? null);
        syncingRef.current = false;
      }, SYNC_DEBOUNCE_MS);
    };

    const unsubs = DATA_STORES.map((store) => store.subscribe(schedulePush));

    return () => {
      unsubs.forEach((u) => u());
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [user?.id, setSyncStatus]);
}
