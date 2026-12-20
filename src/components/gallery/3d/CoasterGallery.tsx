"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface CoasterGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface Dims {
  rx: number;
  rz: number;
  hy: number;
  cardW: number;
  cardH: number;
  tieW: number;
}

interface TrackPoint {
  x: number;
  y: number;
  z: number;
  yawDeg: number;
}

const TRACK_COUNT = 56;

const NARROW_DIMS: Dims = { rx: 94, rz: 64, hy: 24, cardW: 60, cardH: 78, tieW: 14 };
const MOBILE_DIMS: Dims = { rx: 122, rz: 82, hy: 30, cardW: 70, cardH: 90, tieW: 16 };
const SMALL_DIMS: Dims = { rx: 160, rz: 105, hy: 38, cardW: 82, cardH: 108, tieW: 18 };
const TABLET_DIMS: Dims = { rx: 195, rz: 125, hy: 44, cardW: 92, cardH: 118, tieW: 20 };
const DESKTOP_DIMS: Dims = { rx: 330, rz: 180, hy: 58, cardW: 122, cardH: 156, tieW: 26 };

/** Closed oval rail with two hills. Returns the point plus the tangent yaw. */
function trackPoint(uRad: number, dims: Dims): TrackPoint {
  const x = Math.cos(uRad) * dims.rx;
  const z = Math.sin(uRad) * dims.rz;
  const y = -Math.sin(uRad * 2) * dims.hy - Math.cos(uRad) * dims.hy * 0.25;
  const dxdu = -Math.sin(uRad) * dims.rx;
  const dzdu = Math.cos(uRad) * dims.rz;
  const yawDeg = (Math.atan2(dxdu, dzdu) * 180) / Math.PI;
  return { x, y, z, yawDeg };
}

export function CoasterGallery({ images, onSelect }: CoasterGalleryProps) {
  const count = images.length;
  const [phase, setPhase] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [dims, setDims] = useState<Dims>(DESKTOP_DIMS);

  const dragRef = useRef({ active: false, startX: 0, startPhase: 0, moved: false });

  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      if (w < 360) setDims(NARROW_DIMS);
      else if (w < 480) setDims(MOBILE_DIMS);
      else if (w < 640) setDims(SMALL_DIMS);
      // Below ~1120px the sidebar leaves too little stage for the desktop oval.
      else if (w < 1120) setDims(TABLET_DIMS);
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
      if (!dragRef.current.active) {
        setPhase((prev) => prev + dt * 22);
      }
      id = requestAnimationFrame(tick);
    };
    id = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(id);
  }, [isAuto]);

  const trackLift = dims.cardH * 0.3;

  // The rail is static: 56 sleepers only need rebuilding when the rig resizes.
  const sleepers = useMemo(() => {
    return Array.from({ length: TRACK_COUNT }, (_, k) => {
      const point = trackPoint((k / TRACK_COUNT) * Math.PI * 2, dims);
      return {
        key: k,
        transform: `translate3d(${point.x.toFixed(1)}px, ${(point.y + trackLift).toFixed(1)}px, ${point.z.toFixed(1)}px) rotateY(${point.yawDeg.toFixed(1)}deg)`,
      };
    });
  }, [dims, trackLift]);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Looping 3D coaster rail · Drag to scrub the loop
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
        className="relative flex h-[480px] w-full cursor-grab touch-pan-y items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none active:cursor-grabbing sm:h-[560px]"
        style={{ perspective: "1200px" }}
        onPointerDown={(e) => {
          dragRef.current = { active: true, startX: e.clientX, startPhase: phase, moved: false };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.startX;
          if (Math.abs(dx) > 5) dragRef.current.moved = true;
          setPhase(dragRef.current.startPhase + dx * 0.35);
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
          style={{ transformStyle: "preserve-3d", transform: "rotateX(-5deg)" }}
        >
          {sleepers.map((sleeper) => (
            <div
              key={sleeper.key}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-[3px] rounded-full bg-neutral-400/60"
              style={{
                width: `${dims.tieW}px`,
                marginLeft: `${-dims.tieW / 2}px`,
                marginTop: "-1.5px",
                transform: sleeper.transform,
                zIndex: 1,
              }}
            />
          ))}

          {images.map((image, index) => {
            const uRad = ((phase + (index / count) * 360) * Math.PI) / 180;
            const point = trackPoint(uRad, dims);
            const depthNorm = Math.min(1, Math.max(0, (point.z + dims.rz) / (dims.rz * 2)));
            const scale = 0.74 + depthNorm * 0.34;
            const opacity = 0.28 + depthNorm * 0.72;
            const bank = -Math.sin(uRad * 2 + 0.4) * 8;
            const cardYaw = point.yawDeg * 0.25;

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
                  transform: `translate3d(${point.x.toFixed(1)}px, ${(point.y - 6).toFixed(1)}px, ${point.z.toFixed(1)}px) scale(${scale.toFixed(3)}) rotateY(${cardYaw.toFixed(1)}deg) rotateZ(${bank.toFixed(2)}deg)`,
                  opacity,
                  zIndex: Math.round(40 + depthNorm * 100),
                }}
                aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                className="group absolute overflow-hidden rounded-2xl bg-white p-1.5 shadow-[0_18px_40px_rgba(15,23,42,0.16)] ring-1 ring-neutral-200/85 transition-shadow hover:shadow-[0_26px_58px_rgba(15,23,42,0.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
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
