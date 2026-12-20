"use client";

import { LayoutDashboard, LogOut, Package, Store, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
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

const ROLE_LABEL: Record<string, string> = { admin: "Admin", seller: "Seller", user: "Buyer" };

export function UserMenu({ user }: { user: SessionUser }) {
  const logout = useLogout();
  const home = dashboardHome(user);
  const ordersHref = user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";
  const profileHref = user.role === "admin" ? "/dashboard/admin" : `${home}/profile`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="ml-1 rounded-full outline-none ring-offset-2 ring-offset-background focus-visible:ring-2 focus-visible:ring-ring" aria-label="Account menu">
        <UserAvatar name={user.name} image={user.image} className="size-9 ring-2 ring-primary/25 ring-offset-2 ring-offset-background" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="flex items-center gap-3 py-2 font-normal text-foreground">
          <UserAvatar name={user.name} image={user.image} className="size-10" />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold">{user.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
            <span className="mt-1.5 inline-block rounded-full bg-accent px-2 py-0.5 text-[0.7rem] font-semibold text-accent-foreground">
              {ROLE_LABEL[user.role ?? "user"] ?? "Buyer"}
            </span>
          </span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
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
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={logout}>
          <LogOut /> Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
