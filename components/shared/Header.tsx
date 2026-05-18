"use client";

import { format } from "date-fns";
import { es } from "date-fns/locale/es";
import { Bell, Moon, Sun, Search, Command, LogOut } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { signOut } from "@/lib/auth/actions";
import { useAuthStore } from "@/store/authStore";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useUserSettings } from "@/store/settingsStore";
import { useUIStore } from "@/store/uiStore";
import { getGreeting } from "@/lib/dateHelpers";
import { cn } from "@/lib/utils";
import { useHydration } from "@/hooks/useHydration";
import { useState } from "react";
import { NotificationsPanel } from "./NotificationsPanel";
import { MobileMenuButton } from "./MobileNavMenu";

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const isMobileDashboard = pathname === "/dashboard";
  const settings = useUserSettings();
  const { theme, setTheme } = useTheme();
  const hydrated = useHydration();
  const setSearchOpen = useUIStore((s) => s.setSearchOpen);
  const notifications = useUIStore((s) => s.notifications);
  const unread = notifications.filter((n) => !n.read).length;
  const user = useAuthStore((s) => s.user);
  const syncStatus = useAuthStore((s) => s.syncStatus);
  const resetAuth = useAuthStore((s) => s.reset);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleSignOut = async () => {
    const result = await signOut();
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    resetAuth();
    toast.success("Sesión cerrada");
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 md:h-16 items-center gap-2 sm:gap-4 border-b border-white/[0.06] bg-background/60 px-3 sm:px-4 backdrop-blur-xl md:px-6 safe-area-pt">
      <MobileMenuButton />
      <div className={cn("flex-1 min-w-0", isMobileDashboard && "hidden md:block")}>
        <h1 className="text-base font-semibold truncate sm:text-lg md:text-xl">
          {hydrated ? getGreeting(settings.name) : "LifeHub"}
        </h1>
        <p className="text-xs text-muted-foreground capitalize hidden sm:block">
          {hydrated ? format(new Date(), "EEEE, d MMMM yyyy", { locale: es }) : ""}
        </p>
      </div>
      {isMobileDashboard && <div className="flex-1 md:hidden" aria-hidden />}

      <Button
        variant="outline"
        className="hidden sm:flex gap-2 text-muted-foreground max-w-xs flex-1 md:max-w-sm"
        onClick={() => setSearchOpen(true)}
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left text-sm">Buscar...</span>
        <kbd className="pointer-events-none hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
          <Command className="h-3 w-3" />K
        </kbd>
      </Button>

      <Button variant="ghost" size="icon" className="sm:hidden" onClick={() => setSearchOpen(true)} aria-label="Buscar">
        <Search className="h-5 w-5" />
      </Button>

      <div className="relative">
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label="Notificaciones"
          aria-expanded={notifOpen}
          onClick={() => setNotifOpen((v) => !v)}
        >
          <Bell className="h-5 w-5" />
          {unread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] text-white">
              {unread}
            </span>
          )}
        </Button>
        <NotificationsPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
      </div>

      <Button
        variant="ghost"
        size="icon"
        className="relative"
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        aria-label="Cambiar tema"
      >
        <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>

      {user && (
        <Button
          variant="ghost"
          size="icon"
          onClick={handleSignOut}
          aria-label="Cerrar sesión"
          title={syncStatus === "syncing" ? "Sincronizando…" : user.email ?? "Cerrar sesión"}
        >
          <LogOut className="h-5 w-5" />
        </Button>
      )}

      <span className="text-2xl" title={user?.email ?? settings.name}>{settings.avatar}</span>
    </header>
  );
}
