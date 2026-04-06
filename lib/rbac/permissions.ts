import type { AdminRole } from "@/types/admin";

export const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Super Admin",
  FINANCE: "Financeiro",
  SUPPORT: "Suporte",
  VIEWER: "Visualização",
};

export type AdminPermission =
  | "dashboard:view"
  | "businesses:manage"
  | "plans:manage"
  | "payments:manage"
  | "subscriptions:manage"
  | "appointments:manage"
  | "admins:manage"
  | "audit:view"
  | "notes:write"
  | "settings:manage";

const permissionMatrix: Record<AdminRole, AdminPermission[]> = {
  SUPER_ADMIN: [
    "dashboard:view",
    "businesses:manage",
    "plans:manage",
    "payments:manage",
    "subscriptions:manage",
    "appointments:manage",
    "admins:manage",
    "audit:view",
    "notes:write",
    "settings:manage",
  ],
  FINANCE: [
    "dashboard:view",
    "payments:manage",
    "subscriptions:manage",
    "audit:view",
    "notes:write",
  ],
  SUPPORT: [
    "dashboard:view",
    "businesses:manage",
    "appointments:manage",
    "audit:view",
    "notes:write",
  ],
  VIEWER: ["dashboard:view"],
};

export function hasPermission(role: AdminRole, permission: AdminPermission) {
  return permissionMatrix[role].includes(permission);
}

export function hasSomeRole(role: AdminRole, allowedRoles: AdminRole[]) {
  return allowedRoles.includes(role);
}
