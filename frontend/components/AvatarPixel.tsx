"use client";

import type { PlayerProfile } from "@/lib/types";

type Props = {
  profile: PlayerProfile;
  size?: number;
};

type Code =
  | "t" // transparent
  | "o" // outline (soft)
  | "h" // hair
  | "s" // skin
  | "c" // clothes
  | "d" // clothes shade
  | "i" // iris (eye color)
  | "p" // pupil
  | "w" // eye shine
  | "b" // blush
  | "m" // mouth
  | "k" // accessory color (use outfit or hair)
  | "g"; // glasses line

export default function AvatarPixel({ profile, size = 7 }: Props) {
  const px = `${size}px`;

  // Soft colors (less harsh than black)
  const T = "transparent";
  const O = "rgba(30, 30, 40, 0.20)";
  const P = "rgba(20, 20, 30, 0.70)";
  const W = "rgba(255,255,255,0.95)";
  const B = "rgba(255, 120, 180, 0.30)";
  const M = "rgba(180, 80, 120, 0.55)";
  const SH = "rgba(0,0,0,0.10)";
  const G = "rgba(60, 60, 80, 0.35)";

  const skin = profile.skin;
  const hair = profile.hair;
  const outfit = profile.outfit;
  const iris = profile.eyeColor;

  // Head: bigger eyes, bangs, mouth
  const head: Code[][] = [
    ["t","t","t","t","t","t","o","o","o","o","t","t","t","t","t","t"],
    ["t","t","t","t","t","o","h","h","h","h","o","t","t","t","t","t"],
    ["t","t","t","t","o","h","h","h","h","h","h","o","t","t","t","t"],
    ["t","t","t","o","h","h","h","h","h","h","h","h","o","t","t","t"],
    // bangs framing face
    ["t","t","o","h","h","s","s","s","s","s","s","h","h","o","t","t"],
    ["t","o","h","h","s","s","s","s","s","s","s","s","h","h","o","t"],
    // BIG EYES: iris + pupil
    ["t","o","h","s","s","i","i","p","s","p","i","i","s","h","o","t"],
    // Shine
    ["t","o","h","s","s","w","i","p","s","p","i","w","s","h","o","t"],
    // blush + mouth
    ["t","o","h","s","b","s","s","m","m","s","s","b","s","h","o","t"],
    ["t","t","o","h","s","s","s","s","s","s","s","s","h","o","t","t"],
  ];

  // Outfit variants (more defined)
  const hoodie: Code[][] = [
    ["t","t","t","o","c","c","c","c","c","c","c","c","o","t","t","t"],
    ["t","t","t","o","c","d","c","c","c","c","d","c","o","t","t","t"],
    // sleeves
    ["t","t","t","o","c","c","c","d","d","c","c","c","o","t","t","t"],
    ["t","t","t","t","o","c","c","o","o","c","c","o","t","t","t","t"],
    // legs/boots (soft outline)
    ["t","t","t","t","t","o","o","t","t","o","o","t","t","t","t","t"],
    ["t","t","t","t","t","t","t","t","t","t","t","t","t","t","t","t"],
  ];

  const suit: Code[][] = [
    ["t","t","t","o","c","c","c","c","c","c","c","c","o","t","t","t"],
    // lapels
    ["t","t","t","o","c","d","c","c","c","c","d","c","o","t","t","t"],
    // waist line
    ["t","t","t","o","c","c","d","d","d","d","c","c","o","t","t","t"],
    ["t","t","t","t","o","c","c","o","o","c","c","o","t","t","t","t"],
    ["t","t","t","t","t","o","o","t","t","o","o","t","t","t","t","t"],
    ["t","t","t","t","t","t","t","t","t","t","t","t","t","t","t","t"],
  ];

  const dress: Code[][] = [
    ["t","t","t","o","c","c","c","c","c","c","c","c","o","t","t","t"],
    ["t","t","t","o","c","d","c","c","c","c","d","c","o","t","t","t"],
    // skirt flare
    ["t","t","o","c","c","c","c","c","c","c","c","c","c","o","t","t"],
    ["t","o","c","c","c","c","c","o","o","c","c","c","c","c","o","t"],
    // little shoes
    ["t","t","t","t","o","o","t","t","t","t","o","o","t","t","t","t"],
    ["t","t","t","t","t","t","t","t","t","t","t","t","t","t","t","t"],
  ];

  const body =
    profile.outfitStyle === "dress"
      ? dress
      : profile.outfitStyle === "suit"
      ? suit
      : hoodie;

  // Accessory overlay: we draw on top of head/body (16x16)
  const overlay: Code[][] = Array.from({ length: 16 }, () =>
    Array.from({ length: 16 }, () => "t" as Code)
  );

  if (profile.accessory === "bow") {
    // small bow near top-right hair
    overlay[2][11] = "k";
    overlay[2][12] = "k";
    overlay[3][10] = "k";
    overlay[3][11] = "k";
    overlay[3][12] = "k";
    overlay[3][13] = "k";
  }

  if (profile.accessory === "star") {
    // tiny star clip near top-left
    overlay[2][4] = "k";
    overlay[3][3] = "k";
    overlay[3][4] = "k";
    overlay[3][5] = "k";
    overlay[4][4] = "k";
  }

  if (profile.accessory === "glasses") {
    // simple glasses line across eyes
    for (let x = 4; x <= 11; x++) overlay[7][x] = "g";
    overlay[7][7] = "g"; // bridge
  }

  // Compose final 16x16 sprite: head (10 rows) + body (6 rows)
  const base: Code[][] = [...head, ...body];

  // Merge overlay on top of base
  const sprite: Code[][] = base.map((row, y) =>
    row.map((cell, x) => (overlay[y]?.[x] && overlay[y][x] !== "t" ? overlay[y][x] : cell))
  );

  function colorFor(code: Code) {
    if (code === "t") return T;
    if (code === "o") return O;
    if (code === "h") return hair;
    if (code === "s") return skin;
    if (code === "c") return outfit;
    if (code === "d") return SH;
    if (code === "i") return iris;
    if (code === "p") return P;
    if (code === "w") return W;
    if (code === "b") return B;
    if (code === "m") return M;
    if (code === "g") return G;

    // accessory color "k": use outfit for bow/star (cute match)
    return outfit;
  }

  return (
    <div className="inline-block rounded-3xl border bg-white/80 backdrop-blur p-3 shadow-sm">
      <div
        className="grid"
        style={{
          gridTemplateColumns: `repeat(16, ${px})`,
          gridAutoRows: px,
          imageRendering: "pixelated",
        }}
      >
        {sprite.flat().map((code, idx) => (
          <div
            key={idx}
            style={{
              width: px,
              height: px,
              backgroundColor: colorFor(code),
            }}
          />
        ))}
      </div>
    </div>
  );
}
