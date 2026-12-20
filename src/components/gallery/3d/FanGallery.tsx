"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface FanGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface FanDims {
  cardW: number;
  cardH: number;
  spreadBase: number;
  spreadAmp: number;
}

const DESKTOP_DIMS: FanDims = { cardW: 98, cardH: 188, spreadBase: 64, spreadAmp: 24 };

export function FanGallery({ images, onSelect }: FanGalleryProps) {
  const count = images.length;

  const [t, setT] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [dims, setDims] = useState<FanDims>(DESKTOP_DIMS);

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 480) setDims({ cardW: 60, cardH: 112, spreadBase: 48, spreadAmp: 18 });
      else if (w < 768) setDims({ cardW: 82, cardH: 152, spreadBase: 62, spreadAmp: 24 });
      else setDims(DESKTOP_DIMS);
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
      setT((prev) => prev + dt);
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  const spread = dims.spreadBase + Math.sin(t * 0.95) * dims.spreadAmp;
  const tiltX = -12 + Math.cos(t * 0.38) * 2;
  const tiltY = Math.sin(t * 0.42) * 11;
  const swayZ = Math.sin(t * 0.55) * 4.5;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Folding 3D fan · Opening and closing on a loop
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Wave"}</span>
        </button>
      </div>

      <div
        className="relative h-[500px] w-full overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none sm:h-[600px]"
        style={{ perspective: "1300px" }}
      >
        <div
          className="absolute bottom-[15%] left-1/2 h-0 w-0"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(2)}deg) rotateZ(${swayZ.toFixed(2)}deg)`,
          }}
        >
          {images.map((image, i) => {
            const angle = -spread + (count === 1 ? 0 : (i / (count - 1)) * 2 * spread);

            return (
              <div
                key={image.id}
                className="absolute"
                style={{
                  width: dims.cardW,
                  height: dims.cardH,
                  left: -dims.cardW / 2,
                  bottom: 0,
                  transformOrigin: "50% 100%",
                  transform: `rotate(${angle.toFixed(2)}deg) translateZ(${(i * 0.4).toFixed(2)}px)`,
                  zIndex: i,
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelect(i)}
                  aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl bg-white p-1.5 text-left shadow-[0_16px_36px_rgba(15,23,42,0.16)] ring-1 ring-neutral-200/85 transition-shadow hover:shadow-[0_24px_52px_rgba(15,23,42,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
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
                    <span className="pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                      {image.label}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-4 -top-4 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-[0_6px_18px_rgba(15,23,42,0.22)]"
            style={{ zIndex: count + 5, transform: "translateZ(8px)" }}
          >
            <span className="h-3.5 w-3.5 rounded-full bg-neutral-900" />
          </div>
        </div>
      </div>
    </div>
  );
}
