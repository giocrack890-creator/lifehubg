import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Habit } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { dateKey, getWeekDays } from "@/lib/dateHelpers";
import { format, parseISO, subDays } from "date-fns";

interface HabitosStore {
  habits: Habit[];
  addHabit: (h: Omit<Habit, "id" | "completions" | "createdAt">) => void;
  updateHabit: (id: string, partial: Partial<Habit>) => void;
  deleteHabit: (id: string) => void;
  toggleCompletion: (habitId: string, date?: string) => void;
  setHabits: (habits: Habit[]) => void;
}

export const useHabitosStore = create<HabitosStore>()(
  persist(
    (set, get) => ({
      habits: [],

      addHabit: (data) => {
        const habit: Habit = {
          ...data,
          id: generateId(),
          completions: {},
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ habits: [...s.habits, habit] }));
      },

      updateHabit: (id, partial) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === id ? { ...h, ...partial } : h)),
        })),

      deleteHabit: (id) =>
        set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      toggleCompletion: (habitId, date) => {
        const key = date ?? dateKey(new Date());
        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== habitId) return h;
            const done = !!h.completions[key];
            const completions = { ...h.completions };
            if (done) delete completions[key];
            else completions[key] = true;
            return { ...h, completions };
          }),
        }));
      },

      setHabits: (habits) => set({ habits }),
    }),
    { name: "lifehub-habitos" }
  )
);

export function getStreak(habit: Habit): number {
  let streak = 0;
  let d = new Date();
  const key = dateKey(d);
  if (!habit.completions[key]) {
    d = subDays(d, 1);
  }
  while (habit.completions[dateKey(d)]) {
    streak++;
    d = subDays(d, 1);
  }
  return streak;
}

export function getLongestStreak(habit: Habit): number {
  const dates = Object.keys(habit.completions)
    .filter((k) => habit.completions[k])
    .sort();
  if (dates.length === 0) return 0;
  let max = 1;
  let current = 1;
  for (let i = 1; i < dates.length; i++) {
    const prev = parseISO(dates[i - 1]);
    const curr = parseISO(dates[i]);
    const diff = Math.round(
      (curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diff === 1) {
      current++;
      max = Math.max(max, current);
    } else {
      current = 1;
    }
  }
  return max;
}

export function getMonthCompletionRate(habit: Habit): number {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  let total = 0;
  let done = 0;
  for (let d = 1; d <= 31; d++) {
    const date = new Date(year, month, d);
    if (date.getMonth() !== month) break;
    total++;
    if (habit.completions[dateKey(date)]) done++;
  }
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export function useHabitStats() {
  const habits = useHabitosStore((s) => s.habits ?? []);
  const today = dateKey(new Date());

  const completedToday = habits.filter((h) => h.completions[today]).length;
  const bestStreak = habits.reduce(
    (max, h) => Math.max(max, getStreak(h)),
    0
  );
  const perfectDays = 0;

  return {
    total: habits.length,
    completedToday,
    bestStreak,
    perfectDays,
  };
}
