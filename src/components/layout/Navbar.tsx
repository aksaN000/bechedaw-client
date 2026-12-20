"use client";

import { Menu, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { openAssistant } from "@/lib/assistant";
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
        <nav className="ml-2 hidden items-center gap-0.5 xl:flex" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active(link.href) ? "page" : undefined}
              className={cn(
                "whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                active(link.href) && "bg-accent text-accent-foreground hover:text-accent-foreground",
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <NavSearch className="ml-auto hidden w-full max-w-64 min-w-40 md:block" />
        <div className="ml-auto flex items-center gap-0.5 md:ml-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Ask the assistant" onClick={() => openAssistant()}>
                <Sparkles className="size-4.5 text-sand-ink dark:text-sand" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Ask the assistant</TooltipContent>
          </Tooltip>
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
                  {[...NAV_LINKS, { href: "/assistant", label: "Assistant" }].map((link) => (
                    <Link key={link.href} href={link.href} onClick={() => setOpen(false)} className={cn("flex items-center gap-2 rounded-lg px-3 py-2.5 font-medium hover:bg-muted", active(link.href) && "bg-accent text-accent-foreground")}>
                      {link.href === "/assistant" && <Sparkles className="size-4 text-sand-ink dark:text-sand" aria-hidden />}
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
