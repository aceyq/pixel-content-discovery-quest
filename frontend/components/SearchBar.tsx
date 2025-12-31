"use client";

import { useEffect, useState } from "react";
import { searchTitles } from "@/lib/api";

type Props = {
  onPickTitle: (title: string) => void;
};

export default function SearchBar({ onPickTitle }: Props) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const trimmed = q.trim();
      if (trimmed.length < 2) {
        setResults([]);
        return;
      }

      setLoading(true);
      try {
        const data = await searchTitles(trimmed, 8);
        if (!cancelled) setResults(data.results);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    const t = setTimeout(run, 250); // small debounce so we don't spam the API
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [q]);

  return (
    <div className="relative w-full">
      <label className="block text-sm font-medium mb-2">Search titles</label>

      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="type at least 2 letters…"
        className="w-full rounded-xl border px-4 py-3 shadow-sm focus:outline-none focus:ring"
      />

      <div className="mt-2 text-xs opacity-70">{loading ? "searching…" : " "}</div>

      {results.length > 0 && (
        <div className="absolute z-20 mt-2 w-full rounded-xl border bg-white shadow-lg overflow-hidden">
          {results.map((t) => (
            <button
              key={t}
              onClick={() => {
                onPickTitle(t);
                setQ("");
                setResults([]);
              }}
              className="w-full text-left px-4 py-3 hover:bg-gray-50"
            >
              {t}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
