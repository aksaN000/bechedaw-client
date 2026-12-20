import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";
import type { SessionUser } from "./roles";

export const currentUser = cache(async () => {
  const session = await auth.api.getSession({ headers: await headers() });
  return (session?.user ?? null) as (SessionUser & { image?: string | null }) | null;
});

export async function requireRole(role: "user" | "seller" | "admin", path: string) {
  const user = await currentUser();
  if (!user) redirect(`/login?redirect=${encodeURIComponent(path)}`);
  if (role === "user" && user.role === "seller") redirect("/dashboard/seller");
  if ((user.role ?? "user") !== role) redirect("/unauthorized");
  return user;
}

export async function requireApprovedSeller() {
  const user = await requireRole("seller", "/dashboard/seller");
  if (user.sellerStatus !== "approved") redirect("/dashboard/seller");
  return user;
}
