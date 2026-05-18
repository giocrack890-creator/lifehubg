"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CheckSquare,
  Flame,
  Target,
  Calendar,
  FileText,
  BookHeart,
  Lightbulb,
  Wallet,
  BookOpen,
  Settings,
  PanelLeftClose,
  PanelLeft,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import { APP_NAME } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MiniCalendar } from "./MiniCalendar";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  CheckSquare,
  Flame,
  Target,
  Calendar,
  FileText,
  BookHeart,
  Lightbulb,
  Wallet,
  BookOpen,
  Settings,
};

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/tareas", label: "Tareas", icon: "CheckSquare" },
  { href: "/habitos", label: "Hábitos", icon: "Flame" },
  { href: "/metas", label: "Metas", icon: "Target" },
  { href: "/agenda", label: "Agenda", icon: "Calendar" },
  { href: "/notas", label: "Notas", icon: "FileText" },
  { href: "/diario", label: "Diario", icon: "BookHeart" },
  { href: "/ideas", label: "Ideas", icon: "Lightbulb" },
  { href: "/finanzas", label: "Finanzas", icon: "Wallet" },
  { href: "/lectura", label: "Lectura", icon: "BookOpen" },
  { href: "/configuracion", label: "Configuración", icon: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();
  const collapsed = useUIStore((s) => s.sidebarCollapsed);
  const toggleSidebar = useUIStore((s) => s.toggleSidebar);

  return (
    <aside
      className={cn(
        "hidden md:flex flex-col border-r bg-card/50 backdrop-blur-sm transition-all duration-200 h-screen sticky top-0",
        collapsed ? "w-[60px]" : "w-[240px]"
      )}
    >
      <div className="flex h-14 items-center gap-2 border-b px-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="h-5 w-5" />
        </div>
        {!collapsed && (
          <span className="font-bold text-lg tracking-tight truncate">{APP_NAME}</span>
        )}
      </div>

      <ScrollArea className="flex-1 py-3">
        <nav className="space-y-1 px-2">
          {NAV.map((item) => {
            const Icon = ICONS[item.icon];
            const active = pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
        {!collapsed && pathname.startsWith("/agenda") && (
          <div className="mt-4 px-3">
            <MiniCalendar />
          </div>
        )}
      </ScrollArea>

      <div className="border-t p-2">
        <Button
          variant="ghost"
          size="icon"
          className="w-full"
          onClick={toggleSidebar}
          aria-label={collapsed ? "Expandir sidebar" : "Colapsar sidebar"}
        >
          {collapsed ? <PanelLeft className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
        </Button>
      </div>
    </aside>
  );
}
