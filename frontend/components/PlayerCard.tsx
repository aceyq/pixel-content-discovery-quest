"use client";

import type { PlayerProfile } from "@/lib/types";
import AvatarPixel from "./AvatarPixel";

type Props = {
  profile: PlayerProfile;
};

export default function PlayerCard({ profile }: Props) {
  return (
    <div className="rounded-2xl border bg-white p-5 shadow-sm space-y-3">
      <div className="flex items-center gap-4">
        <AvatarPixel profile={profile} />
        <div>
          <div className="text-xs uppercase tracking-wide opacity-60">Player</div>
          <div className="text-lg font-semibold">{profile.name}</div>
          <div className="text-xs opacity-70">Pixel Content Discovery Quest</div>
        </div>
      </div>
    </div>
  );
}
