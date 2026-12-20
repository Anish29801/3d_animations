"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface DominoGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface Dims {
  spanX: number;
  spanZ: number;
  cardW: number;
  cardH: number;
}

const STEP = 0.14;
const FALL = 0.46;
const HOLD = 1.15;
const RISE = 0.42;
const RISE_STEP = 0.035;
const TAIL = 0.6;
const MAX_TILT = 78;

export function DominoGallery({ images, onSelect }: DominoGalleryProps) {
  const count = images.length;
  const [time, setTime] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [dims, setDims] = useState<Dims>({ spanX: 560, spanZ: 300, cardW: 118, cardH: 158 });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 360) setDims({ spanX: 212, spanZ: 150, cardW: 64, cardH: 88 });
      else if (w < 480) setDims({ spanX: 240, spanZ: 165, cardW: 68, cardH: 94 });
      else if (w < 640) setDims({ spanX: 320, spanZ: 200, cardW: 84, cardH: 112 });
      else if (w < 768) setDims({ spanX: 370, spanZ: 220, cardW: 92, cardH: 124 });
      else setDims({ spanX: 560, spanZ: 300, cardW: 118, cardH: 158 });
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
      setTime((prev) => prev + dt);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  const lastIndex = Math.max(0, count - 1);
  const cycle = lastIndex * STEP + FALL + HOLD + lastIndex * RISE_STEP + RISE + TAIL;
  const elapsed = cycle > 0 ? time % cycle : 0;
  const baselineY = dims.cardH * 0.42;
  const shadowY = dims.cardH * 0.95;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          3D domino arc · Topple in sequence, then rise
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Play"}</span>
        </button>
      </div>

      <div
        className="relative flex h-[480px] w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none sm:h-[560px]"
        style={{ perspective: "1200px" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 h-[180px] w-[86%] max-w-[720px] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.10),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.55),transparent_72%)]"
          style={{
            transform: `translate(-50%, -50%) translateY(${shadowY.toFixed(1)}px) rotateX(62deg)`,
          }}
        />

        <div
          className="relative h-0 w-0"
          style={{ transformStyle: "preserve-3d", transform: "rotateX(-6deg)" }}
        >
          {images.map((image, index) => {
            const delay = index * STEP;
            const downAt = delay + FALL;
            const holdUntil = downAt + HOLD + index * RISE_STEP;
            const upAt = holdUntil + RISE;

            let tilt = 0;
            if (elapsed >= delay && elapsed < downAt) {
              const p = (elapsed - delay) / FALL;
              tilt = MAX_TILT * p * p;
            } else if (elapsed >= downAt && elapsed < holdUntil) {
              tilt = MAX_TILT;
            } else if (elapsed >= holdUntil && elapsed < upAt) {
              const p = (elapsed - holdUntil) / RISE;
              tilt = MAX_TILT * Math.pow(1 - p, 3);
            }

            const u = count === 1 ? 0.5 : index / (count - 1);
            const arc = (u - 0.5) * Math.PI;
            const x = Math.sin(arc) * (dims.spanX / 2);
            const z = Math.cos(arc) * (dims.spanZ / 2) - dims.spanZ / 4;
            const ry = Math.sin(arc) * 28;

            return (
              <button
                key={image.id}
                type="button"
                onClick={() => onSelect(index)}
                aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                className="group absolute overflow-hidden rounded-xl bg-white p-1.5 shadow-[0_16px_34px_rgba(15,23,42,0.18)] ring-1 ring-neutral-200/85 transition-shadow hover:shadow-[0_24px_48px_rgba(15,23,42,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                style={{
                  width: dims.cardW,
                  height: dims.cardH,
                  left: -dims.cardW / 2,
                  top: -dims.cardH,
                  transformOrigin: "50% 100%",
                  transform: `translate3d(${x.toFixed(1)}px, ${baselineY.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) rotateX(${tilt.toFixed(2)}deg)`,
                  zIndex: Math.round(100 + z * 0.25),
                  willChange: "transform",
                }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-lg bg-neutral-50">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    unoptimized
                    draggable={false}
                    className="h-full w-full select-none object-cover"
                  />
                  <span className="pointer-events-none absolute top-1.5 left-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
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
