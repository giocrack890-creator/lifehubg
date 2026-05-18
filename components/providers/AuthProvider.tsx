"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { syncOnLogin } from "@/lib/sync/cloudSync";
import { useAuthStore } from "@/store/authStore";
import { useCloudSync } from "@/hooks/useCloudSync";
import { toast } from "sonner";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const setUser = useAuthStore((s) => s.setUser);
  const setLoading = useAuthStore((s) => s.setLoading);
  const setSyncStatus = useAuthStore((s) => s.setSyncStatus);
  const reset = useAuthStore((s) => s.reset);

  useCloudSync();

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      setLoading(false);
      return;
    }

    const supabase = createClient();

    const syncUserData = async (userId: string) => {
      setSyncStatus("syncing");
      const result = await syncOnLogin(userId);
      if (result.ok) {
        setSyncStatus("synced");
      } else {
        setSyncStatus("error", result.error ?? "Error de sincronización");
        toast.error(result.error ?? "No se pudieron sincronizar los datos");
      }
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
      if (session?.user) void syncUserData(session.user.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);

      if (event === "SIGNED_IN" && session?.user) {
        await syncUserData(session.user.id);
      }

      if (event === "SIGNED_OUT") {
        reset();
      }
    });

    return () => subscription.unsubscribe();
  }, [setUser, setLoading, setSyncStatus, reset]);

  return <>{children}</>;
}
