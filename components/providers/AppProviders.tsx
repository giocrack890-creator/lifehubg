"use client";

import { ThemeProvider } from "./ThemeProvider";
import { AuthProvider } from "./AuthProvider";
import { Toaster } from "sonner";
import { useEffect } from "react";
import {
  migrateStorageIfNeeded,
  resetStoresAfterMigration,
} from "@/lib/dataPersistence";
import { useKeyboardShortcuts } from "@/hooks/useKeyboard";

const CHUNK_RELOAD_KEY = "lifehub-chunk-reload";

function AppInit() {
  useKeyboardShortcuts();

  useEffect(() => {
    const migrated = migrateStorageIfNeeded();
    if (migrated) {
      void resetStoresAfterMigration();
    }
  }, []);

  useEffect(() => {
    const reloadOnce = () => {
      if (sessionStorage.getItem(CHUNK_RELOAD_KEY)) return;
      sessionStorage.setItem(CHUNK_RELOAD_KEY, "1");
      window.location.reload();
    };

    const onError = (event: ErrorEvent) => {
      const msg = event.message ?? "";
      if (msg.includes("ChunkLoadError") || msg.includes("Loading chunk")) {
        reloadOnce();
      }
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      const msg = String(event.reason?.message ?? event.reason ?? "");
      if (msg.includes("ChunkLoadError") || msg.includes("Loading chunk")) {
        reloadOnce();
      }
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppInit />
        {children}
        <Toaster position="bottom-right" richColors closeButton />
      </AuthProvider>
    </ThemeProvider>
  );
}
