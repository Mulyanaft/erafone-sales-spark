
import {
  BadgePercent,
  BookOpen,
  GitCompareArrows,
  LayoutDashboard,
  Package,
  Sparkles,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/lib/auth/roles";

export const salesNav = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/promo", label: "Promotion Center", icon: BadgePercent, exact: false },
  { to: "/copilot", label: "AI Sales Copilot", icon: Sparkles, exact: false },
  { to: "/produk", label: "Product Database", icon: Package, exact: false },
  {
    to: "/bandingkan",
    label: "Promotion Comparison & Analysis",
    icon: GitCompareArrows,
    exact: false,
  },
  { to: "/pengetahuan", label: "Knowledge", icon: BookOpen, exact: false },
] as const satisfies readonly {
  to: string;
  label: string;
  icon: LucideIcon;
  exact: boolean;
}[];

/** Items shown directly in the mobile bottom bar. */
export const MOBILE_PRIMARY = ["/", "/promo", "/copilot", "/produk"] as const;

export const adminNav = [
  {
    to: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    permission: "admin.access",
    exact: true,
  },
  {
    to: "/admin/pengetahuan",
    label: "Knowledge Management",
    icon: BookOpen,
    permission: "knowledge.manage",
    exact: false,
  },
  {
    to: "/admin/pengguna",
    label: "User Management",
    icon: Users,
    permission: "users.view",
    exact: false,
  },
] as const satisfies readonly {
  to: string;
  label: string;
  icon: LucideIcon;
  permission: Permission;
  exact: boolean;
}[];
