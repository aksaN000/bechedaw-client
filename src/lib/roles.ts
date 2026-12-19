import type { Role, SellerStatus } from "./types";

export type SessionUser = { id: string; name: string; email: string; image?: string | null; role?: string | null; sellerStatus?: string | null };

export function dashboardHome(user: Pick<SessionUser, "role" | "sellerStatus"> | null | undefined) {
  if (!user) return "/login";
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

export const roleOf = (user: SessionUser | null | undefined) => (user?.role ?? "user") as Role;
export const sellerStatusOf = (user: SessionUser | null | undefined) => (user?.sellerStatus ?? null) as SellerStatus | null;
