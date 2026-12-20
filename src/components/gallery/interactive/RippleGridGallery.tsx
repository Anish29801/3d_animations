"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface RippleGridGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface Ripple {
  x: number;
  y: number;
  start: number;
  strength: number;
  centers: { x: number; y: number }[];
}

const DURATION = 1.0;
const MAX_RADIUS = 640;
const BAND = 96;
const AUTO_EVERY = 1.9;
const IDLE_FOR_AUTO = 0.9;
const MIN_SPAWN_DIST = 44;
const MIN_SPAWN_INTERVAL = 0.14;

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function RippleGridGallery({ images, onSelect }: RippleGridGalleryProps) {
  const count = images.length;
  const [isAuto, setIsAuto] = useState(true);

  const gridRef = useRef<HTMLDivElement | null>(null);
  const tileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const ringRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const lastAutoRef = useRef(0);
  const lastPointerRef = useRef(-10);
  const lastSpawnPosRef = useRef({ x: -999, y: -999, t: -10 });
  const spawnCountRef = useRef(0);

  const spawnRipple = useCallback(
    (clientX: number, clientY: number, strength: number) => {
      const grid = gridRef.current;
      if (!grid) return;
      const rect = grid.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const originX = clientX - rect.left;
      const originY = clientY - rect.top;

      const centers = tileRefs.current.map((el) => {
        if (!el) return { x: 0, y: 0 };
        const r = el.getBoundingClientRect();
        return {
          x: r.left - rect.left + r.width / 2,
          y: r.top - rect.top + r.height / 2,
        };
      });

      ripplesRef.current.push({
        x: originX,
        y: originY,
        start: performance.now() / 1000,
        strength,
        centers,
      });
      spawnCountRef.current += 1;
    },
    []
  );

  useEffect(() => {
    if (prefersReducedMotion()) return;

    lastAutoRef.current = performance.now() / 1000 - (AUTO_EVERY - 0.7);

    const applyFrame = (now: number) => {
      const active = ripplesRef.current;
      for (let index = 0; index < count; index += 1) {
        const el = tileRefs.current[index];
        if (!el) continue;

        let sum = 0;
        for (const ripple of active) {
          const age = now - ripple.start;
          if (age < 0 || age >= DURATION) continue;
          const progress = age / DURATION;
          const radius = progress * MAX_RADIUS;
          const center = ripple.centers[index];
          if (!center) continue;
          const delta =
            Math.hypot(center.x - ripple.x, center.y - ripple.y) - radius;
          const band = BAND + progress * 40;
          sum +=
            Math.exp(-(delta * delta) / (2 * band * band)) *
            (1 - progress) *
            ripple.strength;
        }

        const inf = Math.min(1.5, Math.max(0, sum));
        const scale = 1 + 0.085 * inf;
        const lift = -9 * inf;

        el.style.transform = `translate3d(0, ${lift.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.zIndex = inf > 0.04 ? "10" : "1";

        const ring = ringRefs.current[index];
        if (ring) {
          ring.style.opacity = Math.min(0.6, inf * 0.75).toFixed(3);
        }
      }
    };

    let id = 0;
    const tick = (nowMs: number) => {
      const now = nowMs / 1000;

      ripplesRef.current = ripplesRef.current.filter(
        (r) => now - r.start < DURATION
      );

      if (
        isAuto &&
        now - lastAutoRef.current >= AUTO_EVERY &&
        now - lastPointerRef.current >= IDLE_FOR_AUTO
      ) {
        const grid = gridRef.current;
        if (grid) {
          const rect = grid.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            const k = spawnCountRef.current;
            const u = (k * 0.61803398875) % 1;
            const v = (k * 0.7548776662) % 1;
            const gx = (0.16 + u * 0.68) * rect.width;
            const gy = (0.18 + v * 0.64) * rect.height;
            spawnRipple(rect.left + gx, rect.top + gy, 0.95);
            lastAutoRef.current = now;
          }
        }
      }

      applyFrame(now);
      id = requestAnimationFrame(tick);
    };

    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [count, isAuto, spawnRipple]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const now = performance.now() / 1000;
    lastPointerRef.current = now;

    const prev = lastSpawnPosRef.current;
    const moved = Math.hypot(e.clientX - prev.x, e.clientY - prev.y);

    if (moved > MIN_SPAWN_DIST || now - prev.t > MIN_SPAWN_INTERVAL) {
      spawnRipple(e.clientX, e.clientY, 0.85);
      lastSpawnPosRef.current = { x: e.clientX, y: e.clientY, t: now };
    }
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion()) return;
    const now = performance.now() / 1000;
    lastPointerRef.current = now;
    spawnRipple(e.clientX, e.clientY, 1.35);
    lastSpawnPosRef.current = { x: e.clientX, y: e.clientY, t: now };
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Cursor ripple grid · Glide across the tiles to send ripples
        </p>

        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          aria-label={isAuto ? "Pause auto ripples" : "Resume auto ripples"}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Resume"}</span>
        </button>
      </div>

      <div
        ref={gridRef}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerDown}
        className="relative grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5"
      >
        {images.map((image, index) => (
          <button
            key={image.id}
            ref={(el) => {
              tileRefs.current[index] = el;
            }}
            type="button"
            onClick={() => onSelect(index)}
            aria-label={`Open ${image.filename} (${image.label} of ${count})`}
            style={{
              transform: "translate3d(0, 0, 0) scale(1)",
              zIndex: 1,
            }}
            className="group relative block aspect-[4/5] w-full overflow-hidden rounded-2xl bg-neutral-50 text-left shadow-[0_10px_26px_rgba(15,23,42,0.08)] ring-1 ring-neutral-200/80 will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              unoptimized
              draggable={false}
              className="h-full w-full select-none object-cover"
            />

            <span
              ref={(el) => {
                ringRefs.current[index] = el;
              }}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-white/75"
            />

            <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
              {image.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
