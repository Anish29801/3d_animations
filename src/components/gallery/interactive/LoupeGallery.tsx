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

interface LoupeGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface Point {
  x: number;
  y: number;
}

interface TileRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MAGNIFY = 2.1;
const FOLLOW_RATE = 12;
const IDLE_FOR_AUTO = 1.2;
const RESUME_DELAY = 0.45;
const LOUPE_DESKTOP = 168;
const LOUPE_MOBILE = 124;

// The p-1 inset gives focus outlines and shadows room inside the clipped stage.
const GRID_CLASS =
  "grid grid-cols-2 gap-3 p-1 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5";

const TILE_CLASS =
  "relative block aspect-[4/5] w-full overflow-hidden rounded-2xl bg-neutral-50 ring-1 ring-neutral-900/5 shadow-[0_8px_22px_rgba(15,23,42,0.07)]";

const INTERACTIVE_TILE_CLASS = `${TILE_CLASS} cursor-zoom-in text-left transition-shadow duration-200 hover:shadow-[0_12px_28px_rgba(15,23,42,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900`;

const PAUSE_PILL_CLASS =
  "motion-reduce:hidden inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900";

function TileVisual({ image, alt }: { image: GalleryImage; alt: string }) {
  return (
    <>
      <Image
        src={image.src}
        alt={alt}
        width={image.width}
        height={image.height}
        unoptimized
        draggable={false}
        className="h-full w-full select-none object-cover"
      />
      <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
        {image.label}
      </span>
    </>
  );
}

export function LoupeGallery({ images, onSelect }: LoupeGalleryProps) {
  const count = images.length;
  const total = String(count).padStart(2, "0");

  const [isAuto, setIsAuto] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [loupeSize, setLoupeSize] = useState(LOUPE_DESKTOP);
  const [visible, setVisible] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const loupeRef = useRef<HTMLDivElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);
  const tileRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const tileRectsRef = useRef<Array<TileRect | null>>([]);
  const stageSizeRef = useRef({ width: 0, height: 0 });
  const radiusRef = useRef(LOUPE_DESKTOP / 2);
  const targetRef = useRef<Point>({ x: 0, y: 0 });
  const posRef = useRef<Point>({ x: 0, y: 0 });
  const initializedRef = useRef(false);
  const pointerInsideRef = useRef(false);
  const lastPointerRef = useRef(-Infinity);
  const leaveAtRef = useRef(-Infinity);
  const autoTimeRef = useRef(0);
  const loopActiveRef = useRef(false);
  const visibleRef = useRef(false);
  const labelIndexRef = useRef(-1);

  const setLoupeVisible = useCallback((next: boolean) => {
    if (visibleRef.current === next) return;
    visibleRef.current = next;
    setVisible(next);
  }, []);

  // Writes the loupe transform, the aligned magnified layer, and the label pill.
  // Loupe center at stage-local (x, y); layer point (p) maps to tx + p * S, so
  // tx = R - x * S and ty = R - y * S pins (x, y) to the loupe center (R, R).
  const paintLoupe = useCallback(() => {
    const loupe = loupeRef.current;
    if (!loupe) return;

    const radius = radiusRef.current;
    const { x, y } = posRef.current;

    loupe.style.transform = `translate3d(${(x - radius).toFixed(2)}px, ${(y - radius).toFixed(2)}px, 0)`;

    const layer = layerRef.current;
    if (layer) {
      layer.style.transform = `translate3d(${(radius - x * MAGNIFY).toFixed(2)}px, ${(radius - y * MAGNIFY).toFixed(2)}px, 0) scale(${MAGNIFY})`;
    }

    const rects = tileRectsRef.current;
    let bestIndex = -1;
    let bestDistance = Infinity;
    for (let index = 0; index < rects.length; index += 1) {
      const rect = rects[index];
      if (!rect) continue;
      const dx =
        x < rect.x
          ? rect.x - x
          : x > rect.x + rect.width
            ? x - (rect.x + rect.width)
            : 0;
      const dy =
        y < rect.y
          ? rect.y - y
          : y > rect.y + rect.height
            ? y - (rect.y + rect.height)
            : 0;
      const distance = dx * dx + dy * dy;
      if (distance < bestDistance) {
        bestDistance = distance;
        bestIndex = index;
      }
    }

    if (bestIndex !== labelIndexRef.current) {
      labelIndexRef.current = bestIndex;
      const image = bestIndex >= 0 ? images[bestIndex] : undefined;
      const label = labelRef.current;
      if (image && label) {
        label.textContent = `${String(bestIndex + 1).padStart(2, "0")} / ${total} — ${image.filename}`;
      }
    }
  }, [images, total]);

  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const stageRect = stage.getBoundingClientRect();
    stageSizeRef.current = { width: stageRect.width, height: stageRect.height };

    // The magnified layer must match the stage's pixel width so the duplicate
    // grid resolves to the exact same column widths and gaps.
    const layer = layerRef.current;
    if (layer) {
      layer.style.width = `${stageRect.width}px`;
      layer.style.height = `${stageRect.height}px`;
    }

    const loupe = loupeRef.current;
    if (loupe && loupe.offsetWidth > 0) {
      radiusRef.current = loupe.offsetWidth / 2;
    }

    const rects: Array<TileRect | null> = [];
    for (let index = 0; index < images.length; index += 1) {
      const tile = tileRefs.current[index];
      if (!tile) {
        rects.push(null);
        continue;
      }
      const tileRect = tile.getBoundingClientRect();
      rects.push({
        x: tileRect.left - stageRect.left,
        y: tileRect.top - stageRect.top,
        width: tileRect.width,
        height: tileRect.height,
      });
    }
    tileRectsRef.current = rects;
  }, [images.length]);

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      const stage = stageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width);
      const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height);

      targetRef.current = { x, y };
      pointerInsideRef.current = true;
      lastPointerRef.current = performance.now() / 1000;

      setLoupeVisible(true);

      if (!loopActiveRef.current) {
        // No rAF running (paused or reduced motion): track the pointer 1:1.
        posRef.current = { x, y };
        initializedRef.current = true;
        paintLoupe();
      }
    },
    [paintLoupe, setLoupeVisible]
  );

  const handlePointerLeave = useCallback(() => {
    pointerInsideRef.current = false;
    leaveAtRef.current = performance.now() / 1000;
    if (!loopActiveRef.current) {
      setLoupeVisible(false);
    }
  }, [setLoupeVisible]);

  // Sync the reduced-motion preference.
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Responsive loupe diameter: 168px on >= sm, 124px on phones.
  useEffect(() => {
    const query = window.matchMedia("(min-width: 640px)");
    const sync = () => setLoupeSize(query.matches ? LOUPE_DESKTOP : LOUPE_MOBILE);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    radiusRef.current = loupeSize / 2;
  }, [loupeSize]);

  // Measure the stage, tiles, and layer; re-measure on any stage resize.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    measure();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(stage);
    return () => observer.disconnect();
  }, [measure]);

  // When ambient motion is off, hide the loupe unless the pointer is on stage.
  useEffect(() => {
    if (isAuto && !reducedMotion) return;
    if (!pointerInsideRef.current) setLoupeVisible(false);
  }, [isAuto, reducedMotion, setLoupeVisible]);

  // Smooth follow + idle Lissajous auto-scan. Skipped while paused or when the
  // user prefers reduced motion (the loupe then tracks the pointer directly).
  useEffect(() => {
    if (!isAuto || reducedMotion) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    loopActiveRef.current = true;
    let lastMs = performance.now();
    let frame = 0;

    const tick = (nowMs: number) => {
      const now = nowMs / 1000;
      const dt = Math.min(Math.max((nowMs - lastMs) / 1000, 0), 0.05);
      lastMs = nowMs;

      const { width, height } = stageSizeRef.current;
      if (width > 0 && height > 0) {
        const radius = radiusRef.current;
        const pointerInside = pointerInsideRef.current;

        // Auto-scan when the pointer rests over the board, or after the short
        // post-leave delay; never while the pointer is actively steering.
        const useAuto = pointerInside
          ? now - lastPointerRef.current >= IDLE_FOR_AUTO
          : now - leaveAtRef.current >= RESUME_DELAY;

        if (useAuto) {
          autoTimeRef.current += dt;
          const t = autoTimeRef.current;
          const ampX = Math.max(
            0,
            Math.min(width * 0.36, width / 2 - radius * 0.8)
          );
          const ampY = Math.max(
            0,
            Math.min(height * 0.32, height / 2 - radius * 0.8)
          );
          targetRef.current = {
            x: width / 2 + Math.sin(t * 0.5) * ampX,
            y: height / 2 + Math.sin(t * 0.74 + 1.15) * ampY,
          };
        }

        const target = targetRef.current;
        if (!initializedRef.current) {
          posRef.current = { x: target.x, y: target.y };
          initializedRef.current = true;
        } else {
          const alpha = 1 - Math.exp(-dt * FOLLOW_RATE);
          const current = posRef.current;
          posRef.current = {
            x: current.x + (target.x - current.x) * alpha,
            y: current.y + (target.y - current.y) * alpha,
          };
        }

        paintLoupe();
        setLoupeVisible(pointerInside || useAuto);
      }

      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      loopActiveRef.current = false;
    };
  }, [isAuto, reducedMotion, paintLoupe, setLoupeVisible]);

  if (count === 0) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <p className="mb-5 text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Magnifier Loupe
        </p>
        <p className="rounded-2xl border border-dashed border-neutral-200 px-4 py-10 text-center text-sm text-neutral-400">
          No images to inspect right now.
        </p>
      </div>
    );
  }

  const firstImage = images[0];
  const initialLabel = `01 / ${total} — ${firstImage.filename}`;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
            Magnifier Loupe · 2.1× optical zoom
          </p>
          <p className="text-xs text-neutral-400">
            Hover and click to open — move the loupe across the board.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          aria-label={isAuto ? "Pause auto-scan" : "Play auto-scan"}
          className={PAUSE_PILL_CLASS}
        >
          {isAuto ? <Pause size={14} /> : <Play size={14} />}
          <span>{isAuto ? "Pause" : "Play"}</span>
        </button>
      </div>

      <div
        ref={stageRef}
        onPointerEnter={handlePointerMove}
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        className="relative w-full touch-pan-y overflow-hidden select-none"
      >
        <div className={GRID_CLASS}>
          {images.map((image, index) => (
            <button
              key={image.id}
              ref={(element) => {
                tileRefs.current[index] = element;
              }}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Open ${image.filename} (${image.label} of ${count})`}
              className={INTERACTIVE_TILE_CLASS}
            >
              <TileVisual image={image} alt={image.alt} />
            </button>
          ))}
        </div>

        {/* Optical loupe: decorative, never intercepts pointer or focus */}
        <div
          ref={loupeRef}
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 left-0 z-30 transition-opacity duration-200 ease-out will-change-transform motion-reduce:transition-none ${
            visible ? "opacity-100" : "opacity-0"
          }`}
          style={{ width: loupeSize, height: loupeSize }}
        >
          <div className="absolute inset-0 overflow-hidden rounded-full bg-neutral-100 shadow-[0_18px_50px_-12px_rgba(0,0,0,0.45)]">
            {/* Duplicate board at stage width, scaled about its top-left origin */}
            <div
              ref={layerRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 origin-top-left select-none will-change-transform"
            >
              <div className={GRID_CLASS}>
                {images.map((image) => (
                  <div key={image.id} className={TILE_CLASS}>
                    <TileVisual image={image} alt="" />
                  </div>
                ))}
              </div>
            </div>

            {/* Glass gloss + inner vignette */}
            <div className="pointer-events-none absolute inset-0 rounded-full bg-gradient-to-br from-white/35 via-white/5 to-transparent dark:from-[rgba(255,255,255,0.16)] dark:via-transparent dark:to-transparent" />
            <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_22px_rgba(15,23,42,0.2)] dark:shadow-[inset_0_0_26px_rgba(0,0,0,0.5)]" />

            {/* Lens rim */}
            <div className="pointer-events-none absolute inset-0 rounded-full border-2 border-white dark:border-neutral-200" />
          </div>

          {/* Thin outer ring for polish */}
          <div className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-neutral-900/15" />

          {/* Readout pill for the tile under the loupe */}
          <span className="pointer-events-none absolute bottom-2 left-1/2 block max-w-[90%] -translate-x-1/2 truncate rounded-full border border-neutral-200/70 bg-white/90 px-2.5 py-0.5 text-center text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs backdrop-blur-sm">
            <span ref={labelRef}>{initialLabel}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
