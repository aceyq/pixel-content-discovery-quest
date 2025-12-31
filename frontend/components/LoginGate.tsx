"use client";

import { useMemo, useState } from "react";
import type { PlayerProfile } from "@/lib/types";
import AvatarPixel from "@/components/AvatarPixel";
import CharacterCustomizer from "@/components/CharacterCustomizer";

type Props = {
  profile: PlayerProfile;
  onChangeProfile: (next: PlayerProfile) => void;
  onResetProfile: () => void;
  onLogin: (password: string) => void;
};

export default function LoginGate({
  profile,
  onChangeProfile,
  onResetProfile,
  onLogin,
}: Props) {
  const [pw, setPw] = useState("");
  const [touched, setTouched] = useState(false);

  const hint = useMemo(() => {
    if (!touched) return "hint: anything works ✨";
    if (pw.length === 0) return "type literally anything and press enter 🌱";
    return "perfect. welcome in 🫶";
  }, [pw, touched]);

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* prettier background layers */}
      <div className="bg-sky2" />
      <div className="bg-sun" />
      <div className="bg-clouds2" />
      <div className="bg-hills2" />
      <div className="bg-grass2" />
      <div className="bg-grain" />

      {/* Center content */}
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-10">
        <div className="w-full space-y-6">
          <div className="text-center">
            <div className="inline-block rounded-full px-4 py-2 text-xs font-semibold game-pill">
              ✨ start screen
            </div>
            <h1 className="mt-4 text-3xl md:text-6xl font-black tracking-tight game-title">
              Pixel Content Discovery Quest
            </h1>
            <p className="mt-2 text-sm md:text-base opacity-80">
              customize your explorer → “log in” → enter the discovery world
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Left: Avatar preview */}
            <div className="rounded-3xl p-6 game-card">
              <div className="text-xs uppercase tracking-wider opacity-70">
                your explorer
              </div>
              <div className="mt-2 text-2xl font-bold">{profile.name}</div>

              <div className="mt-4 sparkle flex justify-center">
                <AvatarPixel profile={profile} size={8} />
              </div>

              <div className="mt-4 text-xs opacity-70 text-center">
                hover for sparkles ✨
              </div>
            </div>

            {/* Middle: Customizer */}
            <div className="rounded-3xl p-6 game-card">
              <CharacterCustomizer
                profile={profile}
                onChange={onChangeProfile}
                onReset={onResetProfile}
              />
            </div>

            {/* Right: Login */}
            <div className="rounded-3xl p-6 game-card">
              <div className="text-sm font-semibold">Enter the world</div>
              <div className="text-xs opacity-70">
                (this is vibe-only for now)
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onLogin(pw);
                }}
                className="mt-4 space-y-2"
              >
                <label className="block text-sm font-semibold">
                  password
                </label>

                <input
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  onFocus={() => setTouched(true)}
                  placeholder="enter anything…"
                  className="w-full rounded-2xl border bg-white px-4 py-3 shadow-sm focus:outline-none focus:ring"
                />

                <div className="text-xs opacity-70">{hint}</div>

                <button
                  type="submit"
                  className="mt-2 w-full rounded-2xl border px-4 py-3 text-sm font-semibold bg-white hover:bg-gray-50 transition"
                >
                  start adventure ✨
                </button>
              </form>

              <div className="mt-4 text-xs opacity-60">
                interview note: later we can swap this for real auth (OAuth / JWT),
                but for the demo it creates narrative onboarding.
              </div>
            </div>
          </div>

          <div className="text-center text-xs opacity-70">
            tip: refresh after customizing — your explorer stays saved 🫶
          </div>
        </div>
      </div>
    </div>
  );
}
