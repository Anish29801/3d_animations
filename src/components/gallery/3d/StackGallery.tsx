"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface StackGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function StackGallery({ images, onSelect }: StackGalleryProps) {
  const count = images.length;
  const [front, setFront] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setCompact(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!isAuto || count === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setFront((prev) => (prev + 1) % count);
    }, 1900);
    return () => window.clearInterval(timer);
  }, [isAuto, count]);

  if (count === 0) return null;

  const activeImage = images[front];
  const next = () => setFront((prev) => (prev + 1) % count);
  const prev = () => setFront((p) => (p - 1 + count) % count);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          3D stack shuffle · Front card deals to the back
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((value) => !value)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Resume"}</span>
        </button>
      </div>

      <div
        className="relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white sm:h-[600px]"
        style={{ perspective: "1400px" }}
      >
        <div
          className="relative flex h-full w-full items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          {images.map((image, index) => {
            const pos = (((index - front) % count) + count) % count;
            const visibleDepth = compact ? 5 : 8;
            const hidden = pos > visibleDepth;
            const x = pos * (compact ? 7 : 14) + (pos % 2 === 0 ? 0 : -3);
            const y = -pos * (compact ? 5 : 6) + Math.sin(pos * 1.7) * 2;
            const z = -pos * (compact ? 30 : 40);
            const rotateZ = pos === 0 ? 0 : (pos % 2 === 0 ? 1 : -1) * (1.4 + pos * 0.5);
            const rotateY = pos === 0 ? 0 : -pos * 1.6;
            const scale = 1 - Math.min(pos, 10) * 0.012;
            const opacity = hidden ? 0 : 1 - pos * (compact ? 0.12 : 0.085);

            return (
              <motion.button
                key={image.id}
                type="button"
                onClick={() => (pos === 0 ? onSelect(index) : setFront(index))}
                animate={{ x, y, z, rotateZ, rotateY, scale, opacity }}
                initial={false}
                transition={{ type: "spring", stiffness: 260, damping: 26, mass: 0.9 }}
                style={{ zIndex: count - pos }}
                aria-hidden={hidden}
                tabIndex={hidden ? -1 : 0}
                aria-label={
                  pos === 0
                    ? `Open ${image.filename} (${image.label} of ${count})`
                    : `Bring ${image.filename} to front`
                }
                className={`group absolute top-1/2 left-1/2 -mt-[126px] -ml-[100px] h-[252px] w-[200px] overflow-hidden rounded-[22px] bg-white p-2 shadow-[0_24px_60px_rgba(15,23,42,0.2)] ring-1 transition-shadow hover:shadow-[0_30px_70px_rgba(15,23,42,0.26)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:-mt-[168px] sm:-ml-[134px] sm:h-[336px] sm:w-[268px] ${
                  pos === 0 ? "ring-neutral-300" : "ring-neutral-200/85"
                } ${hidden ? "pointer-events-none" : ""}`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-2xl bg-neutral-50">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    unoptimized
                    draggable={false}
                    className="h-full w-full select-none object-cover"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-black/55 via-black/10 to-transparent p-3">
                    <span className="rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                      {image.label}
                    </span>
                    {pos === 0 && (
                      <span className="min-w-0 truncate text-[11px] font-medium text-[#ffffff]">
                        {image.filename}
                      </span>
                    )}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous card"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={() => onSelect(front)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <span className="tabular-nums text-neutral-950">
            {activeImage.label} / {String(count).padStart(2, "0")}
          </span>
          <span className="h-3 w-px bg-neutral-200" aria-hidden="true" />
          <span>{activeImage.filename}</span>
          <Expand size={12} className="text-neutral-400" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next card"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
