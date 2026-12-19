"use client";

import { useEffect, useSyncExternalStore } from "react";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

let ids = new Set<string>();
let loadedFor: string | null = null;
let ready = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const snapshot = () => ids;
const empty = new Set<string>();

export function useWishlist() {
  const { data } = useSession();
  const userId = data?.user.id ?? null;
  const saved = useSyncExternalStore(subscribe, snapshot, () => empty);

  useEffect(() => {
    if (!userId || loadedFor === userId) return;
    loadedFor = userId;
    api<string[]>("/users/me/wishlist/ids")
      .then(({ data: list }) => {
        ids = new Set(list);
        ready = true;
        emit();
      })
      .catch(() => (loadedFor = null));
  }, [userId]);

  async function toggle(listingId: string) {
    const had = ids.has(listingId);
    const next = new Set(ids);
    if (had) next.delete(listingId);
    else next.add(listingId);
    ids = next;
    emit();
    try {
      await api(`/users/me/wishlist/${listingId}`, { method: had ? "DELETE" : "POST" });
      return !had;
    } catch (error) {
      const back = new Set(ids);
      if (had) back.add(listingId);
      else back.delete(listingId);
      ids = back;
      emit();
      throw error;
    }
  }

  return { ready, signedIn: Boolean(userId), role: (data?.user as { role?: string } | undefined)?.role, saved, toggle };
}
