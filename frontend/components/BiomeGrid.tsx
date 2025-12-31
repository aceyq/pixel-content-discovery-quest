"use client";

type Props = {
  biomeIds: string[];
  selectedBiomeId: string | null;
  onSelectBiome: (biomeId: string) => void;
};

export default function BiomeGrid({ biomeIds, selectedBiomeId, onSelectBiome }: Props) {
  return (
    <div>
      <div className="flex items-end justify-between mb-3">
        <h2 className="text-lg font-semibold">Biomes</h2>
        <div className="text-xs opacity-70">click a biome to explore</div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {biomeIds.map((id) => {
          const active = id === selectedBiomeId;
          return (
            <button
              key={id}
              onClick={() => onSelectBiome(id)}
              className={[
                "rounded-2xl border px-4 py-4 text-left shadow-sm transition",
                active ? "bg-black text-white" : "bg-white hover:bg-gray-50",
              ].join(" ")}
            >
              <div className="text-sm font-semibold">Biome {id}</div>
              <div className="mt-1 text-xs opacity-80">
                {active ? "selected" : "open"}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
