"use client";

import dynamic from "next/dynamic";
import { useUIStore } from "@/store/uiStore";

const GlobalSearchPanel = dynamic(() => import("./GlobalSearchPanel"), { ssr: false });

export function GlobalSearch() {
  const open = useUIStore((s) => s.searchOpen);
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);

  if (!open) return null;

  return <GlobalSearchPanel open={open} onOpenChange={setSearchOpen} />;
}
