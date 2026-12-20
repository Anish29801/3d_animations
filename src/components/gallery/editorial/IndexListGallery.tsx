"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface IndexListGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function IndexListGallery({ images, onSelect }: IndexListGalleryProps) {
  const [active, setActive] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const count = images.length;

  useEffect(() => {
    if (!isAuto || count === 0 || hoverIndex !== null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % count);
    }, 1600);
    return () => window.clearInterval(timer);
  }, [isAuto, count, hoverIndex]);

  if (count === 0) return null;

  const activeImage = images[active];
  const sweepRunning = isAuto && hoverIndex === null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Editorial index · Hover to preview, click to open
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          aria-pressed={!isAuto}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Resume"}</span>
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        {/* Left: typographic index list */}
        <div className="min-w-0">
          <div className="mb-1 hidden items-center justify-between px-3 text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase sm:flex">
            <span>No. / Selected Works</span>
            <span>Product</span>
          </div>

          <div className="flex flex-col gap-0.5" role="list">
            {images.map((image, index) => {
              const isActive = index === active;

              return (
                <button
                  key={image.id}
                  type="button"
                  role="listitem"
                  aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                  aria-current={isActive ? "true" : undefined}
                  onPointerEnter={() => {
                    setHoverIndex(index);
                    setActive(index);
                  }}
                  onPointerLeave={() =>
                    setHoverIndex((cur) => (cur === index ? null : cur))
                  }
                  onFocus={() => setActive(index)}
                  onBlur={() =>
                    setHoverIndex((cur) => (cur === index ? null : cur))
                  }
                  onClick={() => onSelect(index)}
                  className="group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:gap-4 sm:py-3"
                >
                  {isActive && (
                    <motion.span
                      layoutId="indexListHighlight"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-neutral-50 ring-1 ring-neutral-200/70"
                      aria-hidden="true"
                    />
                  )}

                  <span className="relative z-10 flex w-full items-center gap-3 sm:gap-4">
                    <span
                      className={`w-7 shrink-0 text-[11px] font-semibold tabular-nums transition-colors ${
                        isActive ? "text-neutral-950" : "text-neutral-400"
                      }`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span
                      className={`min-w-0 flex-1 truncate font-serif text-xl leading-none tracking-tight transition-[color,transform] duration-300 sm:text-2xl lg:text-[28px] ${
                        isActive
                          ? "translate-x-1.5 text-neutral-950"
                          : "text-neutral-500 group-hover:text-neutral-800"
                      }`}
                    >
                      {image.filename}
                    </span>

                    <span className="hidden shrink-0 text-right text-[10px] font-semibold tracking-[0.14em] text-neutral-400 uppercase md:block">
                      {image.orientation} · {image.width}×{image.height}
                    </span>

                    <span
                      className={`relative block h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-neutral-100 ring-1 transition-all duration-300 ${
                        isActive ? "ring-2 ring-neutral-900" : "ring-neutral-200/80"
                      }`}
                    >
                      <Image
                        src={image.src}
                        alt=""
                        width={image.width}
                        height={image.height}
                        unoptimized
                        draggable={false}
                        className={`h-full w-full object-cover transition duration-300 ${
                          isActive
                            ? "scale-105 opacity-100 saturate-100"
                            : "opacity-60 saturate-0"
                        }`}
                      />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: sticky preview panel (desktop only) */}
        <div className="hidden lg:sticky lg:top-8 lg:block">
          <button
            type="button"
            onClick={() => onSelect(active)}
            aria-label={`Open ${activeImage.filename} in lightbox`}
            className="group relative block w-full overflow-hidden rounded-3xl border border-neutral-200 bg-white p-3 text-left shadow-[0_20px_50px_rgba(15,23,42,0.08)] transition-shadow hover:shadow-[0_28px_64px_rgba(15,23,42,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-neutral-50">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeImage.id}
                  initial={{ opacity: 0, scale: 1.06 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeImage.src}
                    alt={activeImage.alt}
                    width={activeImage.width}
                    height={activeImage.height}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-neutral-900 tabular-nums uppercase shadow-xs">
                {activeImage.label} / {String(count).padStart(2, "0")}
              </span>
            </div>

            <div className="flex items-start justify-between gap-3 px-1 pt-3">
              <div className="min-w-0">
                <p className="truncate font-serif text-xl leading-tight tracking-tight text-neutral-950">
                  {activeImage.filename}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-neutral-400">
                  {activeImage.alt}
                </p>
              </div>
              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-600 transition group-hover:border-neutral-400 group-hover:text-neutral-950">
                <Expand size={13} />
              </span>
            </div>

            <div
              className="mt-3 mb-1 h-0.5 overflow-hidden rounded-full bg-neutral-200"
              aria-hidden="true"
            >
              {sweepRunning ? (
                <motion.span
                  key={active}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: 1.6, ease: "linear" }}
                  className="block h-full w-full origin-left rounded-full bg-neutral-900"
                />
              ) : (
                <span className="block h-full w-1/3 rounded-full bg-neutral-300" />
              )}
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
