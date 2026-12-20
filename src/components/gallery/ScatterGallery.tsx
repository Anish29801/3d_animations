"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Expand, Grid2X2, Layers, Pause, Play, Shuffle, Sparkles } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

type DeckMode = "scatter" | "stack" | "grid";

interface ScatterGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface CardPlacement {
  xPct: number;
  yPct: number;
  rotate: number;
}

const BASE_SCATTER: CardPlacement[] = [
  { xPct: 14, yPct: 16, rotate: -9 },
  { xPct: 33, yPct: 14, rotate: 6 },
  { xPct: 52, yPct: 16, rotate: -4 },
  { xPct: 71, yPct: 14, rotate: 8 },
  { xPct: 86, yPct: 24, rotate: -10 },
  { xPct: 15, yPct: 47, rotate: 7 },
  { xPct: 34, yPct: 44, rotate: -6 },
  { xPct: 53, yPct: 43, rotate: 5 },
  { xPct: 72, yPct: 46, rotate: -8 },
  { xPct: 14, yPct: 78, rotate: -5 },
  { xPct: 33, yPct: 76, rotate: 9 },
  { xPct: 52, yPct: 77, rotate: -7 },
  { xPct: 71, yPct: 78, rotate: 6 },
  { xPct: 86, yPct: 68, rotate: -9 },
];

function seededJitter(seed: number, index: number) {
  const value = Math.sin(seed * 9301 + index * 49297) * 233280;
  return value - Math.floor(value);
}

export function ScatterGallery({ images, onSelect }: ScatterGalleryProps) {
  const [mode, setMode] = useState<DeckMode>("scatter");
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [autoShuffle, setAutoShuffle] = useState(true);
  const [hoverPaused, setHoverPaused] = useState(false);
  const [topCardId, setTopCardId] = useState<number | null>(null);
  const [stageWidth, setStageWidth] = useState(1100);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerDraggedRef = useRef(false);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setStageWidth(containerRef.current.getBoundingClientRect().width);
      } else {
        setStageWidth(window.innerWidth);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [mode]);

  useEffect(() => {
    if (!autoShuffle || hoverPaused || mode === "grid") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setShuffleSeed((prev) => prev + 1);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [autoShuffle, hoverPaused, mode]);

  const placements = useMemo(() => {
    const isNarrow = stageWidth < 640;
    const minX = isNarrow ? 22 : 13;
    const maxX = isNarrow ? 78 : 87;

    return images.map((_, index) => {
      const base = BASE_SCATTER[index % BASE_SCATTER.length];
      if (shuffleSeed === 0) {
        return {
          xPct: Math.min(Math.max(base.xPct, minX), maxX),
          yPct: base.yPct,
          rotate: base.rotate,
        };
      }

      const jx = (seededJitter(shuffleSeed, index * 3) - 0.5) * 18;
      const jy = (seededJitter(shuffleSeed, index * 3 + 1) - 0.5) * 16;
      const jr = (seededJitter(shuffleSeed, index * 3 + 2) - 0.5) * 26;

      return {
        xPct: Math.min(Math.max(base.xPct + jx, minX), maxX),
        yPct: Math.min(Math.max(base.yPct + jy, 14), 84),
        rotate: Math.round(jr),
      };
    });
  }, [images, shuffleSeed, stageWidth]);

  const isNarrow = stageWidth < 640;
  const scatterCardW = isNarrow ? 108 : stageWidth < 900 ? 148 : 178;
  const stackCardW = isNarrow ? 146 : 210;
  const stackStepX = isNarrow ? Math.max((stageWidth - stackCardW - 32) / images.length, 6) : 22;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          {mode === "scatter"
            ? "Auto-reshuffling deck · Drag or click any card"
            : mode === "stack"
              ? "Fanned polaroid stack · Hover to inspect"
              : "Animated polaroid grid"}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-1">
            {(
              [
                { id: "scatter", label: "Scatter", icon: Sparkles },
                { id: "stack", label: "Stack", icon: Layers },
                { id: "grid", label: "Grid", icon: Grid2X2 },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              const active = mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setMode(option.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                    active
                      ? "bg-white text-neutral-950 shadow-xs ring-1 ring-neutral-200"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  <Icon size={13} />
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => {
              setMode("scatter");
              setShuffleSeed((prev) => prev + 1);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            <Shuffle size={13} />
            <span>Shuffle</span>
          </button>

          {mode !== "grid" && (
            <button
              type="button"
              onClick={() => setAutoShuffle((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            >
              {autoShuffle ? <Pause size={13} /> : <Play size={13} />}
              <span>{autoShuffle ? "Pause" : "Auto"}</span>
            </button>
          )}
        </div>
      </div>

      {mode === "grid" ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {images.map((image, index) => (
            <div
              key={image.id}
              className="gallery-float"
              style={{
                animationDuration: `${4.6 + (index % 4) * 0.6}s`,
                animationDelay: `${-(index * 0.4)}s`,
              }}
            >
              <motion.button
                type="button"
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 280,
                  damping: 26,
                  delay: index * 0.025,
                }}
                whileHover={{ y: -6, rotate: index % 2 === 0 ? -1.5 : 1.5 }}
                onClick={() => onSelect(index)}
                className="group flex w-full flex-col rounded-xl bg-white p-2 pb-3 shadow-[0_12px_32px_rgba(15,23,42,0.08)] ring-1 ring-neutral-200/80 transition-shadow hover:shadow-[0_20px_48px_rgba(15,23,42,0.14)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:p-2.5 sm:pb-4"
                aria-label={`Open ${image.filename}`}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-50">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <div className="mt-2.5 flex items-center justify-between px-0.5 text-[11px] font-medium text-neutral-500">
                  <span className="tabular-nums text-neutral-800">{image.label}</span>
                  <span>{image.filename}</span>
                </div>
              </motion.button>
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={containerRef}
          onMouseEnter={() => setHoverPaused(true)}
          onMouseLeave={() => setHoverPaused(false)}
          className="relative h-[540px] w-full overflow-hidden rounded-3xl border border-neutral-200/80 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:24px_24px] bg-white sm:h-[640px] dark:bg-[radial-gradient(#2c2c34_1px,transparent_1px)]"
        >
          {images.map((image, index) => {
            const placement = placements[index];
            const isTop = topCardId === image.id;
            const centerOffset = index - (images.length - 1) / 2;
            const stackRotate = centerOffset * (isNarrow ? 2.4 : 3.1);
            const stackX = centerOffset * stackStepX;
            const stackY = Math.abs(centerOffset) * (isNarrow ? 2.5 : 4);
            const isStack = mode === "stack";
            const cardW = isStack ? stackCardW : scatterCardW;

            return (
              <motion.div
                key={image.id}
                drag={mode === "scatter"}
                dragConstraints={containerRef}
                dragMomentum={false}
                onPointerDown={() => {
                  pointerDraggedRef.current = false;
                  setTopCardId(image.id);
                }}
                onDragStart={() => {
                  pointerDraggedRef.current = true;
                }}
                animate={
                  isStack
                    ? {
                        left: "50%",
                        top: "50%",
                        x: stackX,
                        y: stackY,
                        rotate: stackRotate,
                        scale: 1,
                        opacity: 1,
                      }
                    : {
                        left: `${placement.xPct}%`,
                        top: `${placement.yPct}%`,
                        x: 0,
                        y: 0,
                        rotate: placement.rotate,
                        scale: 1,
                        opacity: 1,
                      }
                }
                whileHover={{
                  rotate: 0,
                  scale: 1.09,
                  zIndex: 40,
                }}
                whileDrag={{
                  rotate: 0,
                  scale: 1.12,
                  zIndex: 50,
                }}
                transition={{
                  type: "spring",
                  stiffness: 170,
                  damping: 22,
                }}
                style={{
                  width: `${cardW}px`,
                  marginLeft: `${-cardW / 2}px`,
                  marginTop: `${-Math.round(cardW * 0.62)}px`,
                  zIndex: isTop ? 35 : index + 1,
                }}
                className={`group absolute flex select-none flex-col rounded-xl bg-white p-1.5 pb-2.5 shadow-[0_14px_38px_rgba(15,23,42,0.12)] ring-1 ring-neutral-200/90 sm:p-2 sm:pb-3 ${
                  mode === "scatter"
                    ? "cursor-grab active:cursor-grabbing"
                    : "cursor-pointer"
                }`}
                onClick={() => {
                  if (pointerDraggedRef.current) return;
                  onSelect(index);
                }}
              >
                <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-neutral-50">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    unoptimized
                    draggable={false}
                    className="h-full w-full select-none object-cover"
                  />
                  <span className="pointer-events-none absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-neutral-800 opacity-0 shadow-xs transition-opacity group-hover:opacity-100">
                    <Expand size={11} />
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between px-0.5 text-[10px] font-medium text-neutral-500 sm:mt-2">
                  <span className="tabular-nums text-neutral-900">{image.label}</span>
                  <span className="truncate pl-1">{image.filename}</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
