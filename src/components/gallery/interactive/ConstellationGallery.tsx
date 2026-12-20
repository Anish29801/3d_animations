"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Image from "next/image";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface ConstellationGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

interface MedallionSeed {
  u: number;
  v: number;
  vx: number;
  vy: number;
}

interface MedallionNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
  vx: number;
  vy: number;
  r: number;
}

interface LineSlot {
  el: SVGLineElement;
  strong: boolean;
  active: boolean;
}

interface StageSize {
  w: number;
  h: number;
}

const MAX_MEDALLIONS = 14;
const LINK_DISTANCE = 170;
const POINTER_LINK_DISTANCE = 220;
const MAGNET_RADIUS = 130;
const MAGNET_PUSH = 10;
const EDGE_PAD = 18;
const TOP_PAD = 18;
const BOTTOM_PAD = 46;
const DEFAULT_RADIUS = 32;
const SVG_NS = "http://www.w3.org/2000/svg";
const LAYOUT_SEED = 0x2f6e2b1;

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic quasi-random field: shuffle a 4x4 cell grid, then jitter
// inside each cell so medallions spread evenly without reading as a grid.
function createSeeds(count: number): MedallionSeed[] {
  const rand = mulberry32(LAYOUT_SEED);
  const cols = 4;
  const rows = 4;
  const cells = Array.from({ length: cols * rows }, (_, i) => i);

  for (let i = cells.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const swap = cells[i];
    cells[i] = cells[j];
    cells[j] = swap;
  }

  return Array.from({ length: count }, (_, index) => {
    const cell = cells[index % cells.length];
    const col = cell % cols;
    const row = Math.floor(cell / cols);
    const u = (col + 0.16 + rand() * 0.68) / cols;
    const v = (row + 0.16 + rand() * 0.68) / rows;
    const angle = rand() * Math.PI * 2;
    const speed = 11 + rand() * 14;

    return {
      u,
      v,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    };
  });
}

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function ConstellationGallery({
  images,
  onSelect,
}: ConstellationGalleryProps) {
  const count = Math.min(images.length, MAX_MEDALLIONS);
  const seeds = useMemo(() => createSeeds(count), [count]);

  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const medallionRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const pausedRef = useRef(false);
  const hoveredRef = useRef<number | null>(null);
  const reducedRef = useRef(false);
  const pointerRef = useRef({ x: 0, y: 0, inside: false });
  const sizeRef = useRef<StageSize>({ w: 0, h: 0 });
  const nodesRef = useRef<MedallionNode[]>([]);
  const drawLinesRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const svg = svgRef.current;
    if (!stage || !svg || seeds.length === 0) return;

    pointerRef.current = { x: 0, y: 0, inside: false };
    sizeRef.current = { w: 0, h: 0 };

    const nodes: MedallionNode[] = seeds.map((seed) => ({
      x: 0,
      y: 0,
      ox: 0,
      oy: 0,
      vx: seed.vx,
      vy: seed.vy,
      r: DEFAULT_RADIUS,
    }));
    nodesRef.current = nodes;

    // Imperative SVG line pools: pair links + cursor links.
    const lineSlots: LineSlot[] = [];
    const pairSlots: LineSlot[] = [];
    const pointerSlots: LineSlot[] = [];

    const createLine = (className: string) => {
      const el = document.createElementNS(SVG_NS, "line");
      el.setAttribute("class", className);
      el.setAttribute("stroke-width", "1");
      el.setAttribute("stroke-linecap", "round");
      el.setAttribute("opacity", "0");
      svg.appendChild(el);
      const slot: LineSlot = { el, strong: false, active: false };
      lineSlots.push(slot);
      return slot;
    };

    const pairCount = (seeds.length * (seeds.length - 1)) / 2;
    for (let i = 0; i < pairCount; i += 1) {
      pairSlots.push(createLine("stroke-neutral-300"));
    }
    for (let i = 0; i < seeds.length; i += 1) {
      pointerSlots.push(createLine("stroke-neutral-500"));
    }

    const boundsFor = (node: MedallionNode, w: number, h: number) => {
      const padX = node.r + EDGE_PAD;
      const minX = padX;
      const maxX = Math.max(padX, w - padX);
      const minY = node.r + TOP_PAD;
      const maxY = Math.max(minY, h - node.r - BOTTOM_PAD);
      return { minX, maxX, minY, maxY };
    };

    const applyPosition = (node: MedallionNode, index: number) => {
      const el = medallionRefs.current[index];
      if (!el) return;
      el.style.left = `${(node.x + node.ox).toFixed(2)}px`;
      el.style.top = `${(node.y + node.oy).toFixed(2)}px`;
    };

    const drawLines = () => {
      const { w, h } = sizeRef.current;
      if (w <= 1 || h <= 1) return;

      let pairsUsed = 0;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        const ax = a.x + a.ox;
        const ay = a.y + a.oy;

        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const bx = b.x + b.ox;
          const by = b.y + b.oy;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist >= LINK_DISTANCE) continue;

          const slot = pairSlots[pairsUsed];
          if (!slot) break;
          pairsUsed += 1;

          const proximity = 1 - dist / LINK_DISTANCE;
          const el = slot.el;
          el.setAttribute("x1", ax.toFixed(1));
          el.setAttribute("y1", ay.toFixed(1));
          el.setAttribute("x2", bx.toFixed(1));
          el.setAttribute("y2", by.toFixed(1));
          el.setAttribute("opacity", (0.1 + proximity * 0.6).toFixed(3));

          const strong = proximity > 0.55;
          if (strong !== slot.strong) {
            slot.strong = strong;
            el.setAttribute(
              "class",
              strong ? "stroke-neutral-400" : "stroke-neutral-300"
            );
          }
          slot.active = true;
        }
      }
      for (let i = pairsUsed; i < pairSlots.length; i += 1) {
        const slot = pairSlots[i];
        if (slot.active) {
          slot.active = false;
          slot.el.setAttribute("opacity", "0");
        }
      }

      const pointer = pointerRef.current;
      let pointerUsed = 0;
      if (pointer.inside) {
        for (let i = 0; i < nodes.length; i += 1) {
          const node = nodes[i];
          const nx = node.x + node.ox;
          const ny = node.y + node.oy;
          const dist = Math.hypot(nx - pointer.x, ny - pointer.y);
          if (dist >= POINTER_LINK_DISTANCE) continue;

          const slot = pointerSlots[pointerUsed];
          if (!slot) break;
          pointerUsed += 1;

          const proximity = 1 - dist / POINTER_LINK_DISTANCE;
          const el = slot.el;
          el.setAttribute("x1", pointer.x.toFixed(1));
          el.setAttribute("y1", pointer.y.toFixed(1));
          el.setAttribute("x2", nx.toFixed(1));
          el.setAttribute("y2", ny.toFixed(1));
          el.setAttribute("opacity", (0.08 + proximity * 0.52).toFixed(3));
          slot.active = true;
        }
      }
      for (let i = pointerUsed; i < pointerSlots.length; i += 1) {
        const slot = pointerSlots[i];
        if (slot.active) {
          slot.active = false;
          slot.el.setAttribute("opacity", "0");
        }
      }
    };
    drawLinesRef.current = drawLines;

    const layout = (reset: boolean) => {
      const rect = stage.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      const prev = sizeRef.current;
      const first = prev.w === 0 || prev.h === 0;
      const sizeChanged =
        !first && (Math.abs(prev.w - w) > 0.5 || Math.abs(prev.h - h) > 0.5);
      const drastic =
        !first &&
        (Math.abs(prev.w - w) > Math.max(96, prev.w * 0.4) ||
          Math.abs(prev.h - h) > Math.max(72, prev.h * 0.35));

      if (sizeChanged) {
        pointerRef.current.inside = false;
      }
      sizeRef.current = { w, h };
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);

      nodes.forEach((node, index) => {
        const el = medallionRefs.current[index];
        if (el && el.offsetWidth > 0) {
          node.r = el.offsetWidth / 2;
        }
        const { minX, maxX, minY, maxY } = boundsFor(node, w, h);
        const seed = seeds[index];

        if (first || reset || drastic) {
          node.x = minX + seed.u * (maxX - minX);
          node.y = minY + seed.v * (maxY - minY);
        } else {
          node.x = clamp((node.x * w) / prev.w, minX, maxX);
          node.y = clamp((node.y * h) / prev.h, minY, maxY);
        }
        node.ox = 0;
        node.oy = 0;
        applyPosition(node, index);
      });

      drawLines();
    };

    const observer = new ResizeObserver(() => {
      layout(false);
    });
    observer.observe(stage);
    layout(true);

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = mediaQuery.matches;
    reducedRef.current = reduced;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      const { w, h } = sizeRef.current;

      if (w > 1 && h > 1) {
        const pointer = pointerRef.current;
        const pausedNow = pausedRef.current;
        const hoveredIndex = hoveredRef.current;
        const ease = 1 - Math.exp(-dt * 10);

        for (let i = 0; i < nodes.length; i += 1) {
          const node = nodes[i];
          const { minX, maxX, minY, maxY } = boundsFor(node, w, h);

          // Auto drift pauses with the pill; pointer reactions keep going.
          if (!pausedNow) {
            node.x += node.vx * dt;
            node.y += node.vy * dt;
            if (node.x < minX) node.x = maxX;
            else if (node.x > maxX) node.x = minX;
            if (node.y < minY) node.y = maxY;
            else if (node.y > maxY) node.y = minY;
          }

          // Gentle cursor repulsion; the hovered medallion is spared so its
          // label never slips out from under the pointer.
          let targetX = 0;
          let targetY = 0;
          if (pointer.inside && hoveredIndex !== i) {
            const dx = node.x - pointer.x;
            const dy = node.y - pointer.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0.001 && dist < MAGNET_RADIUS) {
              const proximity = 1 - dist / MAGNET_RADIUS;
              const push = proximity * proximity * MAGNET_PUSH;
              targetX = (dx / dist) * push;
              targetY = (dy / dist) * push;
            }
          }

          node.ox += (targetX - node.ox) * ease;
          node.oy += (targetY - node.oy) * ease;
          applyPosition(node, i);
        }

        drawLines();
      }

      raf = requestAnimationFrame(tick);
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      reducedRef.current = reduced;
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduced) {
        pointerRef.current = { x: 0, y: 0, inside: false };
        layout(false);
      } else {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    mediaQuery.addEventListener("change", handleMotionChange);

    if (!reduced) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      mediaQuery.removeEventListener("change", handleMotionChange);
      observer.disconnect();
      for (const slot of lineSlots) {
        slot.el.remove();
      }
      lineSlots.length = 0;
      pairSlots.length = 0;
      pointerSlots.length = 0;
      nodesRef.current = [];
      sizeRef.current = { w: 0, h: 0 };
      drawLinesRef.current = null;
    };
  }, [seeds]);

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    pointerRef.current = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
      inside: true,
    };
    // No rAF loop under reduced motion, so refresh cursor links directly.
    if (reducedRef.current) {
      drawLinesRef.current?.();
    }
  };

  const handlePointerLeave = () => {
    pointerRef.current = { x: 0, y: 0, inside: false };
    if (reducedRef.current) {
      drawLinesRef.current?.();
    }
  };

  const handleHoverStart = (index: number) => {
    hoveredRef.current = index;
    setHovered(index);
  };

  const handleHoverEnd = (index: number) => {
    if (hoveredRef.current === index) {
      hoveredRef.current = null;
    }
    setHovered((current) => (current === index ? null : current));
  };

  const togglePaused = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
  };

  const medallions = images.slice(0, count);
  const activeHovered = hovered !== null && hovered < count ? hovered : null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
            Constellation Drift
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            Hover to pull the constellation — click any medallion to open.
          </p>
        </div>

        <button
          type="button"
          onClick={togglePaused}
          aria-label={
            paused ? "Play constellation drift" : "Pause constellation drift"
          }
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
          <span>{paused ? "Play" : "Pause"}</span>
        </button>
      </div>

      <div
        ref={stageRef}
        role="group"
        aria-label="Constellation Drift"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
        className="relative h-[420px] w-full touch-pan-y overflow-hidden rounded-2xl bg-neutral-50 ring-1 ring-neutral-900/5 select-none [--cg:50px] [--cg-b:78px] sm:h-[520px] sm:[--cg:60px] sm:[--cg-b:88px] lg:h-[560px] lg:[--cg:70px] lg:[--cg-b:98px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 text-neutral-200"
          style={{
            backgroundImage:
              "radial-gradient(currentColor 1px, transparent 1px)",
            backgroundSize: "22px 22px",
            opacity: 0.75,
            maskImage:
              "radial-gradient(ellipse at center, black 28%, transparent 94%)",
            WebkitMaskImage:
              "radial-gradient(ellipse at center, black 28%, transparent 94%)",
          }}
        />

        <svg
          ref={svgRef}
          aria-hidden="true"
          focusable="false"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full"
        />

        {medallions.map((image, index) => {
          const seed = seeds[index];
          const isHovered = activeHovered === index;
          const left = `calc(var(--cg, 50px) + ${seed.u.toFixed(4)} * (100% - 2 * var(--cg, 50px)))`;
          const top = `calc(var(--cg, 50px) + ${seed.v.toFixed(4)} * (100% - var(--cg, 50px) - var(--cg-b, 78px)))`;

          return (
            <button
              key={image.id}
              ref={(el) => {
                medallionRefs.current[index] = el;
              }}
              type="button"
              onClick={() => onSelect(index)}
              onPointerEnter={() => handleHoverStart(index)}
              onPointerLeave={() => handleHoverEnd(index)}
              onFocus={() => handleHoverStart(index)}
              onBlur={() => handleHoverEnd(index)}
              aria-label={`Open ${image.filename}`}
              style={{
                left,
                top,
                transform: "translate(-50%, -50%)",
                zIndex: isHovered ? 30 : 10,
              }}
              className="group absolute cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            >
              <span className="relative block h-16 w-16 rounded-full bg-white p-1 shadow-[0_16px_34px_-14px_rgba(15,23,42,0.45)] ring-1 ring-neutral-200/85 transition-[scale] duration-300 ease-out group-hover:scale-[1.12] group-hover:ring-neutral-300 group-focus-visible:scale-[1.12] group-focus-visible:ring-neutral-400 sm:h-[84px] sm:w-[84px] lg:h-[104px] lg:w-[104px]">
                <span className="relative block h-full w-full overflow-hidden rounded-full bg-neutral-100">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="(min-width: 1024px) 96px, (min-width: 640px) 76px, 56px"
                    unoptimized
                    draggable={false}
                    className="select-none object-cover"
                  />
                </span>
              </span>

              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-full left-1/2 mt-2.5 -translate-x-1/2 rounded-full bg-white/90 px-2.5 py-1 text-[11px] leading-none font-medium whitespace-nowrap text-neutral-900 opacity-0 shadow-xs ring-1 ring-neutral-200/70 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                {image.filename}
              </span>
            </button>
          );
        })}

        {count === 0 && (
          <p className="absolute inset-0 flex items-center justify-center text-xs font-medium text-neutral-400">
            No medallions to display.
          </p>
        )}
      </div>
    </div>
  );
}
