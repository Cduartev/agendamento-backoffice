import { AppShell } from "@/components/layout/app-shell";
import { requireAdmin } from "@/server/services/admin-context";

export default async function ProtectedLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const admin = await requireAdmin();

  return (
    <AppShell
      adminEmail={admin.email}
      adminName={admin.profile.name}
      adminRole={admin.profile.role}
    >
      {children}
    </AppShell>
  );
}
