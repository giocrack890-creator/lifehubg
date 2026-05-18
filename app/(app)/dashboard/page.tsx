"use client";

import { useEffect, useState } from "react";
import { useSettingsStore, useUserSettings } from "@/store/settingsStore";
import { useTareasStore, useTaskStats } from "@/store/tareasStore";
import { useHabitosStore, useHabitStats } from "@/store/habitosStore";
import { useMetasStore } from "@/store/metasStore";
import { useAgendaStore } from "@/store/agendaStore";
import { useRecordatoriosStore } from "@/store/recordatoriosStore";
import { useUIStore, getTodayMITs } from "@/store/uiStore";
import { sortRemindersByDate } from "@/lib/reminders/scheduler";
import { parseISO, isToday } from "date-fns";
import { MOTIVATIONAL_QUOTES } from "@/lib/constants";
import { dateKey, isDueToday } from "@/lib/dateHelpers";
import { DashboardMobile } from "@/components/dashboard/DashboardMobile";
import { DashboardDesktop } from "@/components/dashboard/DashboardDesktop";

export default function DashboardPage() {
  useSettingsStore();
  const settings = useUserSettings();
  const tasks = useTareasStore((s) => s.tasks ?? []);
  const toggleTask = useTareasStore((s) => s.toggleTaskStatus);
  const habits = useHabitosStore((s) => s.habits ?? []);
  const toggleHabit = useHabitosStore((s) => s.toggleCompletion);
  const goals = useMetasStore((s) => s.goals ?? []);
  const events = useAgendaStore((s) => s.events ?? []);
  const reminders = useRecordatoriosStore((s) => s.reminders ?? []);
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
  const todayEvents = events
    .filter((e) => e.date === today)
    .sort((a, b) => (a.startTime || "").localeCompare(b.startTime || ""));
  const pendingReminders = sortRemindersByDate(
    reminders.filter((r) => r.status === "pending")
  );
  const todayReminders = pendingReminders.filter((r) => isToday(parseISO(r.dateTime)));

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,weather_code`
        );
        const data = await res.json();
        setWeather({
          temp: Math.round(data.current.temperature_2m),
          code: String(data.current.weather_code),
        });
      } catch {
        /* ignore */
      }
    });
  }, []);

  const toggleMIT = (taskId: string) => {
    const current = getTodayMITs();
    if (current.includes(taskId)) setMITs(current.filter((id) => id !== taskId));
    else if (current.length < 3) setMITs([...current, taskId]);
  };

  const shared = {
    pendingToday: stats.pendingToday,
    habitStreak: habitStats.bestStreak,
    activeGoalsCount: activeGoals.length,
    activeGoals,
    pendingReminders: pendingReminders.length,
    todayReminders,
    todayEvents,
    habits,
    pendingTasks,
    mitIds: mits,
    mitTasks,
    todayKey: today,
    onToggleHabit: toggleHabit,
    onToggleMit: toggleMIT,
    onToggleTask: toggleTask,
  };

  return (
    <>
      <DashboardMobile
        name={settings.name}
        pendingToday={shared.pendingToday}
        habitStreak={shared.habitStreak}
        activeGoals={shared.activeGoalsCount}
        pendingReminders={shared.pendingReminders}
        todayReminders={shared.todayReminders}
        todayEvents={shared.todayEvents}
        habits={shared.habits}
        pendingTasks={shared.pendingTasks}
        mitIds={shared.mitIds}
        todayKey={shared.todayKey}
        onToggleHabit={shared.onToggleHabit}
        onToggleMit={shared.onToggleMit}
      />
      <DashboardDesktop
        pendingToday={shared.pendingToday}
        habitStreak={shared.habitStreak}
        activeGoals={shared.activeGoals}
        pendingReminders={shared.pendingReminders}
        todayReminders={shared.todayReminders}
        todayEvents={shared.todayEvents}
        habits={shared.habits}
        pendingTasks={shared.pendingTasks}
        mitIds={shared.mitIds}
        mitTasks={shared.mitTasks}
        todayKey={shared.todayKey}
        weather={weather}
        quote={quote}
        onToggleHabit={shared.onToggleHabit}
        onToggleMit={shared.onToggleMit}
        onToggleTask={shared.onToggleTask}
      />
    </>
  );
}
