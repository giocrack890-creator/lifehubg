import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { DashboardState, Notification } from "@/lib/types";
import { dateKey } from "@/lib/dateHelpers";
import { generateId } from "@/lib/utils";

interface UIStore {
  sidebarCollapsed: boolean;
  searchOpen: boolean;
  quickAddOpen: boolean;
  mobileMenuOpen: boolean;
  notifications: Notification[];
  dashboard: DashboardState;
  toggleSidebar: () => void;
  setSearchOpen: (open: boolean) => void;
  setQuickAddOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  addNotification: (n: Omit<Notification, "id" | "read" | "createdAt">) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  setMITs: (taskIds: string[]) => void;
}

export const useUIStore = create<UIStore>()(
  persist(
    (set, get) => ({
      sidebarCollapsed: false,
      searchOpen: false,
      quickAddOpen: false,
      mobileMenuOpen: false,
      notifications: [],
      dashboard: { mits: [], mitsDate: dateKey(new Date()) },

      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      setSearchOpen: (open) => set({ searchOpen: open }),
      setQuickAddOpen: (open) => set({ quickAddOpen: open }),
      setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),

      addNotification: (n) =>
        set((s) => ({
          notifications: [
            {
              ...n,
              id: generateId(),
              read: false,
              createdAt: new Date().toISOString(),
            },
            ...s.notifications,
          ].slice(0, 50),
        })),

      markNotificationRead: (id) =>
        set((s) => ({
          notifications: s.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      setMITs: (taskIds) =>
        set({
          dashboard: { mits: taskIds, mitsDate: dateKey(new Date()) },
        }),
    }),
    {
      name: "lifehub-ui",
      merge: (persisted, current) => {
        const p = persisted as Partial<UIStore> | undefined;
        const today = dateKey(new Date());
        return {
          ...current,
          ...p,
          notifications: p?.notifications ?? [],
          dashboard: p?.dashboard ?? { mits: [], mitsDate: today },
        };
      },
    }
  )
);

export function getTodayMITs(): string[] {
  const { dashboard } = useUIStore.getState();
  if (!dashboard?.mits) return [];
  const today = dateKey(new Date());
  if (dashboard.mitsDate !== today) return [];
  return dashboard.mits;
}
