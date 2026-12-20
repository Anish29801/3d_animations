"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronDown, ChevronUp, Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface WheelGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function WheelGallery({ images, onSelect }: WheelGalleryProps) {
  const count = images.length;
  const angleStep = 360 / count;

  const [angle, setAngle] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [radius, setRadius] = useState(260);

  const dragRef = useRef({ active: false, startY: 0, startAngle: 0, moved: false });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 480) setRadius(175);
      else if (w < 768) setRadius(215);
      else setRadius(255);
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
        setAngle((prev) => prev - dt * 12);
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  const frontIndex = ((Math.round(-angle / angleStep) % count) + count) % count;
  const frontImage = images[frontIndex];

  const stepBy = (dir: -1 | 1) => {
    setAngle((prev) => Math.round(prev / angleStep) * angleStep + dir * angleStep);
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex w-full flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Vertical 3D Ferris wheel · Every frame stays upright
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
        className="relative flex h-[500px] w-full cursor-grab items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none active:cursor-grabbing sm:h-[580px]"
        style={{ perspective: "1300px" }}
        onPointerDown={(e) => {
          dragRef.current = { active: true, startY: e.clientY, startAngle: angle, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dy = e.clientY - dragRef.current.startY;
          if (Math.abs(dy) > 5) dragRef.current.moved = true;
          setAngle(dragRef.current.startAngle - dy * 0.3);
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
          style={{ transformStyle: "preserve-3d" }}
        >
          {images.map((image, index) => {
            const thetaDeg = angle + index * angleStep;
            const thetaRad = (thetaDeg * Math.PI) / 180;
            const y = Math.sin(thetaRad) * radius;
            const z = Math.cos(thetaRad) * radius;
            const depthNorm = (z + radius) / (radius * 2);
            const isFront = index === frontIndex;
            const scale = 0.56 + depthNorm * 0.52;
            const opacity = 0.25 + depthNorm * 0.75;

            return (
              <button
                key={image.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragRef.current.moved) return;
                  if (isFront) onSelect(index);
                  else {
                    const target = -index * angleStep;
                    setAngle((prev) => prev + (((target - prev + 540) % 360) - 180));
                  }
                }}
                style={{
                  transform: `translate3d(0, ${y.toFixed(1)}px, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`,
                  opacity,
                  zIndex: Math.round(depthNorm * 100),
                }}
                aria-label={isFront ? `Open ${image.filename}` : `Bring ${image.filename} forward`}
                className={`group absolute -top-[90px] -left-[120px] h-[180px] w-[240px] overflow-hidden rounded-2xl bg-white p-2 shadow-[0_22px_52px_rgba(15,23,42,0.14)] ring-1 sm:-top-[105px] sm:-left-[155px] sm:h-[210px] sm:w-[310px] ${
                  isFront ? "ring-neutral-400" : "ring-neutral-200/85"
                } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-xl bg-neutral-50">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    unoptimized
                    draggable={false}
                    className="h-full w-full select-none object-contain"
                  />
                  <span className="pointer-events-none absolute top-2 left-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                    {image.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label="Rotate wheel up"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400"
        >
          <ChevronUp size={18} />
        </button>
        <button
          type="button"
          onClick={() => onSelect(frontIndex)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400"
        >
          <span className="tabular-nums text-neutral-950">
            {frontImage.label} / {String(count).padStart(2, "0")}
          </span>
          <span className="h-3 w-px bg-neutral-200" aria-hidden="true" />
          <span>{frontImage.filename}</span>
          <Expand size={12} className="text-neutral-400" />
        </button>
        <button
          type="button"
          onClick={() => stepBy(-1)}
          aria-label="Rotate wheel down"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400"
        >
          <ChevronDown size={18} />
        </button>
      </div>
    </div>
  );
}
