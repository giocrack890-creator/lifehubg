import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Task, TaskStatus, Subtask } from "@/lib/types";
import { generateId } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import { dateKey, isInCurrentWeek } from "@/lib/dateHelpers";
import { isDueToday, isOverdue } from "@/lib/dateHelpers";

interface TareasStore {
  tasks: Task[];
  selectedIds: string[];
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => Task;
  updateTask: (id: string, partial: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  deleteTasks: (ids: string[]) => void;
  toggleTaskStatus: (id: string) => void;
  bulkUpdateStatus: (ids: string[], status: TaskStatus) => void;
  bulkArchive: (ids: string[]) => void;
  setSelectedIds: (ids: string[]) => void;
  toggleSelected: (id: string) => void;
  clearSelection: () => void;
  addSubtask: (taskId: string, title: string) => void;
  toggleSubtask: (taskId: string, subtaskId: string) => void;
  getTaskById: (id: string) => Task | undefined;
  setTasks: (tasks: Task[]) => void;
}

export const useTareasStore = create<TareasStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      selectedIds: [],

      addTask: (taskData) => {
        const now = new Date().toISOString();
        const task: Task = {
          ...taskData,
          id: generateId(),
          createdAt: now,
          updatedAt: now,
        };
        set((s) => ({ tasks: [task, ...s.tasks] }));
        return task;
      },

      updateTask: (id, partial) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? { ...t, ...partial, updatedAt: new Date().toISOString() }
              : t
          ),
        })),

      deleteTask: (id) =>
        set((s) => ({
          tasks: s.tasks.filter((t) => t.id !== id),
          selectedIds: s.selectedIds.filter((i) => i !== id),
        })),

      deleteTasks: (ids) =>
        set((s) => ({
          tasks: s.tasks.filter((t) => !ids.includes(t.id)),
          selectedIds: [],
        })),

      toggleTaskStatus: (id) => {
        const task = get().tasks.find((t) => t.id === id);
        if (!task) return;
        const next: TaskStatus =
          task.status === "completada" ? "pendiente" : "completada";
        get().updateTask(id, { status: next });
        if (next === "completada") {
          useUIStore.getState().addNotification({
            title: "Tarea completada",
            message: task.title,
            type: "tarea",
          });
        }
      },

      bulkUpdateStatus: (ids, status) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            ids.includes(t.id)
              ? { ...t, status, updatedAt: new Date().toISOString() }
              : t
          ),
          selectedIds: [],
        })),

      bulkArchive: (ids) => get().bulkUpdateStatus(ids, "archivada"),

      setSelectedIds: (ids) => set({ selectedIds: ids }),
      toggleSelected: (id) =>
        set((s) => ({
          selectedIds: s.selectedIds.includes(id)
            ? s.selectedIds.filter((i) => i !== id)
            : [...s.selectedIds, id],
        })),
      clearSelection: () => set({ selectedIds: [] }),

      addSubtask: (taskId, title) => {
        const subtask: Subtask = {
          id: generateId(),
          title,
          completed: false,
        };
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? { ...t, subtasks: [...t.subtasks, subtask] }
              : t
          ),
        }));
      },

      toggleSubtask: (taskId, subtaskId) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  subtasks: t.subtasks.map((st) =>
                    st.id === subtaskId
                      ? { ...st, completed: !st.completed }
                      : st
                  ),
                }
              : t
          ),
        })),

      getTaskById: (id) => get().tasks.find((t) => t.id === id),
      setTasks: (tasks) => set({ tasks }),
    }),
    {
      name: "lifehub-tareas",
      merge: (persisted, current) => {
        const p = persisted as Partial<TareasStore> | undefined;
        return {
          ...current,
          ...p,
          tasks: Array.isArray(p?.tasks) ? p.tasks : [],
          selectedIds: Array.isArray(p?.selectedIds) ? p.selectedIds : [],
        };
      },
    }
  )
);

export function useTaskStats() {
  const tasks = useTareasStore((s) => s.tasks ?? []);
  const today = dateKey(new Date());

  const pendingToday = tasks.filter(
    (t) =>
      t.status !== "completada" &&
      t.status !== "archivada" &&
      (isDueToday(t.dueDate) || !t.dueDate)
  ).length;

  const completedToday = tasks.filter(
    (t) =>
      t.status === "completada" &&
      t.updatedAt.startsWith(today)
  ).length;

  const completedThisWeek = tasks.filter(
    (t) => t.status === "completada" && isInCurrentWeek(t.updatedAt)
  ).length;

  const overdue = tasks.filter(
    (t) => isOverdue(t.dueDate, t.status)
  ).length;

  return { pendingToday, completedToday, completedThisWeek, overdue };
}
