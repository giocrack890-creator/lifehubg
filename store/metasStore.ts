import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Goal, Milestone, ProgressLog } from "@/lib/types";
import { generateId } from "@/lib/utils";

interface MetasStore {
  goals: Goal[];
  addGoal: (g: Omit<Goal, "id" | "createdAt" | "progressLogs"> & { milestones?: Milestone[] }) => void;
  updateGoal: (id: string, partial: Partial<Goal>) => void;
  deleteGoal: (id: string) => void;
  toggleMilestone: (goalId: string, milestoneId: string) => void;
  addProgressLog: (goalId: string, note: string, value?: number) => void;
  completeGoal: (id: string) => void;
  setGoals: (goals: Goal[]) => void;
}

export function getGoalProgress(goal: Goal): number {
  if (goal.measurement.type === "binary") {
    return goal.status === "completada" ? 100 : 0;
  }
  if (goal.measurement.type === "numeric") {
    const { current, target } = goal.measurement;
    return target === 0 ? 0 : Math.min(100, Math.round((current / target) * 100));
  }
  return goal.measurement.current;
}

export const useMetasStore = create<MetasStore>()(
  persist(
    (set, get) => ({
      goals: [],

      addGoal: (data) => {
        const goal: Goal = {
          ...data,
          id: generateId(),
          milestones: data.milestones ?? [],
          progressLogs: [],
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ goals: [...s.goals, goal] }));
      },

      updateGoal: (id, partial) =>
        set((s) => ({
          goals: s.goals.map((g) => (g.id === id ? { ...g, ...partial } : g)),
        })),

      deleteGoal: (id) =>
        set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      toggleMilestone: (goalId, milestoneId) =>
        set((s) => ({
          goals: s.goals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  milestones: g.milestones.map((m) =>
                    m.id === milestoneId
                      ? { ...m, completed: !m.completed }
                      : m
                  ),
                }
              : g
          ),
        })),

      addProgressLog: (goalId, note, value) => {
        const log: ProgressLog = {
          id: generateId(),
          date: new Date().toISOString(),
          note,
          value,
        };
        set((s) => ({
          goals: s.goals.map((g) => {
            if (g.id !== goalId) return g;
            const updated = { ...g, progressLogs: [log, ...g.progressLogs] };
            if (value !== undefined && g.measurement.type === "numeric") {
              updated.measurement = {
                ...g.measurement,
                current: value,
              };
            }
            if (value !== undefined && g.measurement.type === "percentage") {
              updated.measurement = { type: "percentage", current: value };
            }
            return updated;
          }),
        }));
      },

      completeGoal: (id) =>
        get().updateGoal(id, {
          status: "completada",
          completedAt: new Date().toISOString(),
        }),

      setGoals: (goals) => set({ goals }),
    }),
    { name: "lifehub-metas" }
  )
);
