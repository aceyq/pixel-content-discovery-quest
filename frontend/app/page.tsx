"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import AvatarPixel from "@/components/AvatarPixel";
import CharacterCustomizer from "@/components/CharacterCustomizer";
import { DEFAULT_PROFILE, loadProfile, saveProfile } from "@/lib/storage";
import type { PlayerProfile } from "@/lib/types";

export default function LoginPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<PlayerProfile>(DEFAULT_PROFILE);
  const [password, setPassword] = useState("");
  const [hint, setHint] = useState<string | null>(null);

  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  useEffect(() => {
    saveProfile(profile);
  }, [profile]);

  const canEnter = useMemo(() => {
    return (profile.name ?? "").trim().length > 0;
  }, [profile.name]);

  function enterWorld(e?: React.FormEvent) {
    e?.preventDefault();
    if (!canEnter) {
      setHint("Pick a name for your explorer ✨");
      return;
    }

    // Password gag: anything works
    const pwd = password.trim();
    if (pwd.length === 0) {
      setHint("psst… any password works. try “stardew” ✨");
      return;
    }

    // Mark as “logged in” (simple localStorage gate)
    localStorage.setItem("pcdq_logged_in", "1");

    router.push("/world");
  }

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-6xl px-5 py-12">
        <header className="space-y-2">
          <h1 className="text-3xl md:text-4xl font-extrabold game-title">
            Pixel Content Discovery Quest
          </h1>
          <p className="opacity-75">
            Make an explorer → “login” → enter Town Square → discover biomes & recommendations.
          </p>
        </header>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left: profile card */}
          <div className="game-card rounded-3xl p-6 sparkle">
            <div className="flex items-center gap-5">
              <div className="rounded-3xl border bg-white/70 p-4">
                <AvatarPixel profile={profile} size={6} />
              </div>

              <div className="space-y-1">
                <div className="text-xs opacity-60 font-semibold">PLAYER</div>
                <div className="text-2xl font-extrabold">{profile.name || "your explorer"}</div>
                <div className="text-sm opacity-70">customize first, then enter the world</div>
              </div>
            </div>

            <div className="mt-6 rounded-3xl border bg-white/65 p-5">
              <CharacterCustomizer
                profile={profile}
                onChange={setProfile}
                onReset={() => setProfile(DEFAULT_PROFILE)}
              />
            </div>
          </div>

          {/* Right: login form */}
          <div className="game-card rounded-3xl p-6 sparkle">
            <div className="text-lg font-extrabold">Start screen</div>
            <div className="text-sm opacity-70 mt-1">
              like Netflix profiles… but cuter 🌸
            </div>

            <form className="mt-6 space-y-4" onSubmit={enterWorld}>
              <label className="block text-sm font-semibold">Explorer name</label>
              <input
                value={profile.name}
                onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))}
                className="w-full rounded-2xl border px-4 py-3 bg-white/70"
                placeholder="Acelynn"
              />

              <label className="block text-sm font-semibold mt-3">Password</label>
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-2xl border px-4 py-3 bg-white/70"
                placeholder="(anything works)"
                type="password"
              />

              {hint && (
                <div className="rounded-2xl border bg-white/70 px-4 py-3 text-sm">
                  {hint}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-2xl border px-4 py-3 font-extrabold bg-white/75 hover:bg-white transition"
              >
                Enter Town Square →
              </button>

              <div className="text-xs opacity-60">
                Hint: literally any password works. this is just vibes ✨
              </div>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
