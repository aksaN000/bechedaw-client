"use client";

import { useEffect, useState } from "react";
import { api } from "./api";
import type { Category } from "./types";

let cache: Category[] | null = null;

export function useCategories() {
  const [list, setList] = useState<Category[]>(cache ?? []);
  useEffect(() => {
    if (cache) return;
    api<Category[]>("/categories", { auth: false })
      .then(({ data }) => {
        cache = data;
        setList(data);
      })
      .catch(() => null);
  }, []);
  return list;
}
