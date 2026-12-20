"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface CubeGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function CubeGallery({ images, onSelect }: CubeGalleryProps) {
  const [rot, setRot] = useState({ x: -12, y: -24 });
  const [isAuto, setIsAuto] = useState(true);
  const [baseIndex, setBaseIndex] = useState(0);
  const [cubeSize, setCubeSize] = useState(300);

  const dragRef = useRef({ active: false, startX: 0, startY: 0, rx: 0, ry: 0, moved: false });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 480) setCubeSize(200);
      else if (w < 768) setCubeSize(260);
      else setCubeSize(320);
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
        setRot((prev) => ({
          x: -12 + Math.sin(now / 2600) * 18,
          y: prev.y + dt * 24,
        }));
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  // Cycle face assignments smoothly every 6 seconds so all 14 images rotate onto the cube
  useEffect(() => {
    if (!isAuto) return;
    const timer = window.setInterval(() => {
      setBaseIndex((prev) => (prev + 1) % images.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isAuto, images.length]);

  const half = cubeSize / 2;
  const faces = [
    { name: "front", transform: `translateZ(${half}px)` },
    { name: "right", transform: `rotateY(90deg) translateZ(${half}px)` },
    { name: "back", transform: `rotateY(180deg) translateZ(${half}px)` },
    { name: "left", transform: `rotateY(-90deg) translateZ(${half}px)` },
    { name: "top", transform: `rotateX(90deg) translateZ(${half}px)` },
    { name: "bottom", transform: `rotateX(-90deg) translateZ(${half}px)` },
  ];

  const activeImage = images[baseIndex];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex w-full flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Drag in any direction to tumble cube · Cycles all 14 images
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
        className="relative flex h-[430px] w-full cursor-grab items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-[radial-gradient(circle_at_center,#f8f8f9_0%,#ffffff_70%)] select-none active:cursor-grabbing sm:h-[520px] dark:bg-[radial-gradient(circle_at_center,#15151a_0%,#0a0a0b_70%)]"
        style={{ perspective: "1200px" }}
        onPointerDown={(e) => {
          dragRef.current = {
            active: true,
            startX: e.clientX,
            startY: e.clientY,
            rx: rot.x,
            ry: rot.y,
            moved: false,
          };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.startX;
          const dy = e.clientY - dragRef.current.startY;
          if (Math.abs(dx) > 5 || Math.abs(dy) > 5) dragRef.current.moved = true;
          setRot({
            x: Math.max(-75, Math.min(75, dragRef.current.rx - dy * 0.45)),
            y: dragRef.current.ry + dx * 0.45,
          });
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
      >
        <div
          className="relative"
          style={{
            width: `${cubeSize}px`,
            height: `${cubeSize}px`,
            transformStyle: "preserve-3d",
            transform: `translateZ(-${half}px) rotateX(${rot.x.toFixed(1)}deg) rotateY(${rot.y.toFixed(1)}deg)`,
          }}
        >
          {faces.map((face, faceIdx) => {
            const imgIndex = (baseIndex + faceIdx) % images.length;
            const image = images[imgIndex];

            return (
              <button
                key={face.name}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  if (dragRef.current.moved) return;
                  onSelect(imgIndex);
                }}
                style={{
                  transform: face.transform,
                  backfaceVisibility: "visible",
                }}
                aria-label={`Open ${image.filename} on ${face.name} face`}
                className="group absolute inset-0 overflow-hidden rounded-3xl border border-neutral-200 bg-white p-2.5 shadow-[inset_0_0_24px_rgba(15,23,42,0.04)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
              >
                <div className="relative h-full w-full overflow-hidden rounded-2xl bg-neutral-50">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    unoptimized
                    draggable={false}
                    className="h-full w-full select-none object-contain"
                  />
                  <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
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
          onClick={() => setBaseIndex((prev) => (prev - 1 + images.length) % images.length)}
          aria-label="Previous face set"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={() => onSelect(baseIndex)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400"
        >
          <span className="tabular-nums text-neutral-950">
            {activeImage.label} / {String(images.length).padStart(2, "0")}
          </span>
          <span className="h-3 w-px bg-neutral-200" aria-hidden="true" />
          <span>{activeImage.filename}</span>
          <Expand size={12} className="text-neutral-400" />
        </button>
        <button
          type="button"
          onClick={() => setBaseIndex((prev) => (prev + 1) % images.length)}
          aria-label="Next face set"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="no-scrollbar mt-4 flex max-w-full items-center gap-1.5 overflow-x-auto px-2 py-2">
        {images.map((image, idx) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setBaseIndex(idx)}
            aria-label={`Load ${image.filename} onto front face`}
            className={`relative h-10 w-10 shrink-0 overflow-hidden rounded-lg transition-all ${
              idx === baseIndex
                ? "scale-108 ring-2 ring-neutral-900"
                : "opacity-55 ring-1 ring-neutral-200 hover:opacity-100"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              unoptimized
              className="h-full w-full object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
