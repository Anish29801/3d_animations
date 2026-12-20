"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface MarqueeGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function MarqueeGallery({ images, onSelect }: MarqueeGalleryProps) {
  const [isPaused, setIsPaused] = useState(false);

  const midpoint = Math.ceil(images.length / 2);
  const topRow = images.slice(0, midpoint);
  const bottomRow = images.slice(midpoint);

  return (
    <div className="w-full overflow-hidden pb-16">
      <div className="mx-auto mb-6 flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Hover any ribbon to pause · Click any frame to expand
        </p>
        <button
          type="button"
          onClick={() => setIsPaused((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isPaused ? <Play size={13} /> : <Pause size={13} />}
          <span>{isPaused ? "Resume" : "Pause"}</span>
        </button>
      </div>

      <div className="space-y-4 sm:space-y-5">
        <MarqueeRow
          items={topRow}
          indexOffset={0}
          totalCount={images.length}
          direction="left"
          durationSec={38}
          isPaused={isPaused}
          onSelect={onSelect}
        />
        <MarqueeRow
          items={bottomRow}
          indexOffset={midpoint}
          totalCount={images.length}
          direction="right"
          durationSec={42}
          isPaused={isPaused}
          onSelect={onSelect}
        />
      </div>
    </div>
  );
}

interface MarqueeRowProps {
  items: GalleryImage[];
  indexOffset: number;
  totalCount: number;
  direction: "left" | "right";
  durationSec: number;
  isPaused: boolean;
  onSelect: (index: number) => void;
}

function MarqueeRow({
  items,
  indexOffset,
  totalCount,
  direction,
  durationSec,
  isPaused,
  onSelect,
}: MarqueeRowProps) {
  const repeated = [0, 1];

  return (
    <div className="marquee-mask group/row relative w-full overflow-hidden py-2">
      <div
        className={`marquee-track flex w-max ${
          direction === "left" ? "marquee-left" : "marquee-right"
        } ${isPaused ? "marquee-paused" : ""}`}
        style={{ animationDuration: `${durationSec}s` }}
      >
        {repeated.map((copyIndex) => (
          <div
            key={copyIndex}
            className="flex shrink-0 items-center gap-4 pr-4 sm:gap-5 sm:pr-5"
            aria-hidden={copyIndex === 1 ? "true" : undefined}
          >
            {items.map((image, itemIdx) => {
              const globalIndex = indexOffset + itemIdx;

              return (
                <motion.button
                  key={`${copyIndex}-${image.id}`}
                  type="button"
                  tabIndex={copyIndex === 1 ? -1 : 0}
                  onClick={() => onSelect(globalIndex)}
                  whileHover={{ scale: 1.04, y: -4 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="group/card relative h-[170px] shrink-0 overflow-hidden rounded-2xl bg-neutral-50 ring-1 ring-neutral-200/80 transition-[opacity,box-shadow] duration-300 hover:z-10 hover:shadow-[0_20px_48px_rgba(15,23,42,0.14)] group-hover/row:opacity-65 hover:!opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:h-[220px] lg:h-[255px]"
                  style={{ aspectRatio: `${image.width} / ${image.height}` }}
                  aria-label={`Open ${image.filename} (${image.label} of ${totalCount})`}
                >
                  <Image
                    src={image.src}
                    alt={copyIndex === 0 ? image.alt : ""}
                    width={image.width}
                    height={image.height}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                  <span className="pointer-events-none absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-neutral-900 tabular-nums opacity-0 shadow-xs transition-opacity duration-200 group-hover/card:opacity-100">
                    {image.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
