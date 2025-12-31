"use client";

import type { RecommendResponse } from "@/lib/types";

type Props = {
  selectedTitle: string | null;
  loading: boolean;
  data: RecommendResponse | null;
  error: string | null;
  onPickTitle: (title: string) => void;
};

export default function RecsPanel({ selectedTitle, loading, data, error, onPickTitle }: Props) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-sm font-semibold">Recommendation Chest</div>
          <div className="text-xs opacity-70">
            {selectedTitle ? `for: ${selectedTitle}` : "pick a title to open"}
          </div>
        </div>
        <div className="text-xs opacity-70">{loading ? "loading…" : " "}</div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm">
          {error}
        </div>
      )}

      {!selectedTitle && !error && (
        <div className="mt-4 text-sm opacity-70">
          Choose a title from the Town Board or Search.
        </div>
      )}

      {data && (
        <div className="mt-4 space-y-2">
          {data.explanations.map((e) => (
            <button
              key={e.title}
              onClick={() => onPickTitle(e.title)}
              className="w-full rounded-xl border p-3 text-left hover:bg-gray-50"
              title="Click to make this the new seed title"
            >
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">{e.title}</div>
                <div className="text-xs opacity-60">{e.score.toFixed(3)}</div>
              </div>
              <div className="mt-1 text-xs opacity-70">{e.npc_says}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
