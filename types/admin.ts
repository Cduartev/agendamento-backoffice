export const ADMIN_ROLES = ["SUPER_ADMIN", "FINANCE", "SUPPORT", "VIEWER"] as const;

export type AdminRole = (typeof ADMIN_ROLES)[number];
export type BillingStatus = "trial" | "active" | "past_due" | "inactive" | "canceled";
export type BillingMode = "recurring" | "monthly_manual";
export type AppointmentStatus = "PENDING" | "CONFIRMED" | "DENIED" | "COMPLETED" | "NO_SHOW";
export type SessionStatus = "OPEN" | "CLOSED";
export type ChurnRiskLevel = "baixo" | "medio" | "alto" | "critico";

export type AdminProfile = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  is_active: boolean;
  avatar_url: string | null;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AuthenticatedAdmin = {
  userId: string;
  email: string;
  profile: AdminProfile;
};
