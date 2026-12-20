"use client";

import { Menu, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useSession } from "@/lib/auth-client";
import { dashboardHome, type SessionUser } from "@/lib/roles";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { NavSearch } from "./NavSearch";
import { NotificationBell } from "./NotificationBell";
import { ThemeToggle } from "./ThemeToggle";
import { useLogout, UserAvatar, UserMenu } from "./UserMenu";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/assistant", label: "Assistant" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data, isPending } = useSession();
  const user = data?.user as SessionUser | undefined;
  const [open, setOpen] = useState(false);
  const logout = useLogout();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/75">
      <div className="container-page flex h-16 items-center gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className={cn("flex items-center whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground 2xl:px-3", active(link.href) && "text-primary")}>
              {link.href === "/assistant" && <Sparkles className="mr-1 inline size-3.5 text-sand-ink" aria-hidden />}
              {link.label}
            </Link>
          ))}
        </nav>
        <NavSearch className="ml-auto hidden w-full max-w-xs min-w-40 md:block" />
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <ThemeToggle />
          {isPending ? (
            <span className="size-9 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <>
              <NotificationBell />
              <UserMenu user={user} />
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" asChild>
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Register</Link>
              </Button>
            </div>
          )}
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="xl:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-80">
              <SheetHeader>
                <SheetTitle className="sr-only">Menu</SheetTitle>
                <Logo />
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4 pb-6">
                <NavSearch onDone={() => setOpen(false)} />
                <nav className="flex flex-col" aria-label="Mobile">
                  {NAV_LINKS.map((link) => (
                    <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={cn("rounded-lg px-3 py-2.5 font-medium hover:bg-muted", active(link.href) && "bg-accent text-accent-foreground")}>
                      {link.href === "/assistant" && <Sparkles className="mr-1 inline size-3.5 text-sand-ink" aria-hidden />}
              {link.label}
                    </Link>
                  ))}
                </nav>
                {user ? (
                  <div className="space-y-2 border-t pt-4">
                    <div className="flex items-center gap-3 px-1">
                      <UserAvatar name={user.name} image={user.image} className="size-10" />
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{user.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </div>
                    <Button className="w-full" asChild>
                      <Link href={dashboardHome(user)} onClick={() => setOpen(false)}>
                        Dashboard
                      </Link>
                    </Button>
                    <Button variant="outline" className="w-full" onClick={logout}>
                      Logout
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 border-t pt-4">
                    <Button variant="outline" asChild>
                      <Link href="/login" onClick={() => setOpen(false)}>
                        Login
                      </Link>
                    </Button>
                    <Button asChild>
                      <Link href="/register" onClick={() => setOpen(false)}>
                        Register
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
