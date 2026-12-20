"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface AccordionGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function AccordionGallery({ images, onSelect }: AccordionGalleryProps) {
  const [activeTop, setActiveTop] = useState(0);
  const [activeBottom, setActiveBottom] = useState(3);
  const [autoWave, setAutoWave] = useState(true);
  const [hoverPaused, setHoverPaused] = useState(false);

  const midpoint = Math.ceil(images.length / 2);
  const topRow = images.slice(0, midpoint);
  const bottomRow = images.slice(midpoint);

  useEffect(() => {
    if (!autoWave || hoverPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveTop((prev) => (prev + 1) % topRow.length);
      setActiveBottom((prev) => (prev - 1 + bottomRow.length) % bottomRow.length);
    }, 2200);

    return () => window.clearInterval(timer);
  }, [autoWave, hoverPaused, topRow.length, bottomRow.length]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Animated wave strips · Hover or tap any panel to hold & open
        </p>
        <button
          type="button"
          onClick={() => setAutoWave((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {autoWave ? <Pause size={13} /> : <Play size={13} />}
          <span>{autoWave ? "Pause wave" : "Auto-wave"}</span>
        </button>
      </div>

      <div
        className="space-y-4"
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
      >
        <AccordionRow
          items={topRow}
          activeLocalIndex={activeTop}
          indexOffset={0}
          totalCount={images.length}
          onActivate={setActiveTop}
          onSelect={onSelect}
        />
        <AccordionRow
          items={bottomRow}
          activeLocalIndex={activeBottom}
          indexOffset={midpoint}
          totalCount={images.length}
          onActivate={setActiveBottom}
          onSelect={onSelect}
        />
      </div>
    </div>
  );
}

interface AccordionRowProps {
  items: GalleryImage[];
  activeLocalIndex: number;
  indexOffset: number;
  totalCount: number;
  onActivate: (localIndex: number) => void;
  onSelect: (globalIndex: number) => void;
}

function AccordionRow({
  items,
  activeLocalIndex,
  indexOffset,
  totalCount,
  onActivate,
  onSelect,
}: AccordionRowProps) {
  return (
    <div className="flex h-[540px] w-full flex-col gap-2 sm:h-[580px] md:h-[340px] md:flex-row md:gap-2.5">
      {items.map((image, localIdx) => {
        const isActive = localIdx === activeLocalIndex;
        const globalIndex = indexOffset + localIdx;

        return (
          <button
            key={image.id}
            type="button"
            onMouseEnter={() => onActivate(localIdx)}
            onFocus={() => onActivate(localIdx)}
            onClick={() => {
              if (!isActive) {
                onActivate(localIdx);
              } else {
                onSelect(globalIndex);
              }
            }}
            style={{ flexGrow: isActive ? 4.4 : 0.78 }}
            aria-label={`${image.filename} (${image.label} of ${totalCount})`}
            aria-expanded={isActive}
            className={`group relative min-h-[38px] min-w-0 flex-1 overflow-hidden rounded-2xl bg-neutral-50 ring-1 transition-[flex-grow,box-shadow,filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 md:min-h-0 ${
              isActive
                ? "shadow-[0_20px_50px_rgba(15,23,42,0.14)] ring-neutral-300"
                : "ring-neutral-200/70 brightness-95 saturate-75 hover:brightness-100"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              unoptimized
              className={`h-full w-full transition-transform duration-700 ease-out ${
                isActive ? "bg-neutral-50 object-contain" : "object-cover"
              }`}
            />

            <div
              className={`pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/55 via-black/15 to-transparent p-3 transition-opacity duration-300 sm:p-3.5 ${
                isActive ? "opacity-100" : "opacity-0"
              }`}
            >
              <span className="inline-flex items-center gap-2 rounded-full bg-white/92 px-3 py-1 text-[11px] font-semibold text-neutral-900 backdrop-blur">
                <span className="tabular-nums">{image.label}</span>
                <span className="text-neutral-400">·</span>
                <span className="font-medium text-neutral-600">{image.filename}</span>
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-neutral-900 backdrop-blur">
                <Expand size={13} />
              </span>
            </div>

            {!isActive && (
              <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/88 px-2 py-0.5 text-[10px] font-semibold text-neutral-800 tabular-nums shadow-xs md:bottom-3 md:left-1/2 md:-translate-x-1/2">
                {image.label}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
