export type Area =
  | "trabajo"
  | "personal"
  | "salud"
  | "finanzas"
  | "aprendizaje"
  | "hogar"
  | "social";

export type TaskPriority = "alta" | "media" | "baja";
export type TaskStatus = "pendiente" | "en_progreso" | "completada" | "archivada";
export type Recurrence = "none" | "diaria" | "semanal" | "mensual";

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: TaskPriority;
  area: Area;
  status: TaskStatus;
  subtasks: Subtask[];
  notes?: string;
  recurrence: Recurrence;
  createdAt: string;
  updatedAt: string;
}

export type HabitFrequency =
  | { type: "daily" }
  | { type: "weekly"; daysPerWeek: number }
  | { type: "specific"; days: number[] };

export interface Habit {
  id: string;
  name: string;
  icon: string;
  frequency: HabitFrequency;
  color: string;
  category: string;
  completions: Record<string, boolean>;
  createdAt: string;
}

export type GoalMeasurement =
  | { type: "binary" }
  | { type: "numeric"; target: number; current: number }
  | { type: "percentage"; current: number };

export type GoalStatus = "activa" | "pausada" | "completada" | "abandonada";

export interface Milestone {
  id: string;
  title: string;
  completed: boolean;
}

export interface ProgressLog {
  id: string;
  date: string;
  note: string;
  value?: number;
}

export interface Goal {
  id: string;
  title: string;
  description?: string;
  category: string;
  dueDate?: string;
  measurement: GoalMeasurement;
  milestones: Milestone[];
  progressLogs: ProgressLog[];
  status: GoalStatus;
  createdAt: string;
  completedAt?: string;
}

export type EventRecurrence = "none" | "diario" | "semanal" | "mensual" | "anual";

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  startTime?: string;
  endTime?: string;
  description?: string;
  location?: string;
  category: string;
  color: string;
  reminderMinutes?: number;
  recurrence: EventRecurrence;
  createdAt: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  folderId?: string;
  backgroundColor?: string;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteFolder {
  id: string;
  name: string;
  color?: string;
}

export interface JournalEntry {
  id: string;
  date: string;
  content: string;
  rating: number;
  emotions: string[];
  photo?: string;
  prompt?: string;
  createdAt: string;
}

export type IdeaStatus = "raw" | "refinada" | "descartada" | "convertida";
export type IdeaArea = "trabajo" | "personal" | "proyecto";

export interface Idea {
  id: string;
  text: string;
  tags: string[];
  area: IdeaArea;
  status: IdeaStatus;
  createdAt: string;
}

export type TransactionType = "ingreso" | "gasto";
export type AccountType = "efectivo" | "banco" | "tarjeta";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
  account: AccountType;
}

export interface Budget {
  category: string;
  limit: number;
}

export type MediaStatus = "quiero" | "en_progreso" | "completado";

export interface MediaItem {
  id: string;
  title: string;
  author?: string;
  platform?: string;
  type: "libro" | "serie" | "pelicula" | "podcast" | "curso";
  status: MediaStatus;
  rating?: number;
  notes?: string;
  finishedAt?: string;
  createdAt: string;
}

export type ReminderStatus = "pending" | "done" | "cancelled";
export type ReminderRecurrence = "none" | "diaria" | "semanal" | "mensual";

export interface Reminder {
  id: string;
  title: string;
  notes?: string;
  /** ISO datetime (local interpretado en el cliente) */
  dateTime: string;
  recurrence: ReminderRecurrence;
  area: Area;
  status: ReminderStatus;
  /** Última vez que se disparó la alerta */
  notifiedAt?: string;
  snoozedUntil?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  id: string;
  type: "tarea" | "evento" | "habito" | "meta" | "recordatorio";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface UserSettings {
  name: string;
  avatar: string;
  timezone: string;
  theme: "light" | "dark" | "system";
  weekStartsOn: 0 | 1;
  timeFormat: "12h" | "24h";
  currency: string;
  primaryColor: string;
  areasOfInterest: Area[];
  onboardingComplete: boolean;
  journalPin?: string;
  compactSidebar: boolean;
}

export interface DashboardState {
  mits: string[];
  mitsDate: string;
}
