"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import { es } from "date-fns/locale/es";
import {
  Bell,
  Calendar,
  CheckSquare,
  ChevronRight,
  Flame,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";
import { GlassCard, GlassCardLink } from "@/components/ui/glass-card";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/store/uiStore";
import type { CalendarEvent, Habit, Reminder, Task } from "@/lib/types";

interface DashboardMobileProps {
  name: string;
  pendingToday: number;
  habitStreak: number;
  activeGoals: number;
  pendingReminders: number;
  todayReminders: Reminder[];
  todayEvents: CalendarEvent[];
  habits: Habit[];
  pendingTasks: Task[];
  mitIds: string[];
  todayKey: string;
  onToggleHabit: (id: string) => void;
  onToggleMit: (id: string) => void;
}

function MetricTile({
  label,
  value,
  sub,
  icon: Icon,
  href,
  glow,
}: {
  label: string;
  value: string | number;
  sub?: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  glow?: "blue" | "violet" | "amber" | "emerald";
}) {
  return (
    <GlassCardLink href={href} glow={glow ?? "none"} padding="md" className="min-h-[108px]">
      <div className="flex h-full flex-col justify-between gap-3">
        <div className="flex items-start justify-between">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </span>
          <Icon className="h-4 w-4 text-primary/80" />
        </div>
        <div>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {sub && <p className="text-xs text-muted-foreground mt-0.5 truncate">{sub}</p>}
        </div>
      </div>
    </GlassCardLink>
  );
}

export function DashboardMobile({
  name,
  pendingToday,
  habitStreak,
  activeGoals,
  pendingReminders,
  todayReminders,
  todayEvents,
  habits,
  pendingTasks,
  mitIds,
  todayKey,
  onToggleHabit,
  onToggleMit,
}: DashboardMobileProps) {
  const setQuickAddOpen = useUIStore((s) => s.setQuickAddOpen);
  const firstName = name.split(" ")[0] || "Usuario";

  return (
    <div className="md:hidden space-y-4 pb-2 animate-fade-in-up">
      <div className="flex items-start justify-between gap-3 pt-1">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">Tu hub personal</p>
          <h1 className="text-2xl font-bold tracking-tight text-gradient truncate">
            Hola, {firstName}
          </h1>
        </div>
        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setQuickAddOpen(true)}
            className="flex h-10 w-10 items-center justify-center rounded-full glass-panel hover:bg-card/90 touch-manipulation"
            aria-label="Agregar"
          >
            <Plus className="h-5 w-5" />
          </button>
          <Link
            href="/configuracion"
            className="flex h-10 w-10 items-center justify-center rounded-full glass-panel"
            aria-label="Configuración"
          >
            <Sparkles className="h-5 w-5 text-primary" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <MetricTile
          label="Tareas"
          value={pendingToday}
          sub="pendientes hoy"
          icon={CheckSquare}
          href="/tareas"
          glow="blue"
        />
        <MetricTile
          label="Racha"
          value={habitStreak}
          sub="días hábitos"
          icon={Flame}
          href="/habitos"
          glow="amber"
        />
        <MetricTile
          label="Metas"
          value={activeGoals}
          sub="activas"
          icon={Target}
          href="/metas"
          glow="violet"
        />
        <MetricTile
          label="Alertas"
          value={pendingReminders}
          sub="recordatorios"
          icon={Bell}
          href="/recordatorios"
          glow="emerald"
        />
      </div>

      {todayReminders.length > 0 && (
        <GlassCard glow="amber" padding="md">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Próximas alertas</h2>
            <Link href="/recordatorios" className="text-xs text-primary flex items-center gap-0.5">
              Ver <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
          <ul className="space-y-2">
            {todayReminders.slice(0, 3).map((r) => (
              <li
                key={r.id}
                className="flex items-center gap-3 rounded-xl bg-white/[0.03] border border-white/[0.05] px-3 py-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-400">
                  <Bell className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate">{r.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(parseISO(r.dateTime), "HH:mm", { locale: es })}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </GlassCard>
      )}

      <GlassCard padding="md">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold">Foco del día</h2>
          <span className="text-xs text-muted-foreground">{mitIds.length}/3 MITs</span>
        </div>
        <div className="space-y-2">
          {pendingTasks.slice(0, 5).map((t) => (
            <label
              key={t.id}
              className={cn(
                "flex items-center gap-3 rounded-xl border border-white/[0.06] px-3 py-2.5 cursor-pointer touch-manipulation",
                mitIds.includes(t.id) && "bg-primary/10 border-primary/25"
              )}
            >
              <Checkbox
                checked={mitIds.includes(t.id)}
                onCheckedChange={() => onToggleMit(t.id)}
                disabled={!mitIds.includes(t.id) && mitIds.length >= 3}
              />
              <span className="text-sm truncate">{t.title}</span>
            </label>
          ))}
          {pendingTasks.length === 0 && (
            <p className="text-sm text-muted-foreground py-4 text-center">Sin tareas para hoy</p>
          )}
        </div>
      </GlassCard>

      <GlassCard padding="md">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-semibold flex items-center gap-2">
            <Calendar className="h-4 w-4 text-primary" />
            Agenda hoy
          </h2>
          <Link href="/agenda" className="text-xs text-primary">
            Abrir
          </Link>
        </div>
        {todayEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sin eventos programados</p>
        ) : (
          <ul className="space-y-2">
            {todayEvents.slice(0, 4).map((e) => (
              <li
                key={e.id}
                className="flex gap-3 text-sm rounded-xl bg-white/[0.03] px-3 py-2 border border-white/[0.04]"
              >
                <span className="text-muted-foreground w-11 shrink-0 tabular-nums">
                  {e.startTime || "—"}
                </span>
                <span className="truncate font-medium">{e.title}</span>
              </li>
            ))}
          </ul>
        )}
      </GlassCard>

      <GlassCard padding="md">
        <h2 className="text-sm font-semibold mb-3">Hábitos de hoy</h2>
        <div className="flex flex-wrap gap-2">
          {habits.length === 0 ? (
            <p className="text-sm text-muted-foreground">Creá tu primer hábito</p>
          ) : (
            habits.slice(0, 6).map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => onToggleHabit(h.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors touch-manipulation",
                  h.completions[todayKey]
                    ? "bg-emerald-500/15 border-emerald-500/30 text-emerald-300"
                    : "bg-white/[0.04] border-white/[0.08] text-muted-foreground"
                )}
              >
                <span>{h.icon}</span>
                {h.name}
              </button>
            ))
          )}
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: "Notas", href: "/notas", emoji: "📝" },
          { label: "Ideas", href: "/ideas", emoji: "💡" },
          { label: "Diario", href: "/diario", emoji: "📔" },
          { label: "Finanzas", href: "/finanzas", emoji: "💰" },
        ].map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="glass-panel-hover flex items-center gap-2 rounded-2xl p-3 text-sm font-medium"
          >
            <span className="text-lg">{item.emoji}</span>
            {item.label}
            <ChevronRight className="h-4 w-4 ml-auto text-muted-foreground" />
          </Link>
        ))}
      </div>
    </div>
  );
}
