"use client";

import { useReminderScheduler } from "@/hooks/useReminderScheduler";

/** Activa comprobación periódica de recordatorios (toast + notificaciones). */
export function ReminderScheduler() {
  useReminderScheduler();
  return null;
}
