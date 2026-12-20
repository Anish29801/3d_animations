"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Pause, Play, Shuffle } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

type SortMode = "order" | "orientation" | "shuffled";

interface ContactSheetGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function ContactSheetGallery({ images, onSelect }: ContactSheetGalleryProps) {
  const [sortMode, setSortMode] = useState<SortMode>("order");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [scanIndex, setScanIndex] = useState(0);
  const [isAuto, setIsAuto] = useState(true);

  useEffect(() => {
    if (!isAuto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setScanIndex((prev) => (prev + 1) % images.length);
    }, 1150);
    return () => window.clearInterval(timer);
  }, [isAuto, images.length]);

  const ordered = useMemo(() => {
    const entries = images.map((image, originalIndex) => ({ image, originalIndex }));
    if (sortMode === "orientation") {
      const rank = { portrait: 0, square: 1, landscape: 2 };
      return entries.sort((a, b) => rank[a.image.orientation] - rank[b.image.orientation]);
    }
    if (sortMode === "shuffled") {
      return entries.sort((a, b) => {
        const va = Math.sin((shuffleSeed + 1) * 911 + a.image.id * 37);
        const vb = Math.sin((shuffleSeed + 1) * 911 + b.image.id * 37);
        return va - vb;
      });
    }
    return entries;
  }, [images, sortMode, shuffleSeed]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-1">
          {(
            [
              { id: "order", label: "Index" },
              { id: "orientation", label: "Orientation" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSortMode(item.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                sortMode === item.id
                  ? "bg-white text-neutral-950 shadow-xs ring-1 ring-neutral-200"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setSortMode("shuffled");
              setShuffleSeed((prev) => prev + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400"
          >
            <Shuffle size={13} />
            <span>Shuffle</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAuto((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400"
          >
            {isAuto ? <Pause size={13} /> : <Play size={13} />}
            <span>{isAuto ? "Pause scan" : "Auto scan"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-neutral-200 bg-neutral-200 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-7">
        {ordered.map(({ image, originalIndex }, displayIdx) => {
          const isScanning = displayIdx === scanIndex;

          return (
            <motion.button
              key={image.id}
              type="button"
              layout
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              onClick={() => onSelect(originalIndex)}
              onMouseEnter={() => setScanIndex(displayIdx)}
              className={`group flex flex-col bg-white p-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-neutral-900 ${
                isScanning ? "bg-neutral-50" : "hover:bg-neutral-50"
              }`}
              aria-label={`Open ${image.filename} (${image.label})`}
            >
              <div className="mb-2 flex items-center justify-between text-[10px] font-medium text-neutral-400">
                <span
                  className={`tabular-nums transition-colors ${
                    isScanning ? "font-semibold text-neutral-950" : ""
                  }`}
                >
                  #{image.label}
                </span>
                <span className="uppercase">{image.orientation.slice(0, 4)}</span>
              </div>

              <div
                className={`relative aspect-square w-full overflow-hidden rounded-xl bg-neutral-50 p-1.5 ring-1 transition-all duration-300 ${
                  isScanning
                    ? "scale-[1.03] shadow-md ring-neutral-900"
                    : "ring-neutral-200/70 group-hover:ring-neutral-400"
                }`}
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  unoptimized
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] text-neutral-500">
                <span className="truncate font-medium text-neutral-800">{image.filename}</span>
                <span className="shrink-0 pl-1 tabular-nums text-neutral-400">
                  {image.width}×{image.height}
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
