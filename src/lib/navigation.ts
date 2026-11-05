import {
  BadgePercent,
  BookOpen,
  FileSpreadsheet,
  GitCompareArrows,
  GraduationCap,
  History,
  House,
  LayoutDashboard,
  Library,
  Package,
  Smartphone,
  Sparkles,
  Tags,
  Users,
  WandSparkles,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/lib/auth/roles";

export const salesNav = [
  { to: "/", label: "Beranda", icon: House, exact: true },
  { to: "/copilot", label: "AI Copilot", icon: Sparkles, exact: false },
  { to: "/produk", label: "Produk", icon: Smartphone, exact: false },
  { to: "/bandingkan", label: "Bandingkan", icon: GitCompareArrows, exact: false },
  { to: "/promo", label: "Promo", icon: BadgePercent, exact: false },
  { to: "/rekomendasi", label: "Rekomendasi", icon: WandSparkles, exact: false },
  { to: "/pengetahuan", label: "Pengetahuan", icon: BookOpen, exact: false },
  { to: "/pelatihan", label: "Pelatihan", icon: GraduationCap, exact: false },
] as const satisfies readonly { to: string; label: string; icon: LucideIcon; exact: boolean }[];

/** Items shown directly in the mobile bottom bar; the rest live under "Lainnya". */
export const MOBILE_PRIMARY = ["/", "/copilot", "/produk", "/promo"] as const;

export const adminNav = [
  { to: "/admin", label: "Ringkasan", icon: LayoutDashboard, permission: "admin.access", exact: true },
  { to: "/admin/produk", label: "Kelola Produk", icon: Package, permission: "products.manage", exact: false },
  { to: "/admin/impor", label: "Impor Produk", icon: FileSpreadsheet, permission: "products.import", exact: false },
  { to: "/admin/promo", label: "Kelola Promo", icon: Tags, permission: "promos.manage", exact: false },
  { to: "/admin/pengetahuan", label: "Kelola Pengetahuan", icon: Library, permission: "knowledge.manage", exact: false },
  { to: "/admin/pengguna", label: "Pengguna", icon: Users, permission: "users.view", exact: false },
  { to: "/admin/aktivitas", label: "Log Aktivitas", icon: History, permission: "activity.view", exact: false },
] as const satisfies readonly {
  to: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  exact: boolean;
}[];
