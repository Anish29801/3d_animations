"use client";

import {
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface DioramaGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface Layer {
  offset: number;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  rotateY: number;
  opacity: number;
  blurClass: string;
  zIndex: number;
}

const LAYERS: Layer[] = [
  { offset: 4, x: -195, y: -40, z: -360, w: 150, h: 190, rotateY: 18, opacity: 0.26, blurClass: "blur-[1.5px]", zIndex: 1 },
  { offset: 5, x: 195, y: 55, z: -330, w: 150, h: 190, rotateY: -18, opacity: 0.26, blurClass: "blur-[1.5px]", zIndex: 2 },
  { offset: 2, x: 0, y: -35, z: -230, w: 380, h: 250, rotateY: 0, opacity: 0.5, blurClass: "blur-[1px]", zIndex: 3 },
  { offset: 1, x: -175, y: 45, z: -90, w: 210, h: 260, rotateY: 14, opacity: 0.9, blurClass: "", zIndex: 4 },
  { offset: 3, x: 175, y: -45, z: -70, w: 210, h: 260, rotateY: -14, opacity: 0.92, blurClass: "", zIndex: 5 },
  { offset: 0, x: 0, y: 20, z: 130, w: 270, h: 340, rotateY: 0, opacity: 1, blurClass: "", zIndex: 6 },
];

export function DioramaGallery({ images, onSelect }: DioramaGalleryProps) {
  const count = images.length;
  const [focus, setFocus] = useState(0);
  const [isAuto, setIsAuto] = useState(true);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [t, setT] = useState(0.4);
  const [scale, setScale] = useState(1);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = (width: number) => {
      setScale(Math.min(1.32, Math.max(0.52, (width - 24) / 620)));
    };

    update(el.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry) update(entry.contentRect.width);
    });
    observer.observe(el);
    return () => observer.disconnect();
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

  useEffect(() => {
    if (!isAuto || count === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const interval = window.setInterval(() => {
      setFocus((prev) => (prev + 1) % count);
    }, 3200);
    return () => window.clearInterval(interval);
  }, [isAuto, count]);

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({
      x: Math.max(-1, Math.min(1, x)),
      y: Math.max(-1, Math.min(1, y)),
    });
  };

  const handlePointerLeave = () => setPointer({ x: 0, y: 0 });

  if (count === 0) return null;

  const ry = Math.sin(t * 0.35) * 8 + pointer.x * 8;
  const rx = Math.cos(t * 0.28) * 3 - pointer.y * 5;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Layered 3D depth diorama · Move cursor to look around
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Resume"}</span>
        </button>
      </div>

      <div
        ref={stageRef}
        role="group"
        aria-label="3D depth diorama product gallery"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative flex h-[460px] w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-gradient-to-b from-white via-neutral-50/50 to-white select-none sm:h-[580px] lg:h-[620px]"
        style={{ perspective: "1200px" }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(15,23,42,0.06),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.06),transparent_65%)]"
        />

        <div
          className="absolute top-1/2 left-1/2 h-0 w-0"
          style={{
            transformStyle: "preserve-3d",
            transform: `scale(${scale.toFixed(3)}) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`,
          }}
        >
          {LAYERS.map((layer, k) => {
            const imageIndex = (focus + layer.offset) % count;
            const image = images[imageIndex];
            const isHero = layer.offset === 0;
            const bobY = layer.y + Math.sin(t * 0.7 + k) * 5;
            const bobZ = layer.z + Math.sin(t * 0.55 + k * 1.3) * 8;

            return (
              <button
                key={layer.offset}
                type="button"
                onClick={() => onSelect(imageIndex)}
                aria-label={`Open ${image.filename} (${image.label} of ${count})`}
                style={{
                  width: layer.w,
                  height: layer.h,
                  marginLeft: -layer.w / 2,
                  marginTop: -layer.h / 2,
                  opacity: layer.opacity,
                  zIndex: layer.zIndex,
                  transformStyle: "preserve-3d",
                  transformOrigin: "center",
                  transform: `translate3d(${layer.x}px, ${bobY.toFixed(2)}px, ${bobZ.toFixed(2)}px) rotateY(${layer.rotateY}deg)`,
                }}
                className={`group absolute block overflow-hidden rounded-2xl bg-white p-2 text-left shadow-[0_22px_50px_rgba(15,23,42,0.2)] ring-1 transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                  isHero
                    ? "shadow-[0_34px_80px_rgba(15,23,42,0.28)] ring-neutral-300 hover:shadow-[0_40px_92px_rgba(15,23,42,0.34)]"
                    : "ring-neutral-200/85 hover:shadow-[0_28px_60px_rgba(15,23,42,0.26)]"
                }`}
              >
                <div className="relative h-full w-full overflow-hidden rounded-[14px] bg-neutral-50">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={image.id}
                      initial={{ opacity: 0, scale: 1.05 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0"
                    >
                      <Image
                        src={image.src}
                        alt={image.alt}
                        width={image.width}
                        height={image.height}
                        unoptimized
                        draggable={false}
                        className={`h-full w-full select-none object-cover ${layer.blurClass}`}
                      />
                    </motion.div>
                  </AnimatePresence>

                  {isHero ? (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 bg-gradient-to-t from-black/55 via-black/10 to-transparent p-3">
                      <span className="rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                        {image.label}
                      </span>
                      <span className="min-w-0 truncate text-[11px] font-medium text-[#ffffff]">
                        {image.filename}
                      </span>
                    </div>
                  ) : (
                    <span className="pointer-events-none absolute bottom-2 left-2 z-10 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                      {image.label}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
