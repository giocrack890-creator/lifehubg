"use client";

import { useEffect } from "react";
import { fetchSession } from "@/lib/auth/actions";
import { syncOnLogin } from "@/lib/sync/cloudSync";
import { useAuthStore } from "@/store/authStore";
import { useCloudSync } from "@/hooks/useCloudSync";
import { toast } from "sonner";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);
  const setSyncStatus = useAuthStore((s) => s.setSyncStatus);
  useCloudSync();

  useEffect(() => {
    const syncUserData = async () => {
      setSyncStatus("syncing");
      const result = await syncOnLogin();
      if (result.ok) {
        setSyncStatus("synced");
      } else {
        setSyncStatus("error", result.error ?? "Error de sincronización");
        toast.error(result.error ?? "No se pudieron sincronizar los datos");
      }
    };

    void fetchSession().then(async (user) => {
      setUser(user);
      setLoading(false);
      if (user) await syncUserData();
    });
  }, [setUser, setLoading, setSyncStatus]);

  return <>{children}</>;
}
