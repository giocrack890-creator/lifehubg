"use client";

import { useEffect, useState } from "react";
import {
  CheckSquare, Flame, Target, Calendar, Cloud, Quote,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useSettingsStore } from "@/store/settingsStore";
import { useTareasStore, useTaskStats } from "@/store/tareasStore";
import { useHabitosStore, useHabitStats } from "@/store/habitosStore";
import { useMetasStore, getGoalProgress } from "@/store/metasStore";
import { useAgendaStore } from "@/store/agendaStore";
import { useNotasStore } from "@/store/notasStore";
import { useUIStore, getTodayMITs } from "@/store/uiStore";
import { MOTIVATIONAL_QUOTES } from "@/lib/constants";
import { dateKey, isDueToday } from "@/lib/dateHelpers";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";

export default function DashboardPage() {
  useSettingsStore();
  const tasks = useTareasStore((s) => s.tasks ?? []);
  const toggleTask = useTareasStore((s) => s.toggleTaskStatus);
  const habits = useHabitosStore((s) => s.habits ?? []);
  const toggleHabit = useHabitosStore((s) => s.toggleCompletion);
  const goals = useMetasStore((s) => s.goals ?? []);
  const events = useAgendaStore((s) => s.events ?? []);
  const notes = useNotasStore((s) => s.notes ?? []);
  const setMITs = useUIStore((s) => s.setMITs);
  const stats = useTaskStats();
  const habitStats = useHabitStats();
  const [weather, setWeather] = useState<{ temp: number; code: string } | null>(null);
  const [quote, setQuote] = useState<string | null>(null);

  useEffect(() => {
    setQuote(MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)]);
  }, []);

  const today = dateKey(new Date());
  const pendingTasks = tasks.filter(
    (t) => t.status !== "completada" && t.status !== "archivada" && (isDueToday(t.dueDate) || !t.dueDate)
  );
  const mits = getTodayMITs();
  const mitTasks = mits.map((id) => tasks.find((t) => t.id === id)).filter(Boolean);
  const activeGoals = goals.filter((g) => g.status === "activa");
  const todayEvents = events.filter((e) => e.date === today).sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  const recentNotes = [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 3);

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`
        );
        const data = await res.json();
        setWeather({ temp: Math.round(data.current.temperature_2m), code: String(data.current.weather_code) });
      } catch { /* ignore */ }
    });
  }, []);

  const toggleMIT = (taskId: string) => {
    const current = getTodayMITs();
    if (current.includes(taskId)) setMITs(current.filter((id) => id !== taskId));
    else if (current.length < 3) setMITs([...current, taskId]);
  };

  const summaryCards = [
    { label: "Tareas hoy", value: stats.pendingToday, icon: CheckSquare, href: "/tareas", color: "text-blue-500" },
    { label: "Racha hábitos", value: habitStats.bestStreak, icon: Flame, href: "/habitos", color: "text-orange-500" },
    { label: "Metas activas", value: activeGoals.length, icon: Target, href: "/metas", color: "text-violet-500" },
    { label: "Próximo evento", value: todayEvents[0]?.title?.slice(0, 12) || "—", icon: Calendar, href: "/agenda", color: "text-green-500" },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 animate-fade-in-up">
        {summaryCards.map((c) => (
          <Link key={c.label} href={c.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardContent className="flex items-center gap-4 p-4">
                <div className={c.color + " rounded-lg bg-muted p-2"}>
                  <c.icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold truncate">{c.value}</p>
                  <p className="text-xs text-muted-foreground">{c.label}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Foco del día — MITs</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {mits.length === 0 && (
              <p className="text-sm text-muted-foreground">Selecciona hasta 3 tareas importantes desde tus tareas pendientes.</p>
            )}
            {pendingTasks.slice(0, 8).map((t) => (
              <label key={t.id} className="flex items-center gap-3 rounded-lg border p-3 cursor-pointer hover:bg-muted/50">
                <Checkbox
                  checked={mits.includes(t.id)}
                  onCheckedChange={() => toggleMIT(t.id)}
                  disabled={!mits.includes(t.id) && mits.length >= 3}
                />
                <span className={mits.includes(t.id) ? "font-medium" : "text-muted-foreground"}>{t.title}</span>
              </label>
            ))}
            {mitTasks.map((t) => t && (
              <div key={t.id} className="flex items-center gap-3 rounded-lg bg-primary/5 border border-primary/20 p-3">
                <Checkbox checked={t.status === "completada"} onCheckedChange={() => toggleTask(t.id)} />
                <span className={t.status === "completada" ? "line-through text-muted-foreground" : "font-medium"}>{t.title}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Clima & frase</CardTitle>
            {weather && <Cloud className="h-4 w-4 text-muted-foreground" />}
          </CardHeader>
          <CardContent className="space-y-4">
            {weather ? (
              <p className="text-3xl font-bold">{weather.temp}°C</p>
            ) : (
              <p className="text-sm text-muted-foreground">Activa ubicación para ver el clima</p>
            )}
            <div className="flex gap-2 text-sm text-muted-foreground italic">
              <Quote className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{quote ?? "Cargando frase del día..."}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-base">Hábitos de hoy</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {habits.map((h) => (
              <label key={h.id} className="flex items-center gap-3 cursor-pointer">
                <Checkbox checked={!!h.completions[today]} onCheckedChange={() => toggleHabit(h.id)} />
                <span>{h.icon} {h.name}</span>
              </label>
            ))}
            {habits.length === 0 && <p className="text-sm text-muted-foreground">Sin hábitos</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Agenda de hoy</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {todayEvents.map((e) => (
              <div key={e.id} className="flex gap-2 text-sm">
                <span className="text-muted-foreground w-12">{e.startTime || "—"}</span>
                <span>{e.title}</span>
              </div>
            ))}
            {todayEvents.length === 0 && <p className="text-sm text-muted-foreground">Sin eventos</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Notas recientes</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {recentNotes.map((n) => (
              <Link key={n.id} href={`/notas?id=${n.id}`} className="block text-sm hover:text-primary truncate">
                {n.pinned && "📌 "}{n.title}
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {activeGoals.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Metas en progreso</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            {activeGoals.slice(0, 3).map((g) => (
              <div key={g.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{g.title}</span>
                  <span className="text-muted-foreground">{getGoalProgress(g)}%</span>
                </div>
                <Progress value={getGoalProgress(g)} />
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
