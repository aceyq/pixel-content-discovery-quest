import type { PlayerProfile } from "./types";

const KEY = "pcdq_player_profile_v1";

export const DEFAULT_PROFILE: PlayerProfile = {
    name: "Acelynn",
    skin: "#F6D2C9",
    hair: "#B9A7FF",
    outfit: "#A7F3D0",
    eyeColor: "#6EA8FF",
    outfitStyle: "dress",
    accessory: "bow",
  };  

export function loadProfile(): PlayerProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;

  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_PROFILE;

    const parsed = JSON.parse(raw) as PlayerProfile;

    if (
        !parsed?.name ||
        !parsed?.skin ||
        !parsed?.hair ||
        !parsed?.outfit ||
        !parsed?.eyeColor ||
        !parsed?.outfitStyle ||
        !parsed?.accessory
      ) {
        return DEFAULT_PROFILE;
      }      
      
    return parsed;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: PlayerProfile) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(profile));
}
