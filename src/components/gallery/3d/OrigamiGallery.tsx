"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface OrigamiGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function OrigamiGallery({ images, onSelect }: OrigamiGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(2);
  const [isAuto, setIsAuto] = useState(true);
  const [hoverPaused, setHoverPaused] = useState(false);

  const midpoint = Math.ceil(images.length / 2);
  const topRow = images.slice(0, midpoint);
  const bottomRow = images.slice(midpoint);

  useEffect(() => {
    if (!isAuto || hoverPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % images.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isAuto, hoverPaused, images.length]);

  const renderScreen = (items: GalleryImage[], offset: number) => (
    <div
      className="flex w-full items-stretch justify-center gap-0 overflow-hidden rounded-3xl border border-neutral-200/80 bg-neutral-50/40 px-2 py-8 sm:px-6 sm:py-10"
      style={{ perspective: "1300px" }}
    >
      {items.map((image, localIdx) => {
        const globalIdx = offset + localIdx;
        const isActive = globalIdx === activeIndex;
        const isEven = localIdx % 2 === 0;
        const foldAngle = isActive ? 0 : isEven ? 28 : -28;

        return (
          <button
            key={image.id}
            type="button"
            onMouseEnter={() => setActiveIndex(globalIdx)}
            onFocus={() => setActiveIndex(globalIdx)}
            onClick={() => {
              if (!isActive) setActiveIndex(globalIdx);
              else onSelect(globalIdx);
            }}
            style={{
              flexGrow: isActive ? 2.6 : 1,
              transform: `rotateY(${foldAngle}deg) translateZ(${isActive ? 28 : -10}px)`,
              transformStyle: "preserve-3d",
              zIndex: isActive ? 20 : 10 - Math.abs(localIdx - 3),
            }}
            aria-label={`${image.filename} (${image.label} of ${images.length})`}
            className={`group relative h-[190px] min-w-0 flex-1 overflow-hidden rounded-xl bg-white p-1 shadow-[0_14px_30px_rgba(15,23,42,0.12)] ring-1 transition-[transform,flex-grow,box-shadow,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:h-[260px] md:h-[300px] ${
              isActive
                ? "shadow-[0_26px_60px_rgba(15,23,42,0.2)] ring-neutral-400"
                : "ring-neutral-200/90 brightness-95"
            }`}
          >
            <div className="relative h-full w-full overflow-hidden rounded-lg bg-neutral-50">
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                unoptimized
                className={`h-full w-full ${isActive ? "object-contain" : "object-cover"}`}
              />
              {isActive && (
                <span className="pointer-events-none absolute right-2 bottom-2 flex items-center gap-1 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 shadow-xs">
                  {image.label}
                  <Expand size={10} />
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className="mx-auto w-full max-w-7xl space-y-5 px-4 pb-16 sm:px-6 lg:px-8"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Hinged zig-zag 3D folding screen · Hover or tap to flatten panel
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Auto-fold"}</span>
        </button>
      </div>

      {renderScreen(topRow, 0)}
      {renderScreen(bottomRow, midpoint)}
    </div>
  );
}
