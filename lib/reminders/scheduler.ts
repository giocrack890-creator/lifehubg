import type { Reminder, ReminderRecurrence } from "@/lib/types";
import { addDays, addMonths, addWeeks, parseISO } from "date-fns";

export function advanceReminderDateTime(
  iso: string,
  recurrence: ReminderRecurrence
): string | null {
  if (recurrence === "none") return null;
  const base = parseISO(iso);
  const next =
    recurrence === "diaria"
      ? addDays(base, 1)
      : recurrence === "semanal"
        ? addWeeks(base, 1)
        : addMonths(base, 1);
  return next.toISOString();
}

/** Recordatorio pendiente que debe sonar ahora. */
export function isReminderDue(reminder: Reminder, now = new Date()): boolean {
  if (reminder.status !== "pending") return false;
  if (reminder.snoozedUntil && parseISO(reminder.snoozedUntil) > now) return false;
  const due = parseISO(reminder.dateTime);
  if (due > now) return false;
  if (reminder.notifiedAt && reminder.recurrence === "none") return false;
  if (reminder.notifiedAt) {
    const last = parseISO(reminder.notifiedAt);
    if (last >= due) return false;
  }
  return true;
}

export function sortRemindersByDate(reminders: Reminder[]): Reminder[] {
  return [...reminders].sort(
    (a, b) => parseISO(a.dateTime).getTime() - parseISO(b.dateTime).getTime()
  );
}
