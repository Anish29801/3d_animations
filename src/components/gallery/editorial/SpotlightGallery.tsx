"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface SpotlightGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

const SLIDE_MS = 4200;

export function SpotlightGallery({ images, onSelect }: SpotlightGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAuto, setIsAuto] = useState(true);

  const count = images.length;
  const active = images[activeIndex];

  useEffect(() => {
    if (!isAuto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [isAuto, count]);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="relative overflow-hidden rounded-3xl border border-neutral-200/80 bg-neutral-50 shadow-[0_24px_65px_rgba(15,23,42,0.08)]">
        <button
          type="button"
          onClick={() => onSelect(activeIndex)}
          className="group relative flex h-[380px] w-full items-center justify-center overflow-hidden bg-white p-4 sm:h-[490px] sm:p-8"
          aria-label={`Open full view of ${active.filename}`}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-full w-full items-center justify-center"
            >
              <motion.div
                initial={{ scale: 1 }}
                animate={{ scale: isAuto ? 1.05 : 1 }}
                transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
                className="flex h-full w-full items-center justify-center"
              >
                <Image
                  src={active.src}
                  alt={active.alt}
                  width={active.width}
                  height={active.height}
                  unoptimized
                  priority
                  className="max-h-full w-auto max-w-full rounded-2xl object-contain shadow-[0_20px_50px_rgba(15,23,42,0.12)]"
                />
              </motion.div>
            </motion.div>
          </AnimatePresence>

          <span className="pointer-events-none absolute top-4 right-4 flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[11px] font-medium text-neutral-800 opacity-0 shadow-xs backdrop-blur transition-opacity group-hover:opacity-100">
            <Expand size={12} />
            Full view
          </span>
        </button>

        {/* Animated progress hairline */}
        <div className="h-[2px] w-full bg-neutral-100">
          {isAuto && (
            <motion.div
              key={activeIndex}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: SLIDE_MS / 1000, ease: "linear" }}
              style={{ transformOrigin: "left center" }}
              className="h-full w-full bg-neutral-900"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3 text-xs font-medium">
            <span className="tabular-nums text-neutral-950">
              {active.label} / {String(count).padStart(2, "0")}
            </span>
            <span className="h-3 w-px bg-neutral-200" aria-hidden="true" />
            <span className="text-neutral-600">{active.filename}</span>
            <span className="hidden text-neutral-400 tabular-nums sm:inline">
              {active.width} × {active.height}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
              aria-label="Previous image"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition hover:border-neutral-400"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
              aria-label="Next image"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-700 transition hover:border-neutral-400"
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              onClick={() => setIsAuto((prev) => !prev)}
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 px-3 text-xs font-medium text-neutral-700 transition hover:border-neutral-400"
            >
              {isAuto ? <Pause size={12} /> : <Play size={12} />}
              <span>{isAuto ? "Pause" : "Play"}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="no-scrollbar mt-5 flex max-w-full items-center gap-2.5 overflow-x-auto pb-2">
        {images.map((image, idx) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Select ${image.filename}`}
            aria-current={idx === activeIndex ? "true" : undefined}
            className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-xl transition-all sm:h-18 sm:w-18 ${
              idx === activeIndex
                ? "scale-105 shadow-md ring-2 ring-neutral-900"
                : "opacity-55 ring-1 ring-neutral-200 hover:opacity-100"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              unoptimized
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
