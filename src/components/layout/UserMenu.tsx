"use client";

import { LayoutDashboard, LogOut, Package, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { forgetToken } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import { initials } from "@/lib/format";
import { dashboardHome, type SessionUser } from "@/lib/roles";

export function UserAvatar({ name, image, className }: { name: string; image?: string | null; className?: string }) {
  return (
    <Avatar className={className}>
      {image && <AvatarImage src={image} alt="" />}
      <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">{initials(name)}</AvatarFallback>
    </Avatar>
  );
}

export function useLogout() {
  const router = useRouter();
  return async () => {
    await signOut();
    forgetToken();
    toast.success("You are logged out. See you soon.");
    router.push("/");
    router.refresh();
  };
}

export function UserMenu({ user }: { user: SessionUser }) {
  const logout = useLogout();
  const home = dashboardHome(user);
  const ordersHref = user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";
  const profileHref = user.role === "admin" ? "/dashboard/admin" : `${home}/profile`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50" aria-label="Account menu">
        <UserAvatar name={user.name} image={user.image} className="size-9 border" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <span className="block truncate font-semibold">{user.name}</span>
          <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={home}>
            <LayoutDashboard /> Dashboard
          </Link>
        </DropdownMenuItem>
        {user.role === "seller" && (
          <DropdownMenuItem asChild>
            <Link href="/dashboard/seller/listings">
              <Store /> My Listings
            </Link>
          </DropdownMenuItem>
        )}
        {user.role !== "admin" && (
          <DropdownMenuItem asChild>
            <Link href={ordersHref}>
              <Package /> My Orders
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuItem asChild>
          <Link href={profileHref}>
            <UserRound /> Profile Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={logout}>
          <LogOut /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
