import { redirect } from "next/navigation";
import { dashboardHome } from "@/lib/roles";
import { currentUser } from "@/lib/session";

export default async function DashboardRedirect() {
  redirect(dashboardHome(await currentUser()));
}
