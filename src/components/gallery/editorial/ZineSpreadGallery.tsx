"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface ZineSpreadGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function ZineSpreadGallery({ images, onSelect }: ZineSpreadGalleryProps) {
  const count = images.length;
  const spreadCount = Math.max(1, Math.ceil(count / 2));

  const [spread, setSpread] = useState(0);
  const [isAuto, setIsAuto] = useState(true);

  useEffect(() => {
    if (!isAuto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setSpread((prev) => (prev + 1) % spreadCount);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isAuto, spreadCount]);

  const goTo = (index: number) => setSpread(((index % spreadCount) + spreadCount) % spreadCount);
  const next = () => goTo(spread + 1);
  const prev = () => goTo(spread - 1);

  if (count === 0) return null;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Editorial zine spread · Flat spreads turn every 4.2 seconds
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((wasAuto) => !wasAuto)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Resume"}</span>
        </button>
      </div>

      <div className="overflow-hidden rounded-3xl border border-neutral-200/80 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.08)]">
        <motion.div
          className="flex"
          animate={{ x: `${-spread * 100}%` }}
          initial={false}
          transition={{ type: "spring", stiffness: 210, damping: 30 }}
        >
          {Array.from({ length: spreadCount }, (_, s) => {
            const aIdx = s * 2;
            const a = images[aIdx];
            if (!a) return null;

            const hasB = s * 2 + 1 < count;
            const bIdx = hasB ? s * 2 + 1 : null;
            const b = bIdx !== null ? images[bIdx] : null;
            const isCurrent = s === spread;
            const flip = s % 2 === 1;

            return (
              <div key={s} aria-hidden={!isCurrent} className="w-full shrink-0">
                <article
                  aria-roledescription="slide"
                  aria-label={`Spread ${s + 1} of ${spreadCount}`}
                  className="grid bg-white lg:grid-cols-2"
                >
                  {/* Plate page — framed product image */}
                  <button
                    type="button"
                    tabIndex={isCurrent ? 0 : -1}
                    onClick={() => onSelect(aIdx)}
                    aria-label={`Open ${a.filename} (${a.label} of ${count})`}
                    className={`group relative block w-full bg-neutral-100 p-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:p-4 ${
                      flip ? "lg:order-2" : "lg:order-1"
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-neutral-100">
                      <Image
                        src={a.src}
                        alt={a.alt}
                        width={a.width}
                        height={a.height}
                        unoptimized
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      />
                      <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold text-neutral-900 uppercase tracking-[0.14em] tabular-nums shadow-xs">
                        {a.label}
                      </span>
                      <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                        Plate 01
                      </span>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 px-1">
                      <span className="font-serif text-sm text-neutral-500 italic">
                        Plate {a.label} — {a.filename}
                      </span>
                      <span className="hidden text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase sm:block">
                        {a.orientation} · {a.width} × {a.height}
                      </span>
                    </div>
                  </button>

                  {/* Story page — editorial typography + second figure */}
                  <div
                    className={`flex flex-col gap-5 border-t border-neutral-200 bg-white p-5 sm:p-8 lg:border-t-0 lg:p-10 ${
                      flip ? "lg:order-1 lg:border-r" : "lg:order-2 lg:border-l"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
                      <span>
                        Spread {String(s + 1).padStart(2, "0")} /{" "}
                        {String(spreadCount).padStart(2, "0")}
                      </span>
                      <span>{hasB ? "Two studies" : "Single study"}</span>
                    </div>

                    <div>
                      <h3 className="font-serif text-3xl leading-[1.05] font-bold tracking-tight text-neutral-950 sm:text-4xl lg:text-[44px]">
                        {a.filename}
                      </h3>
                      {b && (
                        <p className="mt-2 font-serif text-xl leading-tight text-neutral-500 italic sm:text-2xl">
                          &amp; {b.filename}
                        </p>
                      )}
                    </div>

                    <p className="max-w-prose text-sm leading-relaxed text-neutral-500">
                      {a.alt} — a {a.orientation} study from the {count}-piece archive, framed at{" "}
                      {a.width} × {a.height}
                      {b
                        ? ` and set beside ${b.filename}, its ${b.orientation} companion from the same edit`
                        : ""}
                      .
                    </p>

                    {b && bIdx !== null && (
                      <button
                        type="button"
                        tabIndex={isCurrent ? 0 : -1}
                        onClick={() => onSelect(bIdx)}
                        aria-label={`Open ${b.filename} (${b.label} of ${count})`}
                        className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                      >
                        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-neutral-100">
                          <Image
                            src={b.src}
                            alt={b.alt}
                            width={b.width}
                            height={b.height}
                            unoptimized
                            draggable={false}
                            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
                          <span className="truncate">Fig. 02 · {b.filename}</span>
                          <span className="shrink-0 tabular-nums">{b.label}</span>
                        </div>
                      </button>
                    )}

                    <div className="mt-auto flex items-end justify-between border-t border-neutral-200 pt-4">
                      <span className="text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
                        Gallery Studio Zine
                      </span>
                      <span className="font-serif text-base text-neutral-400 italic">
                        Folio {String(s * 2 + 1).padStart(2, "0")} —{" "}
                        {String(Math.min(count, s * 2 + 2)).padStart(2, "0")}
                      </span>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </motion.div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={prev}
          aria-label="Previous spread"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <ChevronLeft size={18} />
        </button>

        <div className="flex items-center gap-1.5">
          {Array.from({ length: spreadCount }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Go to spread ${i + 1}`}
              aria-current={i === spread ? "true" : undefined}
              className={`h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                i === spread ? "w-6 bg-neutral-900" : "w-2 bg-neutral-300 hover:bg-neutral-500"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={next}
          aria-label="Next spread"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          <ChevronRight size={18} />
        </button>

        <span className="ml-1 text-[11px] font-medium text-neutral-400 tabular-nums">
          {String(spread + 1).padStart(2, "0")} / {String(spreadCount).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
