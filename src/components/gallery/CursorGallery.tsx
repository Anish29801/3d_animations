"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Expand, Layers, Move, Rows3 } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

type CursorMode = "field" | "rows";

interface CursorGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface FieldSlot {
  xPct: number;
  yPct: number;
  width: number;
  depth: number;
}

const FIELD_SLOTS: FieldSlot[] = [
  { xPct: 7, yPct: 16, width: 220, depth: 1.15 },
  { xPct: 26, yPct: 8, width: 215, depth: 0.78 },
  { xPct: 48, yPct: 13, width: 300, depth: 1.05 },
  { xPct: 72, yPct: 9, width: 215, depth: 0.85 },
  { xPct: 89, yPct: 19, width: 195, depth: 1.2 },
  { xPct: 14, yPct: 48, width: 210, depth: 0.9 },
  { xPct: 34, yPct: 43, width: 225, depth: 1.18 },
  { xPct: 55, yPct: 46, width: 220, depth: 0.8 },
  { xPct: 76, yPct: 44, width: 225, depth: 1.1 },
  { xPct: 92, yPct: 56, width: 200, depth: 0.88 },
  { xPct: 10, yPct: 80, width: 295, depth: 1.12 },
  { xPct: 35, yPct: 79, width: 205, depth: 0.82 },
  { xPct: 58, yPct: 78, width: 225, depth: 1.16 },
  { xPct: 81, yPct: 81, width: 215, depth: 0.92 },
];

export function CursorGallery({ images, onSelect }: CursorGalleryProps) {
  const [mode, setMode] = useState<CursorMode>("field");
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerActiveRef = useRef(false);
  const [stageSize, setStageSize] = useState({ width: 1200, height: 600 });

  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);

  const smoothX = useSpring(targetX, { stiffness: 75, damping: 20, mass: 0.65 });
  const smoothY = useSpring(targetY, { stiffness: 75, damping: 20, mass: 0.65 });

  useEffect(() => {
    const updateSize = () => {
      if (!stageRef.current) return;
      const rect = stageRef.current.getBoundingClientRect();
      setStageSize({ width: rect.width, height: rect.height });
    };

    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  // Gentle idle Lissajous drift until the cursor takes over
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frameId = 0;
    const start = performance.now();

    const loop = (now: number) => {
      if (!pointerActiveRef.current) {
        const t = (now - start) / 1000;
        targetX.set(Math.sin(t * 0.42) * 0.68);
        targetY.set(Math.cos(t * 0.28) * 0.48);
      }
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [targetX, targetY]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current) return;
    pointerActiveRef.current = true;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = Math.min(Math.max((event.clientX - rect.left) / rect.width, 0), 1);
    const ny = Math.min(Math.max((event.clientY - rect.top) / rect.height, 0), 1);

    targetX.set((nx - 0.5) * 2);
    targetY.set((ny - 0.5) * 2);
    setCoords({ x: Math.round(nx * 100), y: Math.round(ny * 100) });
  };

  const handlePointerLeave = () => {
    pointerActiveRef.current = false;
    setCoords({ x: 50, y: 50 });
  };

  const isMobile = stageSize.width < 640;
  const fieldScale = isMobile ? 0.64 : stageSize.width < 1024 ? 0.84 : 1;
  const panRangeX = Math.max(stageSize.width * 0.36, 220);
  const panRangeY = Math.max(stageSize.height * 0.32, 150);

  const fieldX = useTransform(smoothX, [-1, 1], [panRangeX, -panRangeX]);
  const fieldY = useTransform(smoothY, [-1, 1], [panRangeY, -panRangeY]);

  const row1 = images.slice(0, 5);
  const row2 = images.slice(5, 10);
  const row3 = images.slice(10, 14);

  const rowDriftMax = isMobile ? 160 : 240;
  const row1X = useTransform(smoothX, [-1, 1], [rowDriftMax, -rowDriftMax]);
  const row2X = useTransform(smoothX, [-1, 1], [-rowDriftMax * 0.9, rowDriftMax * 0.9]);
  const row3X = useTransform(smoothX, [-1, 1], [rowDriftMax * 0.8, -rowDriftMax * 0.8]);
  const rowsY = useTransform(smoothY, [-1, 1], [28, -28]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-neutral-400 uppercase">
          <Move size={13} />
          <span>Auto-gliding · Move your mouse to steer</span>
        </p>

        <div className="inline-flex rounded-full border border-neutral-200 bg-neutral-50 p-1">
          <button
            type="button"
            onClick={() => setMode("field")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
              mode === "field"
                ? "bg-white text-neutral-950 shadow-xs ring-1 ring-neutral-200"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            <Layers size={13} />
            <span>2D Wall</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("rows")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
              mode === "rows"
                ? "bg-white text-neutral-950 shadow-xs ring-1 ring-neutral-200"
                : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            <Rows3 size={13} />
            <span>Row Drift</span>
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative h-[460px] w-full overflow-hidden rounded-3xl border border-neutral-200/80 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:28px_28px] bg-white sm:h-[580px] lg:h-[640px] dark:bg-[radial-gradient(#2c2c34_1px,transparent_1px)]"
      >
        {mode === "field" ? (
          <motion.div
            style={{ x: fieldX, y: fieldY, scale: fieldScale }}
            className="absolute left-1/2 top-1/2 h-[980px] w-[1680px] -translate-x-1/2 -translate-y-1/2 will-change-transform"
          >
            {images.map((image, index) => {
              const slot = FIELD_SLOTS[index % FIELD_SLOTS.length];
              return (
                <ParallaxCard
                  key={image.id}
                  image={image}
                  index={index}
                  total={images.length}
                  slot={slot}
                  smoothX={smoothX}
                  smoothY={smoothY}
                  onSelect={onSelect}
                />
              );
            })}
          </motion.div>
        ) : (
          <motion.div
            style={{ y: rowsY }}
            className="flex h-full w-full flex-col justify-center gap-4 px-2 py-4 will-change-transform sm:gap-6 sm:px-4 sm:py-6"
          >
            <DriftRow
              items={row1}
              indexOffset={0}
              total={images.length}
              x={row1X}
              onSelect={onSelect}
            />
            <DriftRow
              items={row2}
              indexOffset={5}
              total={images.length}
              x={row2X}
              onSelect={onSelect}
            />
            <DriftRow
              items={row3}
              indexOffset={10}
              total={images.length}
              x={row3X}
              onSelect={onSelect}
            />
          </motion.div>
        )}

        <div className="pointer-events-none absolute right-3 bottom-3 left-3 flex items-center justify-between sm:right-4 sm:bottom-4 sm:left-4">
          <span className="rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1 text-[11px] font-medium text-neutral-500 tabular-nums shadow-xs backdrop-blur">
            X {String(coords.x).padStart(2, "0")}% · Y {String(coords.y).padStart(2, "0")}%
          </span>

          <span className="hidden rounded-full border border-neutral-200/80 bg-white/90 px-3 py-1 text-[11px] font-medium text-neutral-500 shadow-xs backdrop-blur sm:inline">
            Leave canvas to resume auto-glide
          </span>
        </div>
      </div>
    </div>
  );
}

interface ParallaxCardProps {
  image: GalleryImage;
  index: number;
  total: number;
  slot: FieldSlot;
  smoothX: ReturnType<typeof useSpring>;
  smoothY: ReturnType<typeof useSpring>;
  onSelect: (index: number) => void;
}

function ParallaxCard({
  image,
  index,
  total,
  slot,
  smoothX,
  smoothY,
  onSelect,
}: ParallaxCardProps) {
  const depthShift = (slot.depth - 1) * 90;
  const px = useTransform(smoothX, [-1, 1], [depthShift, -depthShift]);
  const py = useTransform(smoothY, [-1, 1], [depthShift * 0.7, -depthShift * 0.7]);

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(index)}
      style={{
        left: `${slot.xPct}%`,
        top: `${slot.yPct}%`,
        width: `${slot.width}px`,
        x: px,
        y: py,
        marginLeft: `${-slot.width / 2}px`,
        marginTop: `${-Math.round(slot.width / image.aspectRatio / 2)}px`,
        zIndex: Math.round(slot.depth * 10),
      }}
      whileHover={{ scale: 1.07, zIndex: 40 }}
      transition={{ type: "spring", stiffness: 320, damping: 26 }}
      aria-label={`Open ${image.filename} (${image.label} of ${total})`}
      className="group absolute overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_18px_46px_rgba(15,23,42,0.11)] ring-1 ring-neutral-200/85 transition-shadow duration-300 hover:shadow-[0_28px_68px_rgba(15,23,42,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
    >
      <div
        className="relative w-full overflow-hidden rounded-xl bg-neutral-50"
        style={{ aspectRatio: `${image.width} / ${image.height}` }}
      >
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          unoptimized
          draggable={false}
          className="h-full w-full select-none object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/50 via-black/10 to-transparent p-2.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <span className="rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums">
            {image.label}
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/92 text-neutral-900">
            <Expand size={11} />
          </span>
        </div>
      </div>
    </motion.button>
  );
}

interface DriftRowProps {
  items: GalleryImage[];
  indexOffset: number;
  total: number;
  x: ReturnType<typeof useTransform<number, number>>;
  onSelect: (index: number) => void;
}

function DriftRow({ items, indexOffset, total, x, onSelect }: DriftRowProps) {
  return (
    <motion.div
      style={{ x }}
      className="flex items-center justify-center gap-3 will-change-transform sm:gap-5"
    >
      {items.map((image, itemIdx) => {
        const globalIndex = indexOffset + itemIdx;

        return (
          <motion.button
            key={image.id}
            type="button"
            onClick={() => onSelect(globalIndex)}
            whileHover={{ scale: 1.08, y: -4, zIndex: 20 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            style={{ aspectRatio: `${image.width} / ${image.height}` }}
            aria-label={`Open ${image.filename} (${image.label} of ${total})`}
            className="group relative h-[112px] shrink-0 overflow-hidden rounded-2xl bg-white p-1 shadow-[0_14px_34px_rgba(15,23,42,0.1)] ring-1 ring-neutral-200/80 transition-shadow hover:shadow-[0_24px_52px_rgba(15,23,42,0.18)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:h-[150px] lg:h-[168px]"
          >
            <div className="relative h-full w-full overflow-hidden rounded-xl bg-neutral-50">
              <Image
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                unoptimized
                draggable={false}
                className="h-full w-full select-none object-cover"
              />
              <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums opacity-0 shadow-xs transition-opacity group-hover:opacity-100">
                {image.label}
              </span>
            </div>
          </motion.button>
        );
      })}
    </motion.div>
  );
}
