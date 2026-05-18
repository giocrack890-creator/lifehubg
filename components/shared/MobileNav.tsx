"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { MOBILE_MORE_ITEMS, MOBILE_TAB_ITEMS } from "@/lib/constants";
import { getNavIcon } from "@/lib/nav";
import { useUIStore } from "@/store/uiStore";

export function MobileNav() {
  const pathname = usePathname();
  const setMobileMenuOpen = useUIStore((s) => s.setMobileMenuOpen);
  const mobileMenuOpen = useUIStore((s) => s.mobileMenuOpen);

  const moreActive = MOBILE_MORE_ITEMS.some(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );

  return (
    <nav className="fixed bottom-4 left-4 right-4 z-50 md:hidden safe-area-pb pointer-events-none">
      <div className="pointer-events-auto flex items-center justify-around gap-1 rounded-2xl border border-white/[0.1] bg-card/80 px-2 py-2 shadow-glass-lg backdrop-blur-2xl">
        {MOBILE_TAB_ITEMS.map(({ href, icon, label }) => {
          const Icon = getNavIcon(icon);
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-2 min-h-[48px] text-[10px] touch-manipulation transition-colors",
                active
                  ? "bg-primary/20 text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("h-5 w-5", active && "stroke-[2.5]")} />
              <span className="truncate max-w-full px-0.5">{label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className={cn(
            "flex flex-1 flex-col items-center justify-center gap-0.5 rounded-xl py-2 min-h-[48px] text-[10px] touch-manipulation transition-colors",
            mobileMenuOpen || moreActive
              ? "bg-primary/20 text-primary"
              : "text-muted-foreground"
          )}
          aria-label="Más secciones"
        >
          <MoreHorizontal className="h-5 w-5" />
          Más
        </button>
      </div>
    </nav>
  );
}
