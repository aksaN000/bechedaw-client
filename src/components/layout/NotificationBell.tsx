"use client";

import { Bell } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import { timeAgo } from "@/lib/format";
import type { Notification } from "@/lib/types";

export function NotificationBell() {
  const [items, setItems] = useState<Notification[]>([]);
  const [unread, setUnread] = useState(0);

  const load = useCallback(async () => {
    try {
      const { data } = await api<{ items: Notification[]; unread: number }>("/notifications");
      setItems(data.items);
      setUnread(data.unread);
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    const timer = setInterval(load, 60_000);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [load]);

  async function markRead(open: boolean) {
    if (open || !unread) return;
    setUnread(0);
    setItems((list) => list.map((item) => ({ ...item, read: true })));
    await api("/notifications/read", { method: "PATCH" }).catch(() => null);
  }

  return (
    <DropdownMenu onOpenChange={markRead}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={unread ? `${unread} new notifications` : "Notifications"}>
          <Bell className="size-4.5" />
          {unread > 0 && <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-4 font-semibold text-white">{unread > 9 ? "9+" : unread}</span>}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80 p-0">
        <DropdownMenuLabel className="flex items-center justify-between px-4 py-3 text-sm font-semibold text-foreground">
          Notifications
          {unread > 0 && <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">{unread} new</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="m-0" />
        <div className="max-h-96 overflow-y-auto">
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-muted-foreground">Nothing new yet. Order updates and approvals show up here.</p>
          ) : (
            items.map((item) => (
              <Link key={item._id} href={item.link || "#"} className="flex gap-3 border-b px-4 py-3 text-sm last:border-0 hover:bg-muted">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${item.read ? "bg-transparent" : "bg-sand"}`} />
                <span className="min-w-0">
                  <span className="block leading-snug">{item.message}</span>
                  <span className="mt-1 block text-xs text-muted-foreground">{timeAgo(item.createdAt)}</span>
                </span>
              </Link>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
