"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import TownSquare from "@/components/TownSquare";
import SearchBar from "@/components/SearchBar";
import BiomeGrid from "@/components/BiomeGrid";
import TitleListPanel from "@/components/TitleListPanel";
import RecsPanel from "@/components/RecsPanel";
import NpcDialog from "@/components/NpcDialog";

import { fetchBiomes, recommendForTitle } from "@/lib/api";
import type { BiomesResponse, RecommendResponse, PlayerProfile } from "@/lib/types";
import { loadProfile } from "@/lib/storage";

export default function WorldPage() {
  const router = useRouter();

  // gate: must be “logged in”
  useEffect(() => {
    const ok = localStorage.getItem("pcdq_logged_in") === "1";
    if (!ok) router.replace("/");
  }, [router]);

  // player profile
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  useEffect(() => {
    setProfile(loadProfile());
  }, []);

  // backend data
  const [biomesData, setBiomesData] = useState<BiomesResponse | null>(null);
  const [biomesError, setBiomesError] = useState<string | null>(null);

  const [selectedBiomeId, setSelectedBiomeId] = useState<string | null>(null);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  const [recsLoading, setRecsLoading] = useState(false);
  const [recsError, setRecsError] = useState<string | null>(null);
  const [recsData, setRecsData] = useState<RecommendResponse | null>(null);

  // Panel refs for “building opens panel”
  const biomesRef = useRef<HTMLDivElement | null>(null);
  const searchRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<HTMLDivElement | null>(null);
  const chestRef = useRef<HTMLDivElement | null>(null);

  const [highlight, setHighlight] = useState<null | "biomes" | "search" | "board" | "chest">(null);

  function scrollTo(ref: React.RefObject<HTMLDivElement | null>) {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => setHighlight(null), 800);
  }  

  function activateFromTown(id: "biomes" | "search" | "board" | "chest") {
    setHighlight(id);
    if (id === "biomes") scrollTo(biomesRef);
    if (id === "search") scrollTo(searchRef);
    if (id === "board") scrollTo(boardRef);
    if (id === "chest") scrollTo(chestRef);
  }

  // load biomes
  useEffect(() => {
    let cancelled = false;
    async function run() {
      try {
        const data = await fetchBiomes(8);
        if (!cancelled) setBiomesData(data);
      } catch (e: any) {
        if (!cancelled) setBiomesError(e?.message ?? "Failed to load biomes");
      }
    }
    run();
    return () => {
      cancelled = true;
    };
  }, []);

  const biomeIds = useMemo(() => {
    if (!biomesData) return [];
    return Object.keys(biomesData.biomes).sort((a, b) => Number(a) - Number(b));
  }, [biomesData]);

  const titlesInSelectedBiome = useMemo(() => {
    if (!biomesData || !selectedBiomeId) return [];
    return biomesData.biomes[selectedBiomeId] ?? [];
  }, [biomesData, selectedBiomeId]);

  async function pickTitle(title: string) {
    setSelectedTitle(title);
    setRecsError(null);
    setRecsData(null);
    setRecsLoading(true);

    try {
      const data = await recommendForTitle(title, 5);
      setRecsData(data);
    } catch (e: any) {
      setRecsError(e?.message ?? "Failed to fetch recommendations");
    } finally {
      setRecsLoading(false);
    }
  }

  const npcMessage = useMemo(() => {
    if (recsLoading) return "Hold on… I’m rummaging through the archive 📚";
    if (recsError) return "Oops — I couldn’t open the chest. Check the backend is running.";
    if (!selectedTitle) return "Walk around Town Square, then pick a title — I’ll recommend your next adventure.";
    if (!recsData) return "Opening the chest…";
    const top = recsData.explanations?.[0];
    if (!top) return "I couldn’t find anything similar yet. Try another title!";
    return `Top match: “${top.title}” — ${top.npc_says}`;
  }, [recsLoading, recsError, selectedTitle, recsData]);

  const highlightClass = (id: typeof highlight) =>
    highlight === id ? "ring-2 ring-black/30 shadow-lg" : "";

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-6xl px-5 py-10 space-y-6">
        <header className="flex items-start justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold game-title">
              Pixel Content Discovery Quest
            </h1>
            <p className="text-sm opacity-70">
              Town Square → explore biomes → pick a title → explainable recommendations (NPC style).
            </p>
          </div>

          <button
            className="rounded-2xl border px-4 py-2 bg-white/70 hover:bg-white transition"
            onClick={() => {
              localStorage.removeItem("pcdq_logged_in");
              router.push("/");
            }}
          >
            switch player
          </button>
        </header>

        {/* Town Square */}
        {profile && <TownSquare profile={profile} onActivate={activateFromTown} />}

        {/* Panels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div ref={searchRef} className={`game-card rounded-3xl p-5 sparkle ${highlightClass("search")}`}>
            <SearchBar onPickTitle={pickTitle} />
          </div>

          <div ref={biomesRef} className={`game-card rounded-3xl p-5 sparkle md:col-span-2 ${highlightClass("biomes")}`}>
            {biomesError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm">
                {biomesError}
              </div>
            )}
            {!biomesData && !biomesError && (
              <div className="text-sm opacity-70">Loading biomes…</div>
            )}
            {biomesData && (
              <BiomeGrid
                biomeIds={biomeIds}
                selectedBiomeId={selectedBiomeId}
                onSelectBiome={(id) => {
                  setSelectedBiomeId(id);
                  setSelectedTitle(null);
                  setRecsData(null);
                  setRecsError(null);
                }}
              />
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div ref={boardRef} className={`game-card rounded-3xl p-5 sparkle ${highlightClass("board")}`}>
            <TitleListPanel
              biomeId={selectedBiomeId}
              titles={titlesInSelectedBiome}
              selectedTitle={selectedTitle}
              onPickTitle={pickTitle}
            />
          </div>

          <div ref={chestRef} className={`game-card rounded-3xl p-5 sparkle ${highlightClass("chest")}`}>
            <RecsPanel
              selectedTitle={selectedTitle}
              loading={recsLoading}
              data={recsData}
              error={recsError}
              onPickTitle={pickTitle}
            />
          </div>

          <div className="game-card rounded-3xl p-5 sparkle">
            <NpcDialog title={selectedTitle} message={npcMessage} />
          </div>
        </div>
      </div>
    </main>
  );
}
