"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface KineticMobileGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface Tier {
  y: number;
  width: number;
  z: number;
  phase: number;
  start: number;
  count: number;
}

const TIERS: Tier[] = [
  { y: -155, width: 380, z: -50, phase: 0.3, start: 0, count: 4 },
  { y: 0, width: 490, z: 30, phase: 1.4, start: 4, count: 5 },
  { y: 155, width: 440, z: -20, phase: 2.5, start: 9, count: 5 },
];

export function KineticMobileGallery({ images, onSelect }: KineticMobileGalleryProps) {
  const count = images.length;
  const [t, setT] = useState(0.9);
  const [isAuto, setIsAuto] = useState(true);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = (width: number) => {
      setScale(Math.min(1, Math.max(0.48, (width - 24) / 520)));
    };

    update(el.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) update(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isAuto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setT((prev) => prev + dt);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({
      x: Math.max(-1, Math.min(1, x)),
      y: Math.max(-1, Math.min(1, y)),
    });
  };

  const handlePointerLeave = () => setPointer({ x: 0, y: 0 });

  const rx = 4 + Math.cos(t * 0.36) * 2 - pointer.y * 5;
  const ry = Math.sin(t * 0.42) * 9 + pointer.x * 8;
  const rz = Math.sin(t * 0.3) * 1.1;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Hanging kinetic mobile · Move cursor to tilt
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Sway"}</span>
        </button>
      </div>

      <div
        ref={stageRef}
        role="group"
        aria-label="3D kinetic mobile product sculpture"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative flex h-[640px] w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none sm:h-[680px]"
        style={{ perspective: "1400px" }}
      >
        <div
          className="absolute top-1/2 left-1/2 h-0 w-0"
          style={{
            transformStyle: "preserve-3d",
            transform: `scale(${scale.toFixed(3)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`,
          }}
        >
          {TIERS.map((tier, tierIndex) => {
            const end = tierIndex === TIERS.length - 1 ? undefined : tier.start + tier.count;
            const tierImages = images.slice(tier.start, end);
            if (tierImages.length === 0) return null;

            const armTilt = Math.sin(t * 0.75 + tier.phase) * 2.4;

            return (
              <div
                key={tierIndex}
                className="absolute top-0"
                style={{
                  left: -tier.width / 2,
                  width: tier.width,
                  height: 0,
                  transformStyle: "preserve-3d",
                  transform: `translateY(${tier.y}px) translateZ(${tier.z}px) rotateZ(${armTilt.toFixed(2)}deg)`,
                }}
              >
                <div className="absolute inset-x-0 top-0 h-[3px] -translate-y-1/2 rounded-full bg-neutral-300 dark:bg-neutral-600" />
                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-400"
                />
                <span
                  aria-hidden="true"
                  className="absolute top-0 right-0 h-2 w-2 translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-400"
                />

                {tierImages.map((image, j) => {
                  const globalIndex = tier.start + j;
                  const swing = Math.sin(t * 1.15 + globalIndex * 0.85) * 5.2;
                  const threadLength = 26 + (globalIndex % 3) * 10;

                  return (
                    <div
                      key={image.id}
                      className="absolute top-0"
                      style={{
                        left: `${((j + 0.5) / tierImages.length) * 100}%`,
                        transform: `translateX(-50%) rotate(${swing.toFixed(2)}deg)`,
                        transformOrigin: "top center",
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="mx-auto block h-1.5 w-1.5 rounded-full bg-neutral-400"
                      />
                      <span
                        aria-hidden="true"
                        className="mx-auto block w-px bg-neutral-300 dark:bg-neutral-600"
                        style={{ height: `${threadLength}px` }}
                      />
                      <button
                        type="button"
                        onClick={() => onSelect(globalIndex)}
                        aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                        className="group relative block h-[110px] w-[86px] overflow-hidden rounded-xl bg-white p-1.5 shadow-[0_14px_34px_rgba(15,23,42,0.16)] ring-1 ring-neutral-200/85 transition-shadow hover:shadow-[0_22px_46px_rgba(15,23,42,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                      >
                        <div className="relative h-full w-full overflow-hidden rounded-lg bg-neutral-50">
                          <Image
                            src={image.src}
                            alt={image.alt}
                            width={image.width}
                            height={image.height}
                            unoptimized
                            draggable={false}
                            className="h-full w-full select-none object-cover"
                          />
                          <span className="pointer-events-none absolute bottom-1 left-1 rounded-full bg-white/90 px-1.5 py-0.5 text-[9px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                            {image.label}
                          </span>
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
