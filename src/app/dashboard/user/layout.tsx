import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export default async function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("user", "/dashboard/user");
  return (
    <DashboardShell kind="user" user={user}>
      {children}
    </DashboardShell>
  );
}
