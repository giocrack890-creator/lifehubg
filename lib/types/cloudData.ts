import type { UserSettings } from "@/lib/types";

export interface CloudDataPayload {
  version: number;
  exportedAt: string;
  tareas: unknown[];
  habitos: unknown[];
  metas: unknown[];
  agenda: unknown[];
  notas: unknown[];
  folders: unknown[];
  diario: unknown[];
  ideas: unknown[];
  finanzas: unknown[];
  budgets: unknown[];
  lectura: unknown[];
  recordatorios: unknown[];
  settings: UserSettings;
}
