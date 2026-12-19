import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { requireRole } from "@/lib/session";

export default async function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await requireRole("seller", "/dashboard/seller");
  return (
    <DashboardShell kind={user.sellerStatus === "approved" ? "seller" : "pending"} user={user}>
      {children}
    </DashboardShell>
  );
}
