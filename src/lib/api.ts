import { authClient } from "./auth-client";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5100").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields: { field: string; message: string }[] = [],
  ) {
    super(message);
  }
}

export type ApiResponse<T> = { success: boolean; message: string; data: T };
export type Page<T> = { items: T[]; meta: { page: number; limit: number; total: number; totalPages: number } };

let cached: { token: string | null; until: number } | null = null;
let pending: Promise<string | null> | null = null;

async function fetchToken() {
  let token: string | null = null;
  const { data: session } = await authClient.getSession({
    fetchOptions: { onSuccess: (context) => void (token = context.response.headers.get("set-auth-jwt")) },
  });
  const found = session ? token : null;
  cached = { token: found, until: Date.now() + (found ? 10 * 60_000 : 30_000) };
  return found;
}

export async function getToken() {
  if (cached && cached.until > Date.now()) return cached.token;
  pending ??= fetchToken().finally(() => {
    pending = null;
  });
  return pending;
}

export function forgetToken() {
  cached = null;
  pending = null;
}

type Options = Omit<RequestInit, "body"> & { body?: unknown; auth?: boolean };

export async function api<T>(path: string, { body, auth = true, headers, ...rest }: Options = {}): Promise<ApiResponse<T>> {
  const token = auth ? await getToken().catch(() => null) : null;
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    ...rest,
    headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = await response.json().catch(() => null);
  if (response.status === 401) forgetToken();
  if (!response.ok) throw new ApiError(response.status, json?.message ?? "Something went wrong. Please try again.", json?.errors ?? []);
  return json as ApiResponse<T>;
}

export const query = (params: Record<string, string | number | boolean | null | undefined>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  const text = search.toString();
  return text ? `?${text}` : "";
};
