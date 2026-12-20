"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface SplitFlapGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

// Mutable 4-number tuple so framer-motion accepts it as a cubic-bezier definition.
const FLAP_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function SplitFlapGallery({ images, onSelect }: SplitFlapGalleryProps) {
  const count = images.length;
  const [offset, setOffset] = useState(0);
  const [isAuto, setIsAuto] = useState(true);

  useEffect(() => {
    if (!isAuto || count === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setOffset((prev) => (prev + 1) % count);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isAuto, count]);

  if (count === 0) return null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Split-flap departure board · Flaps cascade every 2.6 seconds
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Resume"}</span>
        </button>
      </div>

      {/* Literal dark palette: the board stays a dark departure board in both themes. */}
      <div className="relative overflow-hidden rounded-3xl border border-[#26262c] bg-[#101013] p-3 text-[#f4f4f5] shadow-[0_28px_70px_rgba(15,23,42,0.35)] sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.24em] text-[#a1a1aa] uppercase">
            <span
              aria-hidden="true"
              className="inline-flex h-2 w-2 rounded-full bg-[#f59e0b] motion-safe:animate-pulse"
            />
            Gallery Studio · Departures
          </div>
          <span className="text-[10px] font-semibold tracking-[0.2em] text-[#a1a1aa] uppercase tabular-nums">
            Board {String(offset + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 lg:grid-cols-7">
          {images.map((_, i) => {
            const imageIndex = (i + offset) % count;
            const image = images[imageIndex];
            const flapTransition = {
              duration: 0.42,
              delay: Math.min(i * 0.04, 0.56),
              ease: FLAP_EASE,
            };

            return (
              <button
                key={i}
                type="button"
                onClick={() => onSelect(imageIndex)}
                aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                className="group relative block aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#17171b] ring-1 ring-[#2a2a31] transition-shadow hover:ring-[#52525b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fafafa]"
              >
                <motion.div
                  key={`${image.id}-top`}
                  initial={{ rotateX: -90, opacity: 0.55 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  transition={flapTransition}
                  style={{
                    transformOrigin: "50% 100%",
                    transformPerspective: 600,
                    backfaceVisibility: "hidden",
                    zIndex: 10,
                  }}
                  className="absolute inset-x-0 top-0 h-1/2 overflow-hidden"
                >
                  <div className="absolute inset-x-0 top-0 h-[200%]">
                    <Image
                      src={image.src}
                      alt=""
                      width={image.width}
                      height={image.height}
                      unoptimized
                      draggable={false}
                      className="h-full w-full object-cover select-none"
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-black/25"
                  />
                </motion.div>

                <motion.div
                  key={`${image.id}-bottom`}
                  initial={{ rotateX: 90, opacity: 0.55 }}
                  animate={{ rotateX: 0, opacity: 1 }}
                  transition={flapTransition}
                  style={{
                    transformOrigin: "50% 0%",
                    transformPerspective: 600,
                    backfaceVisibility: "hidden",
                    zIndex: 10,
                  }}
                  className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden"
                >
                  <div className="absolute inset-x-0 bottom-0 h-[200%]">
                    <Image
                      src={image.src}
                      alt=""
                      width={image.width}
                      height={image.height}
                      unoptimized
                      draggable={false}
                      className="h-full w-full object-cover select-none"
                    />
                  </div>
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-t from-transparent to-black/25"
                  />
                </motion.div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-[2px] -translate-y-1/2 bg-[#0a0a0c]/85"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-0 z-20 h-2 w-0.5 -translate-y-1/2 bg-[#0a0a0c]"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-0 z-20 h-2 w-0.5 -translate-y-1/2 bg-[#0a0a0c]"
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-center justify-between gap-1 bg-gradient-to-t from-black/85 via-black/35 to-transparent px-2 pt-5 pb-1.5">
                  <span className="text-[9px] font-semibold tracking-[0.16em] text-[#fafafa] uppercase tabular-nums">
                    {image.label}
                  </span>
                  <span className="min-w-0 truncate text-[9px] font-medium tracking-[0.12em] text-[#d4d4d8] uppercase">
                    {image.filename}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 flex items-center justify-between px-1 text-[10px] font-semibold tracking-[0.18em] text-[#71717a] uppercase">
          <span>Tap any flap to open</span>
          <span className="tabular-nums">{count} destinations</span>
        </div>
      </div>
    </div>
  );
}
