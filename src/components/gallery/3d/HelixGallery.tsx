"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface HelixGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function HelixGallery({ images, onSelect }: HelixGalleryProps) {
  const count = images.length;
  const [angle, setAngle] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [dims, setDims] = useState({ radius: 290, ySpread: 310, cardW: 136, cardH: 170 });

  const dragRef = useRef({ active: false, startX: 0, startAngle: 0, moved: false });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 480) setDims({ radius: 130, ySpread: 250, cardW: 84, cardH: 104 });
      else if (w < 768) setDims({ radius: 200, ySpread: 280, cardW: 112, cardH: 138 });
      else setDims({ radius: 290, ySpread: 310, cardW: 138, cardH: 172 });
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
        setAngle((prev) => prev + dt * 22);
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
          Ascending 3D spiral · Drag horizontally to spin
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
        className="relative flex h-[540px] w-full cursor-grab items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none active:cursor-grabbing sm:h-[620px]"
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
        <div
          className="relative h-0 w-0"
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(-8deg)",
          }}
        >
          {images.map((image, index) => {
            const t = index / count;
            const thetaDeg = angle + index * (720 / count);
            const thetaRad = (thetaDeg * Math.PI) / 180;
            const x = Math.sin(thetaRad) * dims.radius;
            const z = Math.cos(thetaRad) * dims.radius;
            const yOffset =
              (((t + angle / 720) % 1) + 1) % 1;
            const y = (yOffset - 0.5) * dims.ySpread * 1.45;
            const depthNorm = (z + dims.radius) / (dims.radius * 2);
            const scale = 0.6 + depthNorm * 0.52;
            const opacity = 0.3 + depthNorm * 0.7;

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
                  width: `${dims.cardW}px`,
                  height: `${dims.cardH}px`,
                  marginLeft: `${-dims.cardW / 2}px`,
                  marginTop: `${-dims.cardH / 2}px`,
                  transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`,
                  opacity,
                  zIndex: Math.round(depthNorm * 100),
                }}
                aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                className="group absolute overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_18px_40px_rgba(15,23,42,0.14)] ring-1 ring-neutral-200/85 transition-shadow hover:shadow-[0_26px_60px_rgba(15,23,42,0.22)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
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
