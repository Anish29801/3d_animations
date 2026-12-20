"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Expand } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface MagneticGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function MagneticGallery({ images, onSelect }: MagneticGalleryProps) {
  const [phase, setPhase] = useState(0);
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setPhase((prev) => prev + dt * 1.4);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <p className="mb-5 text-xs font-medium tracking-wide text-neutral-400 uppercase">
        Move across any card for 3D magnetic tilt & specular sheen · Click to expand
      </p>

      <div
        className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
        style={{ perspective: "1100px" }}
      >
        {images.map((image, index) => (
          <MagneticCard
            key={image.id}
            image={image}
            index={index}
            phase={phase}
            isHoveredGlobal={hoveredId === image.id}
            onHoverChange={(hovering) => setHoveredId(hovering ? image.id : null)}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}

interface MagneticCardProps {
  image: GalleryImage;
  index: number;
  phase: number;
  isHoveredGlobal: boolean;
  onHoverChange: (hovering: boolean) => void;
  onSelect: (index: number) => void;
}

function MagneticCard({
  image,
  index,
  phase,
  isHoveredGlobal,
  onHoverChange,
  onSelect,
}: MagneticCardProps) {
  const [pointer, setPointer] = useState({ rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 50 });

  const idleRx = Math.sin(phase + index * 0.65) * 4.2;
  const idleRy = Math.cos(phase * 0.85 + index * 0.72) * 5.2;

  const rx = isHoveredGlobal ? pointer.rx : idleRx;
  const ry = isHoveredGlobal ? pointer.ry : idleRy;
  const tx = isHoveredGlobal ? pointer.tx : 0;
  const ty = isHoveredGlobal ? pointer.ty : 0;

  return (
    <motion.button
      type="button"
      onClick={() => onSelect(index)}
      onPointerMove={(e) => {
        onHoverChange(true);
        const r = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - r.left) / r.width;
        const ny = (e.clientY - r.top) / r.height;
        setPointer({
          rx: (0.5 - ny) * 20,
          ry: (nx - 0.5) * 20,
          tx: (nx - 0.5) * 14,
          ty: (ny - 0.5) * 14,
          gx: nx * 100,
          gy: ny * 100,
        });
      }}
      onPointerLeave={() => onHoverChange(false)}
      style={{
        transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${isHoveredGlobal ? 26 : 0}px) rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`,
        transformStyle: "preserve-3d",
      }}
      aria-label={`Open ${image.filename}`}
      className={`group relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-white p-1.5 ring-1 transition-[box-shadow,ring-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
        isHoveredGlobal
          ? "z-20 shadow-[0_28px_60px_rgba(15,23,42,0.2)] ring-neutral-400"
          : "shadow-[0_12px_28px_rgba(15,23,42,0.08)] ring-neutral-200/80"
      }`}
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

        {/* Specular radial gloss sheen following cursor */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: isHoveredGlobal ? 0.55 : 0,
            background: `radial-gradient(circle at ${pointer.gx}% ${pointer.gy}%, rgba(255,255,255,0.85), transparent 58%)`,
          }}
        />

        <div className="pointer-events-none absolute right-2 bottom-2 left-2 flex items-center justify-between opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <span className="rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
            {image.label}
          </span>
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/92 text-neutral-900 shadow-xs">
            <Expand size={11} />
          </span>
        </div>
      </div>
    </motion.button>
  );
}
