import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutDashboard,
  Timer,
  type LucideIcon,
} from "lucide-react";

export const NAV_ITEMS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/cronograma", label: "Cronograma", icon: CalendarDays },
  { href: "/pomodoro", label: "Pomodoro", icon: Timer },
  { href: "/preparacoes", label: "Preparações", icon: GraduationCap },
  { href: "/materias", label: "Matérias", icon: BookOpen },
];
