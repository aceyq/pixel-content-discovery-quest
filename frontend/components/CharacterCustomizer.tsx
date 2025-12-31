"use client";

import type { PlayerProfile } from "@/lib/types";

type Props = {
  profile: PlayerProfile;
  onChange: (next: PlayerProfile) => void;
  onReset: () => void;
};

// Pastel palettes (curated, game-like)
const SKIN_SWATCHES = ["#FBE3DD", "#F6D2C9", "#EFC2B2", "#DFA58F", "#C98D78"];
const HAIR_SWATCHES = ["#B9A7FF", "#FFD6E7", "#A7F3D0", "#FFF1A8", "#BFE3FF"];
const OUTFIT_SWATCHES = ["#A7F3D0", "#BFE3FF", "#FFD6E7", "#FFF1A8", "#E9D5FF"];
const EYE_SWATCHES = ["#6EA8FF", "#7EE2D1", "#B08BFF", "#FF92C2", "#8BD17C"];

function SwatchRow({
  label,
  value,
  swatches,
  onPick,
}: {
  label: string;
  value: string;
  swatches: string[];
  onPick: (hex: string) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-semibold">{label}</div>
      <div className="flex flex-wrap gap-2">
        {swatches.map((hex) => {
          const selected = hex.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              onClick={() => onPick(hex)}
              className={[
                "h-9 w-9 rounded-lg border transition",
                "hover:scale-[1.04]",
                selected ? "ring-2 ring-black/30" : "",
              ].join(" ")}
              style={{ backgroundColor: hex }}
              aria-label={`${label} ${hex}`}
              title={hex}
            />
          );
        })}
      </div>
    </div>
  );
}

function Chip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        "px-3 py-2 rounded-xl border text-sm font-semibold transition",
        active ? "bg-white shadow-sm" : "bg-white/60 hover:bg-white",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

export default function CharacterCustomizer({ profile, onChange, onReset }: Props) {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-sm font-bold">Character Creator</div>
        <div className="text-xs opacity-70">
          pastel swatches + accessories ✨
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-sm font-semibold">Name</label>
        <input
          value={profile.name}
          onChange={(e) => onChange({ ...profile, name: e.target.value })}
          className="w-full rounded-2xl border bg-white px-4 py-3 shadow-sm focus:outline-none focus:ring"
          placeholder="Your name…"
        />
      </div>

      <div className="space-y-3 rounded-2xl border bg-white/70 p-4">
        <div className="text-sm font-semibold">Outfit Style</div>
        <div className="flex gap-2 flex-wrap">
          <Chip
            label="Dress"
            active={profile.outfitStyle === "dress"}
            onClick={() => onChange({ ...profile, outfitStyle: "dress" })}
          />
          <Chip
            label="Hoodie"
            active={profile.outfitStyle === "hoodie"}
            onClick={() => onChange({ ...profile, outfitStyle: "hoodie" })}
          />
          <Chip
            label="Suit"
            active={profile.outfitStyle === "suit"}
            onClick={() => onChange({ ...profile, outfitStyle: "suit" })}
          />
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border bg-white/70 p-4">
        <div className="text-sm font-semibold">Accessory</div>
        <div className="flex gap-2 flex-wrap">
          <Chip
            label="None"
            active={profile.accessory === "none"}
            onClick={() => onChange({ ...profile, accessory: "none" })}
          />
          <Chip
            label="Bow"
            active={profile.accessory === "bow"}
            onClick={() => onChange({ ...profile, accessory: "bow" })}
          />
          <Chip
            label="Star Clip"
            active={profile.accessory === "star"}
            onClick={() => onChange({ ...profile, accessory: "star" })}
          />
          <Chip
            label="Glasses"
            active={profile.accessory === "glasses"}
            onClick={() => onChange({ ...profile, accessory: "glasses" })}
          />
        </div>
      </div>

      <div className="space-y-5">
        <SwatchRow
          label="Skin"
          value={profile.skin}
          swatches={SKIN_SWATCHES}
          onPick={(hex) => onChange({ ...profile, skin: hex })}
        />
        <SwatchRow
          label="Hair"
          value={profile.hair}
          swatches={HAIR_SWATCHES}
          onPick={(hex) => onChange({ ...profile, hair: hex })}
        />
        <SwatchRow
          label="Eyes"
          value={profile.eyeColor}
          swatches={EYE_SWATCHES}
          onPick={(hex) => onChange({ ...profile, eyeColor: hex })}
        />
        <SwatchRow
          label="Outfit"
          value={profile.outfit}
          swatches={OUTFIT_SWATCHES}
          onPick={(hex) => onChange({ ...profile, outfit: hex })}
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={onReset}
          className="rounded-2xl border px-4 py-2 text-sm font-semibold bg-white/70 hover:bg-white transition"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
