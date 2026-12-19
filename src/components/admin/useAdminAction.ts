"use client";

import { toast } from "sonner";
import { api } from "@/lib/api";

export function useAdminAction(reload: () => void) {
  return async (path: string, method: "PATCH" | "DELETE" | "POST", body: unknown, fallback: string) => {
    try {
      const { message } = await api(path, { method, body });
      toast.success(message || fallback);
      reload();
    } catch (error) {
      toast.error((error as Error).message);
      throw error;
    }
  };
}
