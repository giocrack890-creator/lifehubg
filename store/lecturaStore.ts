import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { MediaItem } from "@/lib/types";
import { generateId } from "@/lib/utils";

interface LecturaStore {
  items: MediaItem[];
  addItem: (item: Omit<MediaItem, "id" | "createdAt">) => void;
  updateItem: (id: string, partial: Partial<MediaItem>) => void;
  deleteItem: (id: string) => void;
  setItems: (items: MediaItem[]) => void;
}

export const useLecturaStore = create<LecturaStore>()(
  persist(
    (set) => ({
      items: [],

      addItem: (data) => {
        const item: MediaItem = {
          ...data,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ items: [...s.items, item] }));
      },

      updateItem: (id, partial) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, ...partial } : i)),
        })),

      deleteItem: (id) =>
        set((s) => ({ items: s.items.filter((i) => i.id !== id) })),

      setItems: (items) => set({ items }),
    }),
    { name: "lifehub-lectura" }
  )
);
