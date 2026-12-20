"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Pause, Play, Sparkles } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface CollidingBubblesGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface BubbleState {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  flash: number;
}

const BUBBLE_TINTS = [
  "rgba(56,189,248,0.14)",
  "rgba(167,139,250,0.14)",
  "rgba(244,114,182,0.12)",
  "rgba(52,211,153,0.12)",
  "rgba(251,191,36,0.12)",
  "rgba(96,165,250,0.14)",
];

function createInitialBubbles(
  images: GalleryImage[],
  width: number,
  height: number
): BubbleState[] {
  const isSmall = width < 640;
  const cols = isSmall ? 3 : 5;
  const baseR = isSmall ? 44 : width < 1024 ? 60 : 72;

  return images.map((img, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const rows = Math.ceil(images.length / cols);
    const r = baseR + (i % 3) * (isSmall ? 5 : 10);
    const cellW = width / cols;
    const cellH = height / rows;
    const x = Math.min(Math.max(col * cellW + cellW / 2, r + 6), width - r - 6);
    const y = Math.min(Math.max(row * cellH + cellH / 2, r + 6), height - r - 6);
    const speed = isSmall ? 62 : 92;
    const angle = ((i * 137.5) % 360) * (Math.PI / 180);

    return {
      id: img.id,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r,
      flash: 0,
    };
  });
}

export function CollidingBubblesGallery({
  images,
  onSelect,
}: CollidingBubblesGalleryProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bubbleElsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const statesRef = useRef<BubbleState[]>([]);
  const dragRef = useRef<{
    index: number;
    offsetX: number;
    offsetY: number;
    lastX: number;
    lastY: number;
    lastTime: number;
    moved: boolean;
  } | null>(null);
  const hoveredRef = useRef<number | null>(null);
  const pausedRef = useRef(false);

  const [isPaused, setIsPaused] = useState(false);
  const [collisions, setCollisions] = useState(0);
  const [stageHeight, setStageHeight] = useState(680);

  const syncDom = useCallback(() => {
    const list = statesRef.current;
    for (let i = 0; i < list.length; i++) {
      const el = bubbleElsRef.current[i];
      const b = list[i];
      if (!el || !b) continue;
      const isHovered = hoveredRef.current === i;
      const scale = isHovered ? 1.12 : 1 + b.flash * 0.08;
      el.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px, ${(b.y - b.r).toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      el.style.width = `${b.r * 2}px`;
      el.style.height = `${b.r * 2}px`;
      el.style.zIndex = isHovered ? "30" : String(10 + Math.round(b.flash * 10));
      el.style.boxShadow = b.flash > 0.12
        ? `0 0 0 ${Math.round(b.flash * 5)}px rgba(59,130,246,${(b.flash * 0.28).toFixed(2)}), inset -10px -12px 24px rgba(15,23,42,0.08), inset 10px 10px 22px rgba(255,255,255,0.95), 0 18px 36px rgba(15,23,42,0.14)`
        : `inset -10px -12px 24px rgba(15,23,42,0.08), inset 10px 10px 22px rgba(255,255,255,0.95), 0 16px 34px rgba(15,23,42,0.12)`;
    }
  }, []);

  useEffect(() => {
    pausedRef.current = isPaused;
  }, [isPaused]);

  useEffect(() => {
    const init = () => {
      if (!stageRef.current) return;
      const w = stageRef.current.clientWidth;
      const h = window.innerWidth < 640 ? 540 : 680;
      setStageHeight(h);
      statesRef.current = createInitialBubbles(images, w, h);
      syncDom();
    };
    init();
    window.addEventListener("resize", init);
    return () => window.removeEventListener("resize", init);
  }, [images, syncDom]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frameId = 0;
    let last = performance.now();
    let hitAccumulator = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.032);
      last = now;

      const stage = stageRef.current;
      const list = statesRef.current;

      if (stage && list.length > 0 && !pausedRef.current) {
        const w = stage.clientWidth;
        const h = stage.clientHeight;

        // Integrate positions & bounce off walls
        for (let i = 0; i < list.length; i++) {
          const b = list[i];
          if (dragRef.current?.index === i) continue;

          if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 2.8);

          const speedFactor = hoveredRef.current === i ? 0.15 : 1;
          b.x += b.vx * dt * speedFactor;
          b.y += b.vy * dt * speedFactor;

          if (b.x - b.r < 4) {
            b.x = b.r + 4;
            b.vx = Math.abs(b.vx);
            b.flash = 0.65;
          } else if (b.x + b.r > w - 4) {
            b.x = w - b.r - 4;
            b.vx = -Math.abs(b.vx);
            b.flash = 0.65;
          }

          if (b.y - b.r < 4) {
            b.y = b.r + 4;
            b.vy = Math.abs(b.vy);
            b.flash = 0.65;
          } else if (b.y + b.r > h - 4) {
            b.y = h - b.r - 4;
            b.vy = -Math.abs(b.vy);
            b.flash = 0.65;
          }

          // Gentle velocity floor so bubbles stay lively
          const speed = Math.hypot(b.vx, b.vy);
          if (speed < 48) {
            const mult = speed > 0.1 ? 58 / speed : 1;
            b.vx *= mult;
            b.vy *= mult;
          } else if (speed > 260) {
            b.vx *= 0.985;
            b.vy *= 0.985;
          }
        }

        // Pairwise elastic circle-circle collisions
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            const a = list[i];
            const b = list[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const dist = Math.hypot(dx, dy);
            const minDist = a.r + b.r + 4;

            if (dist < minDist && dist > 0.001) {
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = (minDist - dist) / 2;

              if (dragRef.current?.index !== i) {
                a.x -= nx * overlap;
                a.y -= ny * overlap;
              }
              if (dragRef.current?.index !== j) {
                b.x += nx * overlap;
                b.y += ny * overlap;
              }

              const rvx = b.vx - a.vx;
              const rvy = b.vy - a.vy;
              const velAlongNormal = rvx * nx + rvy * ny;

              if (velAlongNormal < 0) {
                const mA = a.r * a.r;
                const mB = b.r * b.r;
                const impulse = (-(1 + 0.98) * velAlongNormal) / (1 / mA + 1 / mB);

                if (dragRef.current?.index !== i) {
                  a.vx -= (impulse / mA) * nx;
                  a.vy -= (impulse / mA) * ny;
                }
                if (dragRef.current?.index !== j) {
                  b.vx += (impulse / mB) * nx;
                  b.vy += (impulse / mB) * ny;
                }

                a.flash = 1;
                b.flash = 1;
                hitAccumulator++;
              }
            }
          }
        }

        if (hitAccumulator > 0) {
          setCollisions((prev) => prev + hitAccumulator);
          hitAccumulator = 0;
        }
      }

      syncDom();
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [syncDom]);

  const burstImpulse = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const cx = stage.clientWidth / 2;
    const cy = stage.clientHeight / 2;
    statesRef.current.forEach((b) => {
      const dx = b.x - cx;
      const dy = b.y - cy;
      const len = Math.hypot(dx, dy) || 1;
      b.vx = (dx / len) * 210 + (Math.random() - 0.5) * 90;
      b.vy = (dy / len) * 210 + (Math.random() - 0.5) * 90;
      b.flash = 1;
    });
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Elastic 3D glass bubbles · Grab & flick any sphere to collide
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[11px] font-medium text-neutral-500 tabular-nums">
            Collisions: <strong className="text-neutral-900">{collisions}</strong>
          </span>

          <button
            type="button"
            onClick={burstImpulse}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400"
          >
            <Sparkles size={13} />
            <span>Burst</span>
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400"
          >
            {isPaused ? <Play size={13} /> : <Pause size={13} />}
            <span>{isPaused ? "Resume" : "Pause"}</span>
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        style={{ height: `${stageHeight}px` }}
        className="relative w-full overflow-hidden rounded-3xl border border-neutral-200/80 bg-[radial-gradient(circle_at_30%_20%,#f4f8ff_0%,#ffffff_55%,#fafafa_100%)] select-none dark:bg-[radial-gradient(circle_at_30%_20%,#111827_0%,#0b0d12_55%,#0a0a0b_100%)]"
      >
        {images.map((image, index) => (
          <button
            key={image.id}
            ref={(el) => {
              bubbleElsRef.current[index] = el;
            }}
            type="button"
            onMouseEnter={() => {
              hoveredRef.current = index;
            }}
            onMouseLeave={() => {
              if (hoveredRef.current === index) hoveredRef.current = null;
            }}
            onPointerDown={(e) => {
              const stageRect = stageRef.current?.getBoundingClientRect();
              const b = statesRef.current[index];
              if (!stageRect || !b) return;
              const px = e.clientX - stageRect.left;
              const py = e.clientY - stageRect.top;
              dragRef.current = {
                index,
                offsetX: b.x - px,
                offsetY: b.y - py,
                lastX: px,
                lastY: py,
                lastTime: performance.now(),
                moved: false,
              };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (dragRef.current?.index !== index || !stageRef.current) return;
              const stageRect = stageRef.current.getBoundingClientRect();
              const px = e.clientX - stageRect.left;
              const py = e.clientY - stageRect.top;
              const b = statesRef.current[index];
              if (!b) return;
              const now = performance.now();
              const dt = Math.max((now - dragRef.current.lastTime) / 1000, 0.008);
              const vx = (px - dragRef.current.lastX) / dt;
              const vy = (py - dragRef.current.lastY) / dt;
              if (Math.hypot(px - dragRef.current.lastX, py - dragRef.current.lastY) > 3) {
                dragRef.current.moved = true;
              }
              b.x = Math.min(Math.max(px + dragRef.current.offsetX, b.r + 4), stageRect.width - b.r - 4);
              b.y = Math.min(Math.max(py + dragRef.current.offsetY, b.r + 4), stageRect.height - b.r - 4);
              b.vx = Math.max(-280, Math.min(280, vx * 0.65));
              b.vy = Math.max(-280, Math.min(280, vy * 0.65));
              dragRef.current.lastX = px;
              dragRef.current.lastY = py;
              dragRef.current.lastTime = now;
            }}
            onPointerUp={() => {
              const wasDragged = dragRef.current?.moved;
              dragRef.current = null;
              if (!wasDragged) onSelect(index);
            }}
            onPointerCancel={() => {
              dragRef.current = null;
            }}
            aria-label={`Open ${image.filename} bubble`}
            style={{
              background: `radial-gradient(circle at 30% 26%, rgba(255,255,255,0.98) 0%, ${BUBBLE_TINTS[index % BUBBLE_TINTS.length]} 62%, rgba(255,255,255,0.75) 100%)`,
            }}
            className="absolute top-0 left-0 flex cursor-grab items-center justify-center overflow-hidden rounded-full border border-[#ffffff]/90 p-2.5 backdrop-blur-xs transition-colors active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          >
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              unoptimized
              draggable={false}
              className="pointer-events-none h-[84%] w-[84%] select-none object-contain drop-shadow-sm"
            />
            {/* Glossy 3D bubble specular crescent */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-[10%] left-[16%] h-[22%] w-[34%] -rotate-24 rounded-full bg-gradient-to-b from-[#ffffff]/95 to-[#ffffff]/0 blur-[1px]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[18%] bottom-[12%] h-[10%] w-[18%] rotate-24 rounded-full bg-[#ffffff]/75 blur-[2px]"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
