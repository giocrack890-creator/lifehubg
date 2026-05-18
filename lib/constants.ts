import type { Area } from "./types";

export const APP_NAME = "LifeHub";

export const AREAS: { id: Area; label: string; color: string }[] = [
  { id: "trabajo", label: "Trabajo", color: "#6366f1" },
  { id: "personal", label: "Personal", color: "#ec4899" },
  { id: "salud", label: "Salud", color: "#22c55e" },
  { id: "finanzas", label: "Finanzas", color: "#f59e0b" },
  { id: "aprendizaje", label: "Aprendizaje", color: "#3b82f6" },
  { id: "hogar", label: "Hogar", color: "#a855f7" },
  { id: "social", label: "Social", color: "#14b8a6" },
];

export const MOTIVATIONAL_QUOTES = [
  "El único modo de hacer un gran trabajo es amar lo que haces.",
  "No cuentes los días, haz que los días cuenten.",
  "La disciplina es el puente entre metas y logros.",
  "Cada día es una nueva oportunidad para cambiar tu vida.",
  "El progreso, no la perfección.",
  "Haz hoy lo que otros no quieren, mañana tendrás lo que otros no pueden.",
  "Pequeños pasos cada día llevan a grandes cambios.",
  "Tu futuro se crea con lo que haces hoy, no mañana.",
];

export const JOURNAL_PROMPTS = [
  "¿Qué te hizo sonreír hoy?",
  "¿Por qué estás agradecido hoy?",
  "¿Qué aprendiste hoy?",
  "¿Qué fue lo más desafiante del día?",
  "¿Cómo te sentiste en general hoy?",
  "¿Qué harías diferente mañana?",
];

export const EMOTION_TAGS = [
  "feliz",
  "productivo",
  "cansado",
  "ansioso",
  "motivado",
  "tranquilo",
  "estresado",
  "inspirado",
] as const;

export const NAV_ITEMS = [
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
] as const;

export const MOBILE_NAV = [
  "/dashboard",
  "/tareas",
  "/habitos",
  "/agenda",
  "/notas",
] as const;

export const FINANCE_CATEGORIES = [
  "comida",
  "transporte",
  "entretenimiento",
  "trabajo",
  "salud",
  "hogar",
  "otro",
] as const;

export const DATA_VERSION_KEY = "lifehub-data-version";
export const CURRENT_DATA_VERSION = "3";
