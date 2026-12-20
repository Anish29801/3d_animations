"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface GlobeGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface Dims {
  radius: number;
  cardW: number;
  cardH: number;
}

// Golden angle in radians — the spacing constant of a Fibonacci sphere.
const GOLDEN_ANGLE = 2.399963229728653;

export function GlobeGallery({ images, onSelect }: GlobeGalleryProps) {
  const count = images.length;
  const [angle, setAngle] = useState(20);
  const [isAuto, setIsAuto] = useState(true);
  const [dims, setDims] = useState<Dims>({ radius: 262, cardW: 136, cardH: 170 });

  const dragRef = useRef({ active: false, startX: 0, startAngle: 0, moved: false });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 360) setDims({ radius: 102, cardW: 68, cardH: 86 });
      else if (w < 480) setDims({ radius: 120, cardW: 78, cardH: 96 });
      else if (w < 640) setDims({ radius: 150, cardW: 92, cardH: 114 });
      else if (w < 768) setDims({ radius: 185, cardW: 108, cardH: 134 });
      else setDims({ radius: 262, cardW: 136, cardH: 170 });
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
      if (!dragRef.current.active) {
        setAngle((prev) => prev + dt * 14);
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Fibonacci product globe · Drag horizontally to spin
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Spin"}</span>
        </button>
      </div>

      <div
        className="relative flex h-[520px] w-full cursor-grab items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none active:cursor-grabbing sm:h-[620px]"
        style={{ perspective: "1300px" }}
        onPointerDown={(e) => {
          dragRef.current = { active: true, startX: e.clientX, startAngle: angle, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.startX;
          if (Math.abs(dx) > 5) dragRef.current.moved = true;
          setAngle(dragRef.current.startAngle + dx * 0.45);
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
      >
        {/* Faint orbital guides — purely decorative, never intercept the pointer. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <div
            className="absolute h-[64%] w-[88%] max-w-[820px] rounded-[50%] border border-neutral-200/70 dark:border-neutral-400/20"
            style={{ transform: "rotate(-16deg)" }}
          />
          <div
            className="absolute h-[46%] w-[66%] max-w-[600px] rounded-[50%] border border-neutral-200/60 dark:border-neutral-400/15"
            style={{ transform: "rotate(12deg)" }}
          />
        </div>

        <div
          className="relative h-0 w-0"
          style={{ transformStyle: "preserve-3d", transform: "rotateX(-10deg)" }}
        >
          {images.map((image, index) => {
            // Fibonacci sphere distribution, then rotate the whole shell around Y.
            const yN = count === 1 ? 0 : 1 - (index / (count - 1)) * 2;
            const ring = Math.sqrt(Math.max(0, 1 - yN * yN));
            const theta = index * GOLDEN_ANGLE;
            const x0 = Math.cos(theta) * ring;
            const z0 = Math.sin(theta) * ring;

            const a = (angle * Math.PI) / 180;
            const x = (x0 * Math.cos(a) + z0 * Math.sin(a)) * dims.radius;
            const z = (-x0 * Math.sin(a) + z0 * Math.cos(a)) * dims.radius;
            const y = yN * dims.radius * 0.92;

            const depthNorm = Math.min(1, Math.max(0, (z + dims.radius) / (dims.radius * 2)));
            const scale = 0.55 + depthNorm * 0.55;
            const opacity = 0.25 + depthNorm * 0.75;

            return (
              <button
                key={image.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragRef.current.moved) return;
                  onSelect(index);
                }}
                style={{
                  width: dims.cardW,
                  height: dims.cardH,
                  marginLeft: -dims.cardW / 2,
                  marginTop: -dims.cardH / 2,
                  transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`,
                  opacity,
                  zIndex: Math.round(depthNorm * 100),
                }}
                aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                className="group absolute overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_18px_40px_rgba(15,23,42,0.14)] ring-1 ring-neutral-200/85 transition-shadow hover:shadow-[0_26px_60px_rgba(15,23,42,0.22)] motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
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
                  <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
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
