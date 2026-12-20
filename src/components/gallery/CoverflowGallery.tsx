"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface CoverflowGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

function getCircularOffset(index: number, activeIndex: number, total: number) {
  let offset = index - activeIndex;
  if (offset > total / 2) offset -= total;
  if (offset < -total / 2) offset += total;
  return offset;
}

export function CoverflowGallery({ images, onSelect }: CoverflowGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(1200);

  const count = images.length;

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (document.querySelector('[role="dialog"]')) return;

      if (event.key === "ArrowRight") {
        setActiveIndex((prev) => (prev + 1) % count);
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) => (prev - 1 + count) % count);
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [count]);

  useEffect(() => {
    if (!autoPlay || hoverPaused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 2800);

    return () => window.clearInterval(timer);
  }, [autoPlay, hoverPaused, count]);

  const activeImage = images[activeIndex];
  const isMobile = viewportWidth < 640;
  const isTablet = viewportWidth < 1024;
  const stepX = isMobile ? 88 : isTablet ? 135 : 175;
  const maxVisibleOffset = isMobile ? 2 : 3;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 pb-16 sm:px-6 lg:px-8">
      <div
        className="relative flex h-[340px] w-full items-center justify-center overflow-hidden sm:h-[440px] lg:h-[490px]"
        style={{ perspective: "1400px" }}
        onMouseEnter={() => setHoverPaused(true)}
        onMouseLeave={() => setHoverPaused(false)}
      >
        {images.map((image, index) => {
          const offset = getCircularOffset(index, activeIndex, count);
          const absOffset = Math.abs(offset);
          if (absOffset > maxVisibleOffset) return null;

          const isActive = offset === 0;
          const xShift = offset * stepX;
          const zShift = isActive ? 0 : -110 - absOffset * 55;
          const rotateY = offset === 0 ? 0 : offset > 0 ? -28 : 28;
          const scale = isActive ? 1 : Math.max(0.64, 0.9 - absOffset * 0.1);
          const opacity = isActive ? 1 : Math.max(0.22, 0.8 - absOffset * 0.24);

          const baseHeight = isMobile
            ? isActive
              ? 280
              : 240
            : isActive
              ? 390
              : 340;
          const clampedRatio = Math.min(Math.max(image.aspectRatio, 0.6), 1.65);
          const displayWidth = Math.round(baseHeight * clampedRatio);

          return (
            <motion.button
              key={image.id}
              type="button"
              onClick={() => {
                if (isActive) {
                  onSelect(index);
                } else {
                  setActiveIndex(index);
                }
              }}
              drag={isActive ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55) {
                  setActiveIndex((prev) => (prev + 1) % count);
                } else if (info.offset.x > 55) {
                  setActiveIndex((prev) => (prev - 1 + count) % count);
                }
              }}
              animate={{
                x: xShift,
                z: zShift,
                rotateY,
                scale,
                opacity,
              }}
              transition={{ type: "spring", stiffness: 250, damping: 27 }}
              style={{
                width: `min(${displayWidth}px, 76vw)`,
                height: `${baseHeight}px`,
                zIndex: 10 - absOffset,
                transformStyle: "preserve-3d",
              }}
              className={`group absolute overflow-hidden rounded-3xl bg-white ring-1 transition-shadow duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                isActive
                  ? "cursor-grab shadow-[0_32px_75px_rgba(15,23,42,0.18)] ring-neutral-300/80 active:cursor-grabbing"
                  : "cursor-pointer shadow-[0_18px_38px_rgba(15,23,42,0.1)] ring-neutral-200/70"
              }`}
              aria-label={
                isActive
                  ? `Open full view of ${image.filename}`
                  : `Focus image ${image.label}`
              }
            >
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                unoptimized
                priority={absOffset <= 1}
                draggable={false}
                className="h-full w-full select-none bg-neutral-50 object-contain"
              />
              {isActive && (
                <span className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[11px] font-medium text-neutral-800 opacity-0 shadow-sm backdrop-blur transition-opacity duration-200 group-hover:opacity-100">
                  <Expand size={12} />
                  Expand
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
          aria-label="Previous slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-600 shadow-xs sm:gap-2.5 sm:px-4">
          <span className="tabular-nums text-neutral-950">
            {activeImage.label} / {String(count).padStart(2, "0")}
          </span>
          <span className="h-3 w-px bg-neutral-200" aria-hidden="true" />
          <span>{activeImage.filename}</span>
        </div>

        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
          aria-label="Next slide"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <ChevronRight size={18} />
        </button>

        <button
          type="button"
          onClick={() => setAutoPlay((prev) => !prev)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {autoPlay ? <Pause size={13} /> : <Play size={13} />}
          <span>{autoPlay ? "Pause" : "Auto-play"}</span>
        </button>
      </div>

      <div className="no-scrollbar mt-5 flex max-w-full items-center gap-2 overflow-x-auto px-2 py-2">
        {images.map((image, idx) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            aria-label={`Jump to image ${image.label}`}
            aria-current={idx === activeIndex ? "true" : undefined}
            className={`relative h-11 w-11 shrink-0 overflow-hidden rounded-xl transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:h-12 sm:w-12 ${
              idx === activeIndex
                ? "scale-108 shadow-sm ring-2 ring-neutral-900"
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
