import type { BiomesResponse, RecommendResponse, SearchResponse } from "./types";

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store" });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API ${path} failed: ${res.status} ${text}`);
  }

  return (await res.json()) as T;
}

export function fetchBiomes(k: number): Promise<BiomesResponse> {
  return getJson<BiomesResponse>(`/api/v1/biomes?k=${encodeURIComponent(k)}`);
}

export function searchTitles(q: string, limit = 10): Promise<SearchResponse> {
  return getJson<SearchResponse>(
    `/api/v1/search?q=${encodeURIComponent(q)}&limit=${encodeURIComponent(limit)}`
  );
}

export function recommendForTitle(title: string, k = 5): Promise<RecommendResponse> {
  return getJson<RecommendResponse>(
    `/api/v1/recommend?title=${encodeURIComponent(title)}&k=${encodeURIComponent(k)}`
  );
}
