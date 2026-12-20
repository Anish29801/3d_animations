"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface RisingBubblesGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface RisingItem {
  xPct: number;
  y: number;
  size: number;
  speed: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  depth: number;
}

const SPEED_MULT = {
  calm: 0.65,
  normal: 1,
  breeze: 1.55,
} as const;

const BUBBLE_TINTS = [
  "rgba(56,189,248,0.12)",
  "rgba(192,132,252,0.12)",
  "rgba(244,114,182,0.11)",
  "rgba(45,212,191,0.11)",
  "rgba(129,140,248,0.12)",
];

export function RisingBubblesGallery({
  images,
  onSelect,
}: RisingBubblesGalleryProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const elRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const itemsRef = useRef<RisingItem[]>([]);
  const hoveredRef = useRef<number | null>(null);
  const windRef = useRef(0);
  const pausedRef = useRef(false);
  const speedModeRef = useRef<keyof typeof SPEED_MULT>("normal");

  const [isPaused, setIsPaused] = useState(false);
  const [speedMode, setSpeedMode] = useState<keyof typeof SPEED_MULT>("normal");

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    speedModeRef.current = speedMode;
  }, [speedMode]);

  useEffect(() => {
    const isMobile = window.innerWidth < 640;
    const stageH = isMobile ? 560 : 660;

    itemsRef.current = images.map((_, i) => {
      const lane = (i % 7) / 6;
      const depth = 0.72 + (i % 4) * 0.14;
      const size = Math.round((isMobile ? 112 : 168) * depth);
      return {
        xPct: 9 + lane * 82 + ((i % 3) - 1) * 4,
        y: (i / images.length) * (stageH + 260) - 60,
        size,
        speed: (38 + (i % 5) * 14) * depth,
        swayAmp: 12 + (i % 4) * 8,
        swayFreq: 0.7 + (i % 3) * 0.35,
        phase: i * 1.17,
        depth,
      };
    });
  }, [images]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frameId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.04);
      last = now;
      const t = now / 1000;
      const stage = stageRef.current;

      if (stage) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;
        const mult = SPEED_MULT[speedModeRef.current];

        for (let i = 0; i < itemsRef.current.length; i++) {
          const item = itemsRef.current[i];
          const el = elRefs.current[i];
          if (!el) continue;

          const isHovered = hoveredRef.current === i;
          if (!pausedRef.current && !isHovered) {
            item.y -= item.speed * dt * mult;
            if (item.y + item.size < -20) {
              item.y = h + item.size * 0.4;
              item.xPct = 10 + Math.random() * 80;
            }
          }

          const baseX = (item.xPct / 100) * w;
          const swayX = Math.sin(t * item.swayFreq + item.phase) * item.swayAmp;
          const breezeX = windRef.current * 44 * item.depth;
          const x = Math.min(Math.max(baseX + swayX + breezeX, item.size / 2 + 6), w - item.size / 2 - 6);
          const scale = isHovered ? 1.24 : 0.86 + item.depth * 0.22;

          el.style.width = `${item.size}px`;
          el.style.height = `${item.size}px`;
          el.style.transform = `translate3d(${(x - item.size / 2).toFixed(1)}px, ${item.y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          el.style.zIndex = isHovered ? "30" : String(Math.round(item.depth * 10));
          el.style.opacity = isHovered ? "1" : String(Math.min(1, 0.62 + item.depth * 0.38).toFixed(2));
        }
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          3D bubbles rising from the bottom · Hover to hold, move cursor for breeze
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-1">
            {(["calm", "normal", "breeze"] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setSpeedMode(mode)}
                className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition ${
                  speedMode === mode
                    ? "bg-white text-neutral-950 shadow-xs ring-1 ring-neutral-200"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400"
          >
            {isPaused ? <Play size={13} /> : <Pause size={13} />}
            <span>{isPaused ? "Rise" : "Pause"}</span>
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        onPointerMove={(e) => {
          if (!stageRef.current) return;
          const r = stageRef.current.getBoundingClientRect();
          windRef.current = ((e.clientX - r.left) / r.width - 0.5) * 2;
        }}
        onPointerLeave={() => {
          windRef.current = 0;
        }}
        className="relative h-[560px] w-full overflow-hidden rounded-3xl border border-neutral-200/80 bg-[linear-gradient(to_top,#f2f7ff_0%,#ffffff_52%,#fcfdff_100%)] sm:h-[660px] dark:bg-[linear-gradient(to_top,#0c1420_0%,#0b0b0e_52%,#0a0a0b_100%)]"
      >
        {/* Subtle bottom mist glow where bubbles rise from */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-sky-100/45 to-transparent dark:from-sky-400/10"
        />

        {images.map((image, index) => (
          <button
            key={image.id}
            ref={(el) => {
              elRefs.current[index] = el;
            }}
            type="button"
            onMouseEnter={() => {
              hoveredRef.current = index;
            }}
            onMouseLeave={() => {
              if (hoveredRef.current === index) hoveredRef.current = null;
            }}
            onClick={() => onSelect(index)}
            aria-label={`Open ${image.filename}`}
            style={{
              background: `radial-gradient(circle at 30% 24%, rgba(255,255,255,0.98) 0%, ${BUBBLE_TINTS[index % BUBBLE_TINTS.length]} 60%, rgba(255,255,255,0.78) 100%)`,
              boxShadow:
                "inset -10px -12px 24px rgba(15,23,42,0.08), inset 10px 10px 22px rgba(255,255,255,0.95), 0 16px 34px rgba(15,23,42,0.12)",
            }}
            className="absolute top-0 left-0 flex items-center justify-center overflow-hidden rounded-full border border-[#ffffff]/95 p-2.5 backdrop-blur-xs transition-shadow hover:shadow-[0_22px_50px_rgba(15,23,42,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              unoptimized
              draggable={false}
              className="pointer-events-none h-[82%] w-[82%] select-none object-contain drop-shadow-sm"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[10%] left-[16%] h-[22%] w-[34%] -rotate-24 rounded-full bg-gradient-to-b from-[#ffffff]/95 to-[#ffffff]/0 blur-[1px]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[18%] bottom-[12%] h-[9%] w-[18%] rotate-24 rounded-full bg-[#ffffff]/75 blur-[2px]"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
