import {
  LayoutDashboard,
  CheckSquare,
  Flame,
  Target,
  Calendar,
  FileText,
  BookHeart,
  Lightbulb,
  Wallet,
  BookOpen,
  Settings,
  Bell,
  type LucideIcon,
} from "lucide-react";

export const NAV_ICON_MAP = {
  LayoutDashboard,
  CheckSquare,
  Flame,
  Target,
  Calendar,
  FileText,
  BookHeart,
  Lightbulb,
  Wallet,
  BookOpen,
  Settings,
  Bell,
} as const;

export type NavIconName = keyof typeof NAV_ICON_MAP;

export function getNavIcon(name: NavIconName): LucideIcon {
  return NAV_ICON_MAP[name];
}
