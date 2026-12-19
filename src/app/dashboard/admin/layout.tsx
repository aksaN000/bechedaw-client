import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("admin", "/dashboard/admin");
  return (
    <DashboardShell kind="admin" user={user}>
      {children}
    </DashboardShell>
  );
}
