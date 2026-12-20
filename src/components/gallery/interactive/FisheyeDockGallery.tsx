"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Expand } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface FisheyeDockGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function FisheyeDockGallery({ images, onSelect }: FisheyeDockGalleryProps) {
  const [pointerIndex, setPointerIndex] = useState<number>(3);
  const pointerActiveRef = useRef(false);

  const midpoint = Math.ceil(images.length / 2);
  const topRow = images.slice(0, midpoint);
  const bottomRow = images.slice(midpoint);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let id = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (!pointerActiveRef.current) {
        const t = (now - start) / 1000;
        setPointerIndex((Math.sin(t * 0.9) * 0.5 + 0.5) * (midpoint - 1));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [midpoint]);

  const renderDock = (items: GalleryImage[], offset: number) => (
    <div
      className="flex min-h-[210px] w-full items-end justify-center gap-2 overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white to-neutral-50/70 px-3 py-8 sm:min-h-[260px] sm:gap-3 sm:px-6 sm:py-10"
      onPointerMove={(e) => {
        pointerActiveRef.current = true;
        const rect = e.currentTarget.getBoundingClientRect();
        const ratio = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
        setPointerIndex(ratio * (items.length - 1));
      }}
      onPointerLeave={() => {
        pointerActiveRef.current = false;
      }}
    >
      {items.map((image, localIdx) => {
        const globalIndex = offset + localIdx;
        const dist = Math.abs(pointerIndex - localIdx);
        // Gaussian bell-curve magnification
        const influence = Math.exp(-(dist * dist) / 1.85);
        const scale = 1 + influence * 0.55;
        const lift = -influence * 18;

        return (
          <motion.button
            key={image.id}
            type="button"
            onClick={() => onSelect(globalIndex)}
            animate={{
              scale,
              y: lift,
            }}
            transition={{ type: "spring", stiffness: 280, damping: 22 }}
            style={{
              transformOrigin: "bottom center",
              zIndex: Math.round(influence * 30),
            }}
            aria-label={`Open ${image.filename} (${image.label} of ${images.length})`}
            className="group relative aspect-[3/4] min-w-0 flex-1 max-w-[116px] overflow-hidden rounded-xl bg-white p-0.5 shadow-[0_14px_30px_rgba(15,23,42,0.12)] ring-1 ring-neutral-200/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:rounded-2xl sm:p-1"
          >
            <div className="relative h-full w-full overflow-hidden rounded-lg bg-neutral-50 sm:rounded-xl">
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                unoptimized
                draggable={false}
                className="h-full w-full select-none object-cover"
              />
              {influence > 0.65 && (
                <span className="pointer-events-none absolute right-1 bottom-1 hidden items-center gap-0.5 rounded-full bg-white/92 px-1.5 py-0.5 text-[9px] font-semibold text-neutral-900 shadow-xs sm:inline-flex">
                  {image.label}
                  <Expand size={8} />
                </span>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 pb-16 sm:px-6 lg:px-8">
      <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
        Elastic dock wave · Slide cursor horizontally to magnify neighboring frames
      </p>

      {renderDock(topRow, 0)}
      {renderDock(bottomRow, midpoint)}
    </div>
  );
}
