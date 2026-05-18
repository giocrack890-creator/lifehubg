"use client";

import { DATA_VERSION_KEY, CURRENT_DATA_VERSION } from "./constants";
import { dateKey } from "@/lib/dateHelpers";

const CONTENT_STORAGE_KEYS = [
  "lifehub-tareas",
  "lifehub-habitos",
  "lifehub-metas",
  "lifehub-agenda",
  "lifehub-notas",
  "lifehub-diario",
  "lifehub-ideas",
  "lifehub-finanzas",
  "lifehub-lectura",
  "lifehub-recordatorios",
  "lifehub-seeded",
] as const;

/** Solo toca localStorage. Devuelve true si hubo limpieza de datos viejos. */
export function migrateStorageIfNeeded(): boolean {
  if (typeof window === "undefined") return false;

  try {
    const version = localStorage.getItem(DATA_VERSION_KEY);
    const hadSampleSeed = localStorage.getItem("lifehub-seeded") === "true";

    if (version === CURRENT_DATA_VERSION && !hadSampleSeed) return false;

    const settingsBackup = localStorage.getItem("lifehub-settings");

    for (const key of CONTENT_STORAGE_KEYS) {
      localStorage.removeItem(key);
    }

    if (settingsBackup) {
      localStorage.setItem("lifehub-settings", settingsBackup);
    }

    localStorage.setItem(DATA_VERSION_KEY, CURRENT_DATA_VERSION);
    return true;
  } catch {
    return false;
  }
}

export async function resetStoresAfterMigration() {
  const { useTareasStore } = await import("@/store/tareasStore");
  const { useHabitosStore } = await import("@/store/habitosStore");
  const { useMetasStore } = await import("@/store/metasStore");
  const { useAgendaStore } = await import("@/store/agendaStore");
  const { useNotasStore } = await import("@/store/notasStore");
  const { useIdeasStore } = await import("@/store/ideasStore");
  const { useFinanzasStore } = await import("@/store/finanzasStore");
  const { useLecturaStore } = await import("@/store/lecturaStore");
  const { useDiarioStore } = await import("@/store/diarioStore");
  const { useRecordatoriosStore } = await import("@/store/recordatoriosStore");
  const { useUIStore } = await import("@/store/uiStore");

  const today = dateKey(new Date());

  useTareasStore.getState().setTasks([]);
  useHabitosStore.getState().setHabits([]);
  useMetasStore.getState().setGoals([]);
  useAgendaStore.getState().setEvents([]);
  useNotasStore.getState().setNotes([]);
  useNotasStore.getState().setFolders([]);
  useIdeasStore.getState().setIdeas([]);
  useFinanzasStore.getState().setTransactions([]);
  useFinanzasStore.setState({ budgets: [] });
  useLecturaStore.getState().setItems([]);
  useDiarioStore.getState().setEntries([]);
  useRecordatoriosStore.getState().setReminders([]);
  useUIStore.setState({
    notifications: [],
    dashboard: { mits: [], mitsDate: today },
  });
}

export async function exportAllDataAsObject() {
  const { useTareasStore } = await import("@/store/tareasStore");
  const { useHabitosStore } = await import("@/store/habitosStore");
  const { useMetasStore } = await import("@/store/metasStore");
  const { useAgendaStore } = await import("@/store/agendaStore");
  const { useNotasStore } = await import("@/store/notasStore");
  const { useIdeasStore } = await import("@/store/ideasStore");
  const { useFinanzasStore } = await import("@/store/finanzasStore");
  const { useLecturaStore } = await import("@/store/lecturaStore");
  const { useDiarioStore } = await import("@/store/diarioStore");
  const { useRecordatoriosStore } = await import("@/store/recordatoriosStore");
  const { useSettingsStore } = await import("@/store/settingsStore");

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    tareas: useTareasStore.getState().tasks ?? [],
    habitos: useHabitosStore.getState().habits ?? [],
    metas: useMetasStore.getState().goals ?? [],
    agenda: useAgendaStore.getState().events ?? [],
    notas: useNotasStore.getState().notes ?? [],
    folders: useNotasStore.getState().folders ?? [],
    diario: useDiarioStore.getState().entries ?? [],
    ideas: useIdeasStore.getState().ideas ?? [],
    finanzas: useFinanzasStore.getState().transactions ?? [],
    budgets: useFinanzasStore.getState().budgets ?? [],
    lectura: useLecturaStore.getState().items ?? [],
    recordatorios: useRecordatoriosStore.getState().reminders ?? [],
    settings: useSettingsStore.getState().settings,
  };
}

export async function exportAllData(): Promise<string> {
  return JSON.stringify(await exportAllDataAsObject(), null, 2);
}

export async function importAllData(json: string): Promise<boolean> {
  try {
    const data = JSON.parse(json);
    const { useTareasStore } = await import("@/store/tareasStore");
    const { useHabitosStore } = await import("@/store/habitosStore");
    const { useMetasStore } = await import("@/store/metasStore");
    const { useAgendaStore } = await import("@/store/agendaStore");
    const { useNotasStore } = await import("@/store/notasStore");
    const { useIdeasStore } = await import("@/store/ideasStore");
    const { useFinanzasStore } = await import("@/store/finanzasStore");
    const { useLecturaStore } = await import("@/store/lecturaStore");
    const { useDiarioStore } = await import("@/store/diarioStore");
    const { useRecordatoriosStore } = await import("@/store/recordatoriosStore");
    const { useSettingsStore } = await import("@/store/settingsStore");

    if (data.tareas) useTareasStore.getState().setTasks(data.tareas);
    if (data.habitos) useHabitosStore.getState().setHabits(data.habitos);
    if (data.metas) useMetasStore.getState().setGoals(data.metas);
    if (data.agenda) useAgendaStore.getState().setEvents(data.agenda);
    if (data.notas) useNotasStore.getState().setNotes(data.notas);
    if (data.folders) useNotasStore.getState().setFolders(data.folders);
    if (data.diario) useDiarioStore.getState().setEntries(data.diario);
    if (data.ideas) useIdeasStore.getState().setIdeas(data.ideas);
    if (data.finanzas) useFinanzasStore.getState().setTransactions(data.finanzas);
    if (data.budgets) useFinanzasStore.setState({ budgets: data.budgets });
    if (data.lectura) useLecturaStore.getState().setItems(data.lectura);
    if (data.recordatorios) useRecordatoriosStore.getState().setReminders(data.recordatorios);
    if (data.settings) useSettingsStore.getState().updateSettings(data.settings);
    return true;
  } catch {
    return false;
  }
}

export async function clearAllData() {
  const settingsBackup = localStorage.getItem("lifehub-settings");
  for (const key of CONTENT_STORAGE_KEYS) {
    localStorage.removeItem(key);
  }
  localStorage.removeItem("lifehub-ui");
  if (settingsBackup) {
    localStorage.setItem("lifehub-settings", settingsBackup);
  }
  await resetStoresAfterMigration();
}
