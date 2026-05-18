"use client";

import { useEffect } from "react";
import { useUIStore } from "@/store/uiStore";
import { useRouter, usePathname } from "next/navigation";

export function useKeyboardShortcuts() {
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const setQuickAddOpen = useUIStore((s) => s.setQuickAddOpen);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const meta = e.metaKey || e.ctrlKey;

      if (meta && e.key === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (meta && e.key === "n") {
        e.preventDefault();
        if (pathname !== "/notas") router.push("/notas?new=1");
        else window.dispatchEvent(new CustomEvent("lifehub:new-note"));
      }
      if (meta && e.key === "t") {
        e.preventDefault();
        if (pathname !== "/tareas") router.push("/tareas?new=1");
        else window.dispatchEvent(new CustomEvent("lifehub:new-task"));
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setQuickAddOpen(false);
      }
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setSearchOpen, setQuickAddOpen, router, pathname]);
}
