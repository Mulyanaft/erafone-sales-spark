import type { Role } from "@/lib/types";

/**
 * Role-based access control.
 * Single source of truth for what each role may do. The same permission names
 * are planned to be enforced server-side (RLS / has_role) once a backend exists.
 */

export const ROLE_LABELS: Record<Role, string> = {
  admin: "Admin",
  store_leader: "Store Leader",
  sales_staff: "Sales Staff",
};

export type Permission =
  | "sales.access"
  | "admin.access"
  | "products.manage"
  | "products.import"
  | "promos.manage"
  | "knowledge.manage"
  | "users.view"
  | "users.manage"
  | "activity.view"
  | "stores.manage";

const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  admin: [
    "sales.access",
    "admin.access",
    "products.manage",
    "products.import",
    "promos.manage",
    "knowledge.manage",
    "users.view",
    "users.manage",
    "activity.view",
    "stores.manage",
  ],
  store_leader: [
    "sales.access",
    "admin.access",
    "promos.manage",
    "knowledge.manage",
    "users.view",
    "activity.view",
  ],
  sales_staff: ["sales.access"],
};

export function can(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function permissionsFor(role: Role): readonly Permission[] {
  return ROLE_PERMISSIONS[role];
}
