"use client";

import { useEffect, useState } from "react";
import { useSettingsStore } from "@/store/settingsStore";

/** Espera montaje del cliente + rehidratación de Zustand desde localStorage. */
export function useAppReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const markReady = () => setReady(true);

    if (useSettingsStore.persist.hasHydrated()) {
      markReady();
      return;
    }

    const unsub = useSettingsStore.persist.onFinishHydration(markReady);
    const timeout = window.setTimeout(markReady, 1500);

    return () => {
      unsub();
      window.clearTimeout(timeout);
    };
  }, []);

  return ready;
}
