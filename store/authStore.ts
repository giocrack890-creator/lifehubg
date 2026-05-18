"use client";

import { create } from "zustand";
import type { AuthUser } from "@/lib/auth/types";

export type SyncStatus = "idle" | "syncing" | "synced" | "error";

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  syncStatus: SyncStatus;
  syncError: string | null;
  setUser: (user: AuthUser | null) => void;
  setLoading: (loading: boolean) => void;
  setSyncStatus: (status: SyncStatus, error?: string | null) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,
  syncStatus: "idle",
  syncError: null,
  setUser: (user) => set({ user }),
  setLoading: (loading) => set({ loading }),
  setSyncStatus: (syncStatus, syncError = null) => set({ syncStatus, syncError }),
  reset: () =>
    set({ user: null, loading: false, syncStatus: "idle", syncError: null }),
}));
