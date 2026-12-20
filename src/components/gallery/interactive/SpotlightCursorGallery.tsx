"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Flashlight } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface SpotlightCursorGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function SpotlightCursorGallery({
  images,
  onSelect,
}: SpotlightCursorGalleryProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const pointerActiveRef = useRef(false);
  const [beam, setBeam] = useState({ x: 350, y: 240, pctX: 50, pctY: 50 });
  const targetRef = useRef({ x: 350, y: 240 });

  useEffect(() => {
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    targetRef.current = { x: rect.width * 0.5, y: rect.height * 0.5 };
    setBeam({ x: rect.width * 0.5, y: rect.height * 0.5, pctX: 50, pctY: 50 });
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let id = 0;
    const start = performance.now();
    let curX = targetRef.current.x;
    let curY = targetRef.current.y;

    const tick = (now: number) => {
      if (stageRef.current) {
        const rect = stageRef.current.getBoundingClientRect();
        if (!pointerActiveRef.current) {
          const t = (now - start) / 1000;
          targetRef.current.x = rect.width * (0.5 + Math.sin(t * 0.55) * 0.36);
          targetRef.current.y = rect.height * (0.5 + Math.sin(t * 0.85) * 0.3);
        }
        curX += (targetRef.current.x - curX) * 0.14;
        curY += (targetRef.current.y - curY) * 0.14;
        setBeam({
          x: curX,
          y: curY,
          pctX: Math.round((curX / Math.max(rect.width, 1)) * 100),
          pctY: Math.round((curY / Math.max(rect.height, 1)) * 100),
        });
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, []);

  const maskValue = `radial-gradient(circle 190px at ${beam.x.toFixed(0)}px ${beam.y.toFixed(0)}px, black 0%, rgba(0,0,0,0.85) 55%, transparent 100%)`;

  const renderGrid = (colorful: boolean) => (
    <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-3 sm:gap-4 sm:p-6 md:grid-cols-5 lg:grid-cols-7">
      {images.map((image, index) => (
        <button
          key={`${colorful ? "color" : "bw"}-${image.id}`}
          type="button"
          tabIndex={colorful ? 0 : -1}
          onClick={() => onSelect(index)}
          aria-label={colorful ? `Open ${image.filename}` : undefined}
          className={`relative aspect-[3/4] overflow-hidden rounded-2xl bg-white p-1 ring-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
            colorful
              ? "shadow-[0_14px_34px_rgba(15,23,42,0.14)] ring-neutral-300"
              : "ring-neutral-200"
          }`}
        >
          <div className="relative h-full w-full overflow-hidden rounded-xl bg-neutral-100">
            <Image
              src={image.src}
              alt={colorful ? image.alt : ""}
              width={image.width}
              height={image.height}
              unoptimized
              draggable={false}
              className={`h-full w-full select-none object-cover ${
                colorful ? "" : "opacity-35 grayscale contrast-90"
              }`}
            />
          </div>
        </button>
      ))}
    </div>
  );

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-xs font-medium tracking-wide text-neutral-400 uppercase">
          <Flashlight size={13} />
          <span>Auto-sweeping beam · Move cursor to illuminate full color</span>
        </p>
        <span className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-[11px] font-medium text-neutral-500 tabular-nums">
          Beam {String(beam.pctX).padStart(2, "0")}% · {String(beam.pctY).padStart(2, "0")}%
        </span>
      </div>

      <div
        ref={stageRef}
        onPointerMove={(e) => {
          if (!stageRef.current) return;
          pointerActiveRef.current = true;
          const rect = stageRef.current.getBoundingClientRect();
          targetRef.current = {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top,
          };
        }}
        onPointerLeave={() => {
          pointerActiveRef.current = false;
        }}
        className="relative w-full overflow-hidden rounded-3xl border border-neutral-200/80 bg-neutral-50/40"
      >
        {/* Base muted monochrome layer */}
        <div aria-hidden="true">{renderGrid(false)}</div>

        {/* Full-color layer revealed cleanly through radial spotlight mask */}
        <div
          className="absolute inset-0"
          style={{
            WebkitMaskImage: maskValue,
            maskImage: maskValue,
          }}
        >
          {renderGrid(true)}
        </div>

        {/* Subtle ring around the beam */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#ffffff]/80 shadow-[0_0_60px_rgba(255,255,255,0.5)]"
          style={{
            left: `${beam.x}px`,
            top: `${beam.y}px`,
          }}
        />
      </div>
    </div>
  );
}
