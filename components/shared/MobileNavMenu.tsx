"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MOBILE_MORE_ITEMS, APP_NAME } from "@/lib/constants";
import { getNavIcon } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import { ScrollArea } from "@/components/ui/scroll-area";

export function MobileNavMenu() {
  const open = useUIStore((s) => s.mobileMenuOpen);
  const setMobileMenuOpen = useUIStore((s) => s.setMobileMenuOpen);
  const pathname = usePathname();

  return (
    <Dialog open={open} onOpenChange={setMobileMenuOpen}>
      <DialogContent className="!left-0 !top-0 !translate-x-0 !translate-y-0 z-[60] flex h-full max-h-[100dvh] w-[min(100vw,320px)] max-w-none flex-col rounded-none rounded-r-xl border-r p-0 gap-0">
        <DialogHeader className="border-b px-4 py-4 text-left">
          <DialogTitle className="flex items-center justify-between">
            <span>{APP_NAME}</span>
            <button
              type="button"
              className="rounded-md p-1 hover:bg-muted md:hidden"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Cerrar menú"
            >
              <X className="h-5 w-5" />
            </button>
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="flex-1 px-2 py-3">
          <nav className="space-y-1">
            {MOBILE_MORE_ITEMS.map((item) => {
              const Icon = getNavIcon(item.icon);
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}

export function MobileMenuButton() {
  const setMobileMenuOpen = useUIStore((s) => s.setMobileMenuOpen);
  return (
    <button
      type="button"
      className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-accent md:hidden"
      onClick={() => setMobileMenuOpen(true)}
      aria-label="Abrir menú"
    >
      <Menu className="h-5 w-5" />
    </button>
  );
}
