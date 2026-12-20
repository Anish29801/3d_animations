"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface BentoGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

// Tailored 12-column Swiss spread mapped cleanly to each image's real orientation
const BENTO_SPANS: string[] = [
  "md:col-span-4 md:row-span-2", // 1 portrait
  "md:col-span-4 md:row-span-1", // 2 portrait
  "md:col-span-4 md:row-span-1", // 3 landscape
  "md:col-span-4 md:row-span-1", // 4 square
  "md:col-span-4 md:row-span-2", // 5 tall portrait
  "md:col-span-3 md:row-span-1", // 6 square
  "md:col-span-3 md:row-span-1", // 7 square
  "md:col-span-3 md:row-span-1", // 8 square
  "md:col-span-3 md:row-span-1", // 9 square
  "md:col-span-3 md:row-span-1", // 10 square
  "md:col-span-6 md:row-span-1", // 11 landscape hero
  "md:col-span-3 md:row-span-2", // 12 tall portrait
  "md:col-span-5 md:row-span-1", // 13 square
  "md:col-span-4 md:row-span-1", // 14 portrait
];

export function BentoGallery({ images, onSelect }: BentoGalleryProps) {
  const [pulseIdx, setPulseIdx] = useState(0);
  const [isAuto, setIsAuto] = useState(true);

  useEffect(() => {
    if (!isAuto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setPulseIdx((prev) => (prev + 1) % images.length);
    }, 1800);
    return () => window.clearInterval(timer);
  }, [isAuto, images.length]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Asymmetric editorial spread · Sweeping studio highlight
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause highlight" : "Auto highlight"}</span>
        </button>
      </div>

      <div className="grid auto-rows-[210px] grid-cols-1 gap-4 sm:auto-rows-[220px] sm:grid-cols-2 md:grid-cols-12">
        {images.map((image, index) => {
          const isHighlighted = index === pulseIdx;
          const spanClass = BENTO_SPANS[index] ?? "md:col-span-3 md:row-span-1";

          return (
            <motion.button
              key={image.id}
              type="button"
              onClick={() => onSelect(index)}
              onMouseEnter={() => setPulseIdx(index)}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: Math.min(index * 0.03, 0.35) }}
              whileHover={{ y: -3 }}
              className={`group relative overflow-hidden rounded-3xl bg-neutral-50 text-left ring-1 transition-[box-shadow,ring-color] duration-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${spanClass} ${
                isHighlighted
                  ? "shadow-[0_24px_56px_rgba(15,23,42,0.16)] ring-neutral-900/40"
                  : "ring-neutral-200/80 hover:shadow-[0_18px_42px_rgba(15,23,42,0.12)]"
              }`}
              aria-label={`Open ${image.filename} (${image.label} of ${images.length})`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                unoptimized
                className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
                  isHighlighted ? "scale-[1.035]" : "group-hover:scale-[1.045]"
                }`}
              />

              <div
                className={`pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/55 via-black/15 to-transparent p-3.5 transition-opacity duration-300 ${
                  isHighlighted ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-white/92 px-2.5 py-1 text-[11px] font-semibold text-neutral-900 backdrop-blur">
                  <span className="tabular-nums">{image.label}</span>
                  <span className="font-normal text-neutral-500">{image.filename}</span>
                </span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/92 text-neutral-900">
                  <Expand size={12} />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
