"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface OrbitGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function OrbitGallery({ images, onSelect }: OrbitGalleryProps) {
  const count = images.length;
  const angleStep = 360 / count;

  const [rotation, setRotation] = useState(0);
  const [tilt, setTilt] = useState(-4);
  const [isAuto, setIsAuto] = useState(true);
  const [radius, setRadius] = useState(460);

  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startRotation: number;
    moved: boolean;
    velocity: number;
    lastX: number;
    lastTime: number;
  }>({
    active: false,
    startX: 0,
    startRotation: 0,
    moved: false,
    velocity: 0,
    lastX: 0,
    lastTime: 0,
  });

  useEffect(() => {
    const updateRadius = () => {
      const width = window.innerWidth;
      if (width < 480) setRadius(235);
      else if (width < 768) setRadius(320);
      else if (width < 1024) setRadius(390);
      else setRadius(475);
    };

    updateRadius();
    window.addEventListener("resize", updateRadius);
    return () => window.removeEventListener("resize", updateRadius);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let frameId = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      const delta = Math.min((now - lastTimestamp) / 1000, 0.05);
      lastTimestamp = now;

      if (!dragRef.current.active) {
        if (Math.abs(dragRef.current.velocity) > 0.4) {
          setRotation((prev) => prev + dragRef.current.velocity * delta);
          dragRef.current.velocity *= 0.94;
        } else if (isAuto) {
          setRotation((prev) => prev - delta * 9.5);
        }
      }

      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isAuto]);

  const normalizedFrontIndex =
    ((Math.round(-rotation / angleStep) % count) + count) % count;
  const frontImage = images[normalizedFrontIndex];

  const stepBy = (dir: -1 | 1) => {
    dragRef.current.velocity = 0;
    setRotation((prev) => {
      const snapped = Math.round(prev / angleStep) * angleStep;
      return snapped + dir * angleStep;
    });
  };

  const focusIndex = (index: number) => {
    dragRef.current.velocity = 0;
    const target = -index * angleStep;
    setRotation((prev) => {
      let diff = ((target - prev + 540) % 360) - 180;
      if (diff === -180) diff = 180;
      return prev + diff;
    });
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 pb-16 sm:px-6 lg:px-8">
      <div
        className="relative flex h-[380px] w-full cursor-grab items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none active:cursor-grabbing sm:h-[460px] lg:h-[520px]"
        style={{ perspective: "1350px" }}
        onPointerDown={(event) => {
          dragRef.current = {
            active: true,
            startX: event.clientX,
            startRotation: rotation,
            moved: false,
            velocity: 0,
            lastX: event.clientX,
            lastTime: performance.now(),
          };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={(event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          const relativeY = (event.clientY - rect.top) / rect.height - 0.5;
          setTilt(-relativeY * 14);

          if (!dragRef.current.active) return;

          const dx = event.clientX - dragRef.current.startX;
          if (Math.abs(dx) > 5) dragRef.current.moved = true;

          const now = performance.now();
          const dt = Math.max((now - dragRef.current.lastTime) / 1000, 0.008);
          const stepDx = event.clientX - dragRef.current.lastX;
          dragRef.current.velocity = (stepDx * 0.24) / dt;
          dragRef.current.lastX = event.clientX;
          dragRef.current.lastTime = now;

          setRotation(dragRef.current.startRotation + dx * 0.22);
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
      >
        <div
          className="relative h-[138px] w-[100px] sm:h-[190px] sm:w-[138px] md:h-[225px] md:w-[164px] lg:h-[270px] lg:w-[202px]"
          style={{
            transformStyle: "preserve-3d",
            transform: `translateZ(-${Math.round(radius * 0.56)}px) rotateX(${tilt}deg) rotateY(${rotation}deg)`,
          }}
        >
          {images.map((image, index) => {
            const panelAngle = index * angleStep;
            const isFront = index === normalizedFrontIndex;

            return (
              <button
                key={image.id}
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  if (dragRef.current.moved) return;
                  if (isFront) {
                    onSelect(index);
                  } else {
                    focusIndex(index);
                  }
                }}
                style={{
                  transform: `rotateY(${panelAngle}deg) translateZ(${radius}px)`,
                  backfaceVisibility: "visible",
                }}
                aria-label={
                  isFront
                    ? `Open ${image.filename}`
                    : `Rotate to ${image.filename}`
                }
                className={`group absolute inset-0 overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_18px_42px_rgba(15,23,42,0.12)] ring-1 transition-[box-shadow,opacity] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                  isFront
                    ? "shadow-[0_26px_65px_rgba(15,23,42,0.2)] ring-neutral-400"
                    : "opacity-92 ring-neutral-200/80 hover:opacity-100"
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
                  <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs sm:bottom-2 sm:left-2">
                    {image.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <p className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-neutral-200/80 bg-white/85 px-3 py-1 text-[10px] font-medium text-neutral-500 backdrop-blur sm:bottom-4 sm:px-3.5 sm:text-[11px]">
          Drag horizontally to spin · Tilt with cursor
        </p>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={() => stepBy(1)}
          aria-label="Previous image in ring"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={() => onSelect(normalizedFrontIndex)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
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
          aria-label="Next image in ring"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <ChevronRight size={18} />
        </button>

        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Spin"}</span>
        </button>
      </div>
    </div>
  );
}
