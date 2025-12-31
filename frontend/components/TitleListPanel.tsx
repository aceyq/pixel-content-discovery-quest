"use client";

type Props = {
  biomeId: string | null;
  titles: string[];
  selectedTitle: string | null;
  onPickTitle: (title: string) => void;
};

export default function TitleListPanel({ biomeId, titles, selectedTitle, onPickTitle }: Props) {
  if (!biomeId) {
    return (
      <div className="rounded-2xl border bg-white p-5 shadow-sm">
        <div className="text-sm font-semibold">Town Board</div>
        <div className="mt-2 text-sm opacity-70">
          Pick a biome to see the titles inside it.
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm">
      <div className="flex items-end justify-between">
        <div>
          <div className="text-sm font-semibold">Town Board</div>
          <div className="text-xs opacity-70">Biome {biomeId} titles</div>
        </div>
        <div className="text-xs opacity-70">{titles.length} shown</div>
      </div>

      <div className="mt-4 max-h-[360px] overflow-auto rounded-xl border">
        {titles.map((t) => {
          const active = t === selectedTitle;
          return (
            <button
              key={t}
              onClick={() => onPickTitle(t)}
              className={[
                "w-full text-left px-4 py-3 border-b last:border-b-0",
                active ? "bg-gray-100" : "hover:bg-gray-50",
              ].join(" ")}
            >
              <div className="text-sm">{t}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
