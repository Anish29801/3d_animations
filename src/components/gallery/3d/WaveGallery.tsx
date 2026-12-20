"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface WaveGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function WaveGallery({ images, onSelect }: WaveGalleryProps) {
  const [phase, setPhase] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!isAuto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setPhase((prev) => prev + dt * 1.9);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Tilted 3D sine-wave ripple · Hover any tile to flatten & lift
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause wave" : "Resume wave"}</span>
        </button>
      </div>

      <div
        className="relative flex w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-[radial-gradient(circle_at_center,#f8f8f9_0%,#ffffff_76%)] px-4 py-12 sm:px-8 sm:py-16 dark:bg-[radial-gradient(circle_at_center,#15151a_0%,#0a0a0b_76%)]"
        style={{ perspective: "1300px" }}
      >
        <div
          className="grid w-full max-w-4xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-5 lg:grid-cols-7"
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(24deg) rotateZ(-4deg)",
          }}
        >
          {images.map((image, index) => {
            const col = index % 7;
            const row = Math.floor(index / 7);
            const isHovered = hoveredIdx === index;
            const zWave = isHovered
              ? 68
              : Math.sin(phase + col * 0.72 + row * 1.15) * 30;
            const tiltX = isHovered ? -24 : Math.cos(phase + col * 0.72) * 8;
            const shadowBlur = Math.max(12, Math.round(24 + zWave * 0.45));

            return (
              <button
                key={image.id}
                type="button"
                onMouseEnter={() => setHoveredIdx(index)}
                onMouseLeave={() => setHoveredIdx(null)}
                onClick={() => onSelect(index)}
                style={{
                  transform: `translateZ(${zWave.toFixed(1)}px) rotateX(${tiltX.toFixed(1)}deg) scale(${isHovered ? 1.18 : 1})`,
                  boxShadow: `0 ${Math.max(8, Math.round(16 + zWave * 0.25))}px ${shadowBlur}px rgba(15,23,42,${isHovered ? 0.24 : 0.12})`,
                  zIndex: isHovered ? 30 : 1,
                }}
                aria-label={`Open ${image.filename} (${image.label} of ${images.length})`}
                className="group relative aspect-[3/4] w-full overflow-hidden rounded-2xl bg-white p-1 ring-1 ring-neutral-200/85 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
              >
                <div className="relative h-full w-full overflow-hidden rounded-xl bg-neutral-50">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                  <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                    {image.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
