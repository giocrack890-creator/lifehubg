import {
  format,
  isToday,
  isTomorrow,
  isYesterday,
  parseISO,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  isWithinInterval,
  addDays,
  isSameDay,
  isPast,
  differenceInDays,
} from "date-fns";
import { es } from "date-fns/locale/es";

export function formatDate(date: string | Date, pattern = "d MMM yyyy"): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, pattern, { locale: es });
}

export function formatRelative(date: string): string {
  const d = parseISO(date);
  if (isToday(d)) return "Hoy";
  if (isTomorrow(d)) return "Mañana";
  if (isYesterday(d)) return "Ayer";
  return formatDate(d);
}

export function getGreeting(name: string): string {
  const hour = new Date().getHours();
  let greeting = "Buenas noches";
  if (hour >= 5 && hour < 12) greeting = "Buenos días";
  else if (hour >= 12 && hour < 19) greeting = "Buenas tardes";
  return `${greeting}, ${name}`;
}

export function isDueToday(dueDate?: string): boolean {
  if (!dueDate) return false;
  return isToday(parseISO(dueDate));
}

export function isOverdue(dueDate?: string, status?: string): boolean {
  if (!dueDate || status === "completada" || status === "archivada") return false;
  const d = parseISO(dueDate);
  return isPast(endOfDay(d)) && !isToday(d);
}

export function getWeekDays(weekStartsOn: 0 | 1 = 1): Date[] {
  const start = startOfWeek(new Date(), { weekStartsOn });
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function dateKey(date: Date | string): string {
  const d = typeof date === "string" ? parseISO(date) : date;
  return format(d, "yyyy-MM-dd");
}

export function isInCurrentWeek(date: string, weekStartsOn: 0 | 1 = 1): boolean {
  const d = parseISO(date);
  const now = new Date();
  return isWithinInterval(d, {
    start: startOfWeek(now, { weekStartsOn }),
    end: endOfWeek(now, { weekStartsOn }),
  });
}

export function daysBetween(a: string, b: string): number {
  return differenceInDays(parseISO(b), parseISO(a));
}

export { isToday, isSameDay, startOfDay, parseISO, format };
