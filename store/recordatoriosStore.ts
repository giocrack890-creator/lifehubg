import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Reminder, ReminderRecurrence, Area } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { advanceReminderDateTime } from "@/lib/reminders/scheduler";

interface RecordatoriosStore {
  reminders: Reminder[];
  addReminder: (input: {
    title: string;
    dateTime: string;
    notes?: string;
    recurrence?: ReminderRecurrence;
    area?: Area;
  }) => Reminder;
  updateReminder: (id: string, partial: Partial<Reminder>) => void;
  deleteReminder: (id: string) => void;
  completeReminder: (id: string) => void;
  snoozeReminder: (id: string, minutes: number) => void;
  markNotified: (id: string) => void;
  rescheduleRecurring: (id: string) => void;
  setReminders: (reminders: Reminder[]) => void;
}

export const useRecordatoriosStore = create<RecordatoriosStore>()(
  persist(
    (set, get) => ({
      reminders: [],

      addReminder: (input) => {
        const now = new Date().toISOString();
        const reminder: Reminder = {
          id: generateId(),
          title: input.title.trim(),
          notes: input.notes?.trim() || undefined,
          dateTime: input.dateTime,
          recurrence: input.recurrence ?? "none",
          area: input.area ?? "personal",
          status: "pending",
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ reminders: [reminder, ...s.reminders] }));
        return reminder;
      },

      updateReminder: (id, partial) =>
        set((s) => ({
          reminders: s.reminders.map((r) =>
            r.id === id ? { ...r, ...partial, updatedAt: new Date().toISOString() } : r
          ),
        })),

      deleteReminder: (id) =>
        set((s) => ({ reminders: s.reminders.filter((r) => r.id !== id) })),

      completeReminder: (id) =>
        set((s) => ({
          reminders: s.reminders.map((r) =>
            r.id === id
              ? { ...r, status: "done", updatedAt: new Date().toISOString() }
              : r
          ),
        })),

      snoozeReminder: (id, minutes) => {
        const until = new Date(Date.now() + minutes * 60_000).toISOString();
        get().updateReminder(id, { snoozedUntil: until, notifiedAt: undefined });
      },

      markNotified: (id) =>
        get().updateReminder(id, { notifiedAt: new Date().toISOString(), snoozedUntil: undefined }),

      rescheduleRecurring: (id) => {
        const r = get().reminders.find((x) => x.id === id);
        if (!r || r.recurrence === "none") return;
        const next = advanceReminderDateTime(r.dateTime, r.recurrence);
        if (!next) return;
        get().updateReminder(id, {
          dateTime: next,
          notifiedAt: undefined,
          status: "pending",
        });
      },

      setReminders: (reminders) => set({ reminders }),
    }),
    { name: "lifehub-recordatorios" }
  )
);
