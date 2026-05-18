import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CalendarEvent } from "@/lib/types";
import { generateId } from "@/lib/utils";

interface AgendaStore {
  events: CalendarEvent[];
  addEvent: (e: Omit<CalendarEvent, "id" | "createdAt">) => void;
  updateEvent: (id: string, partial: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  moveEvent: (id: string, newDate: string) => void;
  setEvents: (events: CalendarEvent[]) => void;
}

export const useAgendaStore = create<AgendaStore>()(
  persist(
    (set) => ({
      events: [],

      addEvent: (data) => {
        const event: CalendarEvent = {
          ...data,
          id: generateId(),
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ events: [...s.events, event] }));
      },

      updateEvent: (id, partial) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === id ? { ...e, ...partial } : e
          ),
        })),

      deleteEvent: (id) =>
        set((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      moveEvent: (id, newDate) =>
        set((s) => ({
          events: s.events.map((e) =>
            e.id === id ? { ...e, date: newDate } : e
          ),
        })),

      setEvents: (events) => set({ events }),
    }),
    { name: "lifehub-agenda" }
  )
);
