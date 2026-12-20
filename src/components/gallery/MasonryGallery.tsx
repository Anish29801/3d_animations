"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface MasonryGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

// Curated waterfall card heights so 1:1 studio product photos create a true staggered rhythm
const WATERFALL_RATIOS: string[] = [
  "3 / 4",   // 01 CK One (tall hero)
  "4 / 3",   // 02 Coco Noir (compact)
  "1 / 1",   // 03 Black Shades (square)
  "4 / 5",   // 04 Classic Shades (medium tall)
  "4 / 5",   // 05 Leather Watch (medium tall)
  "3 / 4",   // 06 Longines Master (tall)
  "4 / 3",   // 07 MacBook Pro 14 (landscape)
  "1 / 1",   // 08 Zenbook Pro (square)
  "3 / 4",   // 09 Decor Swing (tall)
  "1 / 1",   // 10 Photo Frame (square)
  "16 / 11", // 11 Colombo Bed (wide)
  "4 / 3",   // 12 Colombo Sofa (landscape)
  "4 / 5",   // 13 Air Jordan 1 (medium tall)
  "3 / 4",   // 14 iPhone 6 (tall)
];

const CARD_TINTS = [
  "bg-[#f8f8f9] dark:bg-[#131316]",
  "bg-[#f7f7f8] dark:bg-[#121215]",
  "bg-[#f9f9fa] dark:bg-[#141417]",
  "bg-[#f6f7f9] dark:bg-[#111318]",
];

export function MasonryGallery({ images, onSelect }: MasonryGalleryProps) {
  const [floating, setFloating] = useState(true);
  const [colCount, setColCount] = useState(4);

  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      if (w < 640) setColCount(1);
      else if (w < 1024) setColCount(2);
      else if (w < 1280) setColCount(3);
      else setColCount(4);
    };

    updateCols();
    window.addEventListener("resize", updateCols);
    return () => window.removeEventListener("resize", updateCols);
  }, []);

  // Distribute items strictly left-to-right into balanced flex columns (no CSS columns clipping)
  const columns = useMemo(() => {
    const cols: { image: GalleryImage; index: number }[][] = Array.from(
      { length: colCount },
      () => []
    );
    const heights = new Array<number>(colCount).fill(0);

    images.forEach((image, index) => {
      const ratioStr = WATERFALL_RATIOS[index % WATERFALL_RATIOS.length];
      const [rw, rh] = ratioStr.split("/").map((n) => Number(n.trim()));
      const relativeHeight = rh / rw;

      // Place into the shortest column for a naturally balanced waterfall bottom
      let targetCol = 0;
      for (let c = 1; c < colCount; c++) {
        if (heights[c] < heights[targetCol]) targetCol = c;
      }

      cols[targetCol].push({ image, index });
      heights[targetCol] += relativeHeight + 0.12;
    });

    return cols;
  }, [images, colCount]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Balanced staggered waterfall · Uncropped studio framing & live float
        </p>
        <button
          type="button"
          onClick={() => setFloating((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {floating ? <Pause size={13} /> : <Play size={13} />}
          <span>{floating ? "Pause float" : "Resume float"}</span>
        </button>
      </div>

      <div className="flex items-start gap-4 sm:gap-5">
        {columns.map((colItems, colIdx) => (
          <div
            key={colIdx}
            className="flex min-w-0 flex-1 flex-col gap-4 sm:gap-5"
          >
            {colItems.map(({ image, index }) => {
              const ratio = WATERFALL_RATIOS[index % WATERFALL_RATIOS.length];
              const tint = CARD_TINTS[index % CARD_TINTS.length];
              const staggerDelay = Math.min(index * 0.04, 0.45);

              return (
                <div
                  key={image.id}
                  className={`gallery-float ${floating ? "" : "gallery-float-paused"}`}
                  style={{
                    animationDuration: `${5 + ((colIdx + index) % 3) * 0.9}s`,
                    animationDelay: `${-((colIdx * 1.1) + index * 0.45)}s`,
                  }}
                >
                  <motion.button
                    type="button"
                    onClick={() => onSelect(index)}
                    initial={{ opacity: 0, y: 24, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: 0.5,
                      delay: staggerDelay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{ y: -5 }}
                    className={`group relative flex w-full flex-col overflow-hidden rounded-3xl ${tint} text-left ring-1 ring-neutral-200/80 transition-shadow duration-300 hover:shadow-[0_22px_50px_rgba(15,23,42,0.12)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900`}
                    aria-label={`Open ${image.filename} (${image.label} of ${images.length})`}
                  >
                    <div
                      className="relative flex w-full items-center justify-center overflow-hidden p-5 sm:p-6"
                      style={{ aspectRatio: ratio }}
                    >
                      <Image
                        src={image.src}
                        alt={image.alt}
                        width={image.width}
                        height={image.height}
                        unoptimized
                        priority={index < 4}
                        className="h-full w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                      />
                    </div>

                    <div className="flex items-center justify-between border-t border-neutral-200/60 bg-white/85 px-4 py-2.5 backdrop-blur">
                      <div className="min-w-0 truncate">
                        <span className="mr-2 text-[10px] font-semibold text-neutral-400 tabular-nums">
                          {image.label}
                        </span>
                        <span className="text-xs font-medium text-neutral-900">
                          {image.filename}
                        </span>
                      </div>
                      <span className="ml-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition-colors group-hover:bg-neutral-900 group-hover:text-white">
                        <Expand size={11} />
                      </span>
                    </div>
                  </motion.button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
