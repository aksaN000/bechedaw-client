import { API_URL, type ApiResponse } from "./api";

export async function serverApi<T>(path: string, revalidate = 60): Promise<T | null> {
  try {
    const response = await fetch(`${API_URL}${path}`, { next: { revalidate } });
    if (!response.ok) return null;
    return ((await response.json()) as ApiResponse<T>).data;
  } catch {
    return null;
  }
}
