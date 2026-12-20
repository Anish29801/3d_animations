"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface TunnelGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

const LANE_OFFSETS = [
  { x: -1, y: -0.58 },
  { x: 1, y: -0.58 },
  { x: -1.08, y: 0.25 },
  { x: 1.08, y: 0.25 },
  { x: -0.45, y: 0.72 },
  { x: 0.45, y: 0.72 },
];

export function TunnelGallery({ images, onSelect }: TunnelGalleryProps) {
  const [progress, setProgress] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [spread, setSpread] = useState({ rx: 320, ry: 200, cardW: 190 });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 480) setSpread({ rx: 112, ry: 120, cardW: 108 });
      else if (w < 768) setSpread({ rx: 200, ry: 155, cardW: 150 });
      else setSpread({ rx: 330, ry: 195, cardW: 196 });
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!isAuto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let id = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      setProgress((prev) => (prev + dt * 0.085) % 1);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Infinite Z-axis corridor · Move cursor to steer camera
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Fly"}</span>
        </button>
      </div>

      <div
        className="relative flex h-[500px] w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-[radial-gradient(circle_at_center,#fafafa_0%,#ffffff_72%)] sm:h-[580px] dark:bg-[radial-gradient(circle_at_center,#141419_0%,#0a0a0b_72%)]"
        style={{ perspective: "980px" }}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const nx = (e.clientX - r.left) / r.width - 0.5;
          const ny = (e.clientY - r.top) / r.height - 0.5;
          setLook({ x: nx * 16, y: -ny * 10 });
        }}
        onPointerLeave={() => setLook({ x: 0, y: 0 })}
      >
        <div
          className="relative h-0 w-0"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${look.y.toFixed(1)}deg) rotateY(${look.x.toFixed(1)}deg)`,
            transition: "transform 160ms ease-out",
          }}
        >
          {/* Subtle architectural vanishing frame rings */}
          {[0, 0.33, 0.66].map((ringOffset) => {
            const z = ((ringOffset + progress) % 1) * 1400 - 1100;
            const op = Math.max(0, 1 - Math.abs(z + 200) / 900) * 0.45;
            return (
              <div
                key={ringOffset}
                aria-hidden="true"
                className="pointer-events-none absolute -top-[210px] -left-[340px] h-[420px] w-[680px] rounded-3xl border border-neutral-200"
                style={{
                  transform: `translateZ(${z.toFixed(0)}px)`,
                  opacity: op,
                }}
              />
            );
          })}

          {images.map((image, index) => {
            const rawDepth = (index / images.length + progress) % 1; // 0 far -> 1 near
            const z = -1250 + rawDepth * 1550;
            const lane = LANE_OFFSETS[index % LANE_OFFSETS.length];
            const x = lane.x * spread.rx;
            const y = lane.y * spread.ry;
            const cardH = Math.round(spread.cardW / Math.max(image.aspectRatio, 0.72));

            let opacity = 1;
            if (rawDepth < 0.14) opacity = rawDepth / 0.14;
            else if (rawDepth > 0.86) opacity = (1 - rawDepth) / 0.14;

            return (
              <button
                key={image.id}
                type="button"
                onClick={() => onSelect(index)}
                style={{
                  width: `${spread.cardW}px`,
                  height: `${Math.min(cardH, 230)}px`,
                  marginLeft: `${-spread.cardW / 2}px`,
                  marginTop: `${-Math.min(cardH, 230) / 2}px`,
                  transform: `translate3d(${x.toFixed(0)}px, ${y.toFixed(0)}px, ${z.toFixed(0)}px)`,
                  opacity,
                  zIndex: Math.round(rawDepth * 100),
                }}
                aria-label={`Open ${image.filename} (${image.label} of ${images.length})`}
                className="group absolute overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_20px_50px_rgba(15,23,42,0.14)] ring-1 ring-neutral-200/90 transition-shadow hover:shadow-[0_28px_70px_rgba(15,23,42,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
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
                  <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums">
                    {image.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
