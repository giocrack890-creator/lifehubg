"use client";

import Link from "next/link";
import {
  Bell,
  Calendar,
  CheckSquare,
  Cloud,
  Flame,
  Quote,
  Target,
} from "lucide-react";
import { GlassCard, GlassCardLink } from "@/components/ui/glass-card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import type { CalendarEvent, Goal, Habit, Reminder, Task } from "@/lib/types";
import { getGoalProgress } from "@/store/metasStore";

interface DashboardDesktopProps {
  pendingToday: number;
  habitStreak: number;
  activeGoals: Goal[];
  pendingReminders: number;
  todayReminders: Reminder[];
  todayEvents: CalendarEvent[];
  habits: Habit[];
  pendingTasks: Task[];
  mitIds: string[];
  mitTasks: (Task | undefined)[];
  todayKey: string;
  weather: { temp: number } | null;
  quote: string | null;
  onToggleHabit: (id: string) => void;
  onToggleMit: (id: string) => void;
  onToggleTask: (id: string) => void;
}

export function DashboardDesktop({
  pendingToday,
  habitStreak,
  activeGoals,
  pendingReminders,
  todayReminders,
  todayEvents,
  habits,
  pendingTasks,
  mitIds,
  mitTasks,
  todayKey,
  weather,
  quote,
  onToggleHabit,
  onToggleMit,
  onToggleTask,
}: DashboardDesktopProps) {
  const metrics = [
    { label: "Tareas hoy", value: pendingToday, icon: CheckSquare, href: "/tareas", glow: "blue" as const },
    { label: "Racha hábitos", value: habitStreak, icon: Flame, href: "/habitos", glow: "amber" as const },
    { label: "Metas activas", value: activeGoals.length, icon: Target, href: "/metas", glow: "violet" as const },
    { label: "Alertas", value: pendingReminders, icon: Bell, href: "/recordatorios", glow: "emerald" as const },
    {
      label: "Eventos hoy",
      value: todayEvents.length,
      icon: Calendar,
      href: "/agenda",
      glow: "none" as const,
    },
  ];

  return (
    <div className="hidden md:block space-y-6 animate-fade-in-up">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {metrics.map((c) => (
          <GlassCardLink key={c.label} href={c.href} glow={c.glow} hover>
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-primary/15 p-2.5 text-primary">
                <c.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-2xl font-bold">{c.value}</p>
                <p className="text-xs text-muted-foreground truncate">{c.label}</p>
              </div>
            </div>
          </GlassCardLink>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2" padding="lg">
          <h2 className="text-base font-semibold mb-4">Foco del día — MITs</h2>
          <div className="space-y-2">
            {pendingTasks.slice(0, 8).map((t) => (
              <label
                key={t.id}
                className={cn(
                  "flex items-center gap-3 rounded-xl border border-white/[0.06] p-3 cursor-pointer hover:bg-white/[0.03]",
                  mitIds.includes(t.id) && "bg-primary/10 border-primary/25"
                )}
              >
                <Checkbox
                  checked={mitIds.includes(t.id)}
                  onCheckedChange={() => onToggleMit(t.id)}
                  disabled={!mitIds.includes(t.id) && mitIds.length >= 3}
                />
                <span className={mitIds.includes(t.id) ? "font-medium" : "text-muted-foreground"}>
                  {t.title}
                </span>
              </label>
            ))}
            {mitTasks.map(
              (t) =>
                t && (
                  <div
                    key={t.id}
                    className="flex items-center gap-3 rounded-xl bg-primary/10 border border-primary/20 p-3"
                  >
                    <Checkbox
                      checked={t.status === "completada"}
                      onCheckedChange={() => onToggleTask(t.id)}
                    />
                    <span
                      className={
                        t.status === "completada"
                          ? "line-through text-muted-foreground"
                          : "font-medium"
                      }
                    >
                      {t.title}
                    </span>
                  </div>
                )
            )}
          </div>
        </GlassCard>

        <GlassCard padding="lg">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Clima & frase</h2>
            {weather && <Cloud className="h-4 w-4 text-muted-foreground" />}
          </div>
          {weather ? (
            <p className="text-4xl font-bold mb-4">{weather.temp}°C</p>
          ) : (
            <p className="text-sm text-muted-foreground mb-4">Activa ubicación para el clima</p>
          )}
          <div className="flex gap-2 text-sm text-muted-foreground italic">
            <Quote className="h-4 w-4 shrink-0 mt-0.5" />
            <span>{quote ?? "…"}</span>
          </div>
        </GlassCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        <GlassCard padding="md">
          <div className="flex justify-between mb-3">
            <h3 className="text-sm font-semibold">Alertas hoy</h3>
            <Link href="/recordatorios" className="text-xs text-primary">
              Ver
            </Link>
          </div>
          {todayReminders.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin alertas</p>
          ) : (
            <ul className="space-y-2">
              {todayReminders.map((r) => (
                <li key={r.id} className="text-sm truncate flex gap-2">
                  <Bell className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                  {r.title}
                </li>
              ))}
            </ul>
          )}
        </GlassCard>

        <GlassCard padding="md">
          <h3 className="text-sm font-semibold mb-3">Hábitos</h3>
          <div className="space-y-2">
            {habits.map((h) => (
              <label key={h.id} className="flex items-center gap-3 cursor-pointer text-sm">
                <Checkbox
                  checked={!!h.completions[todayKey]}
                  onCheckedChange={() => onToggleHabit(h.id)}
                />
                <span>
                  {h.icon} {h.name}
                </span>
              </label>
            ))}
          </div>
        </GlassCard>

        <GlassCard padding="md">
          <h3 className="text-sm font-semibold mb-3">Agenda</h3>
          {todayEvents.map((e) => (
            <div key={e.id} className="flex gap-2 text-sm mb-2">
              <span className="text-muted-foreground w-12">{e.startTime || "—"}</span>
              <span className="truncate">{e.title}</span>
            </div>
          ))}
          {todayEvents.length === 0 && (
            <p className="text-sm text-muted-foreground">Sin eventos</p>
          )}
        </GlassCard>

        <GlassCard padding="md">
          <h3 className="text-sm font-semibold mb-3">Metas</h3>
          {activeGoals.slice(0, 2).map((g) => (
            <div key={g.id} className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="truncate">{g.title}</span>
                <span>{getGoalProgress(g)}%</span>
              </div>
              <Progress value={getGoalProgress(g)} className="h-1.5" />
            </div>
          ))}
        </GlassCard>
      </div>
    </div>
  );
}
