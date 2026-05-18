import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Area, UserSettings } from "@/lib/types";

export const defaultSettings: UserSettings = {
  name: "Usuario",
  avatar: "🌟",
  timezone: typeof Intl !== "undefined"
    ? Intl.DateTimeFormat().resolvedOptions().timeZone
    : "America/Argentina/Buenos_Aires",
  theme: "system",
  weekStartsOn: 1,
  timeFormat: "24h",
  currency: "ARS",
  primaryColor: "#6366f1",
  areasOfInterest: ["trabajo", "personal", "salud"],
  onboardingComplete: false,
  compactSidebar: false,
};

interface SettingsStore {
  settings: UserSettings;
  updateSettings: (partial: Partial<UserSettings>) => void;
  setOnboardingComplete: (value: boolean) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: defaultSettings,
      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),
      setOnboardingComplete: (value) =>
        set((s) => ({ settings: { ...s.settings, onboardingComplete: value } })),
      resetSettings: () => set({ settings: defaultSettings }),
    }),
    {
      name: "lifehub-settings",
      merge: (persisted, current) => {
        const p = persisted as Partial<SettingsStore> | undefined;
        return {
          ...current,
          settings: { ...defaultSettings, ...p?.settings },
        };
      },
    }
  )
);

export function useUserSettings(): UserSettings {
  return useSettingsStore((s) => s.settings ?? defaultSettings);
}

export function getAreaColor(area: Area): string {
  const colors: Record<Area, string> = {
    trabajo: "#6366f1",
    personal: "#ec4899",
    salud: "#22c55e",
    finanzas: "#f59e0b",
    aprendizaje: "#3b82f6",
    hogar: "#a855f7",
    social: "#14b8a6",
  };
  return colors[area];
}
