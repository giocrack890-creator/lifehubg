import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { JournalEntry } from "@/lib/types";
import { generateId } from "@/lib/utils";

interface DiarioStore {
  entries: JournalEntry[];
  addEntry: (e: Omit<JournalEntry, "id" | "createdAt">) => void;
  updateEntry: (id: string, partial: Partial<JournalEntry>) => void;
  deleteEntry: (id: string) => void;
  getEntryByDate: (date: string) => JournalEntry | undefined;
  setEntries: (entries: JournalEntry[]) => void;
}

export const useDiarioStore = create<DiarioStore>()(
  persist(
    (set, get) => ({
      entries: [],

      addEntry: (data) => {
        const entry: JournalEntry = {
          ...data,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ entries: [entry, ...s.entries] }));
      },

      updateEntry: (id, partial) =>
        set((s) => ({
          entries: s.entries.map((e) =>
            e.id === id ? { ...e, ...partial } : e
          ),
        })),

      deleteEntry: (id) =>
        set((s) => ({ entries: s.entries.filter((e) => e.id !== id) })),

      getEntryByDate: (date) =>
        get().entries.find((e) => e.date === date),

      setEntries: (entries) => set({ entries }),
    }),
    { name: "lifehub-diario" }
  )
);
