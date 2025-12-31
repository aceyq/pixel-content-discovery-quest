"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AvatarPixel from "@/components/AvatarPixel";
import type { PlayerProfile } from "@/lib/types";

type HotspotId = "biomes" | "search" | "board" | "chest";

type Props = {
  profile: PlayerProfile;
  onActivate: (id: HotspotId) => void;
};

type Rect = { x: number; y: number; w: number; h: number };

function clamp(n: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, n));
}

function intersects(a: Rect, b: Rect) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export default function TownSquare({ profile, onActivate }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // avatar position in "map coordinates" (pixels)
  const [pos, setPos] = useState({ x: 80, y: 90 });
  const [pressed, setPressed] = useState<Record<string, boolean>>({});
  const [activeHotspot, setActiveHotspot] = useState<HotspotId | null>(null);

  // Avatar hitbox (tuned to feel nice; not the sprite size)
  const avatarBox = useMemo<Rect>(() => {
    return { x: pos.x, y: pos.y, w: 34, h: 34 };
  }, [pos]);

  // Town square "buildings/signs" (map collision boxes)
  const hotspots = useMemo(
    () =>
      [
        {
          id: "biomes" as const,
          rect: { x: 40, y: 38, w: 120, h: 64 },
          label: "Biomes Lodge",
          hint: "open biomes",
        },
        {
          id: "search" as const,
          rect: { x: 190, y: 38, w: 120, h: 64 },
          label: "Search Hut",
          hint: "search titles",
        },
        {
          id: "board" as const,
          rect: { x: 340, y: 38, w: 140, h: 64 },
          label: "Town Board",
          hint: "browse titles",
        },
        {
          id: "chest" as const,
          rect: { x: 520, y: 38, w: 150, h: 64 },
          label: "Rec Chest",
          hint: "see recommendations",
        },
      ] satisfies Array<{ id: HotspotId; rect: Rect; label: string; hint: string }>,
    []
  );

  // Keyboard listeners (WASD + arrows + Enter/Space)
  useEffect(() => {
    function down(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      setPressed((p) => ({ ...p, [key]: true }));

      // Activate hotspot on Enter/Space
      if ((key === "enter" || key === " ") && activeHotspot) {
        e.preventDefault();
        onActivate(activeHotspot);
      }
    }

    function up(e: KeyboardEvent) {
      const key = e.key.toLowerCase();
      setPressed((p) => ({ ...p, [key]: false }));
    }

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [activeHotspot, onActivate]);

  // Game loop (movement @ ~60fps)
  useEffect(() => {
    let raf = 0;

    function tick() {
      const speed = pressed["shift"] ? 3.3 : 2.2;

      const dx =
        (pressed["arrowright"] || pressed["d"] ? 1 : 0) -
        (pressed["arrowleft"] || pressed["a"] ? 1 : 0);
      const dy =
        (pressed["arrowdown"] || pressed["s"] ? 1 : 0) -
        (pressed["arrowup"] || pressed["w"] ? 1 : 0);

      if (dx !== 0 || dy !== 0) {
        setPos((prev) => {
          const next = { x: prev.x + dx * speed, y: prev.y + dy * speed };

          const bounds = containerRef.current?.getBoundingClientRect();
          const maxX = bounds ? Math.max(0, bounds.width - 60) : 700;
          const maxY = bounds ? Math.max(0, bounds.height - 60) : 170;

          return {
            x: clamp(next.x, 16, maxX),
            y: clamp(next.y, 20, maxY),
          };
        });
      }

      raf = requestAnimationFrame(tick);
    }

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pressed]);

  // Detect which hotspot we’re colliding with
  useEffect(() => {
    const hit = hotspots.find((h) => intersects(avatarBox, h.rect));
    setActiveHotspot(hit ? hit.id : null);
  }, [avatarBox, hotspots]);

  return (
    <div className="town-wrap">
      <div className="town-header">
        <div className="town-title">Town Square</div>
        <div className="town-sub">
          Move with <b>WASD</b> / <b>arrow keys</b>. Walk into a building and press <b>Enter</b>.
        </div>
      </div>

      <div ref={containerRef} className="town-square sparkle">
        {/* Buildings */}
        {hotspots.map((h) => {
          const isActive = h.id === activeHotspot;

          return (
            <button
              key={h.id}
              type="button"
              className={`town-building town-building--${h.id} ${isActive ? "active" : ""}`}
              style={{
                left: h.rect.x,
                top: h.rect.y,
                width: h.rect.w,
                height: h.rect.h,
              }}
              onClick={() => onActivate(h.id)}
              title={`${h.label} (${h.hint})`}
            >
              <div className="town-building-roof" />
              <div className="town-building-body">
                <div className="town-building-name">{h.label}</div>
                <div className="town-building-hint">{h.hint}</div>
                <div className="town-building-door" />
              </div>
            </button>
          );
        })}

        {/* Avatar */}
        <div className="town-avatar" style={{ left: pos.x, top: pos.y }} aria-label="player">
          <AvatarPixel profile={profile} size={4} />
          <div className="town-nameplate">{profile.name}</div>
        </div>

        {/* HUD */}
        <div className="town-hud">
          {activeHotspot ? (
            <div>
              Press <b>Enter</b> to open <b>{hotspots.find((h) => h.id === activeHotspot)?.label}</b>
            </div>
          ) : (
            <div>Walk into a building to interact ✨</div>
          )}
        </div>
      </div>
    </div>
  );
}
