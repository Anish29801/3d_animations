"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface FrontPageGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

const ROLL_MS = 4000;
const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function FrontPageGallery({ images, onSelect }: FrontPageGalleryProps) {
  const [edition, setEdition] = useState(0);
  const [isAuto, setIsAuto] = useState(true);

  const count = images.length;

  useEffect(() => {
    if (!isAuto || count === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      setEdition((prev) => (prev + 1) % count);
    }, ROLL_MS);
    return () => window.clearInterval(timer);
  }, [isAuto, count]);

  if (count === 0) return null;

  const leadIndex = edition;
  const lead = images[leadIndex];

  const sideStories = [1, 2, 3].map((step) => {
    const idx = (edition + step) % count;
    return { idx, image: images[idx], step };
  });

  const alsoStories = [4, 5, 6, 7].map((step) => {
    const idx = (edition + step) % count;
    return { idx, image: images[idx], step };
  });

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Newspaper front page · A new edition every few seconds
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

      <article className="relative overflow-hidden rounded-3xl border border-neutral-200 bg-white p-5 text-neutral-900 shadow-[0_24px_60px_rgba(15,23,42,0.08)] sm:p-8 lg:p-10">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-neutral-100" aria-hidden="true">
          {isAuto && (
            <motion.span
              key={edition}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: ROLL_MS / 1000, ease: "linear" }}
              className="block h-full w-full origin-left bg-neutral-900"
            />
          )}
        </div>

        {/* Masthead */}
        <div className="flex items-center justify-between gap-3 border-b-2 border-neutral-900 pb-3">
          <span className="text-[10px] leading-tight font-semibold tracking-[0.2em] text-neutral-500 uppercase">
            Vol. {String(edition + 1).padStart(2, "0")}
            <br />
            No. {lead.label}
          </span>
          <h3 className="text-center font-serif text-2xl font-black tracking-tight text-neutral-950 sm:text-4xl lg:text-5xl">
            The Gallery Studio
          </h3>
          <span className="text-right text-[10px] leading-tight font-semibold tracking-[0.2em] text-neutral-500 uppercase">
            Late
            <br />
            Edition
          </span>
        </div>

        {/* Dateline */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 py-2 text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
          <span>All the products fit to print</span>
          <span className="tabular-nums">
            {count} Stories · {lead.orientation} lead
          </span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-8">
          {/* Lead story */}
          <button
            type="button"
            onClick={() => onSelect(leadIndex)}
            className="group block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            aria-label={`Open lead story: ${lead.filename}`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={lead.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: EASE_OUT }}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-neutral-100">
                  <Image
                    src={lead.src}
                    alt={lead.alt}
                    width={lead.width}
                    height={lead.height}
                    unoptimized
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold tracking-[0.14em] text-neutral-900 uppercase shadow-xs">
                    Lead Story
                  </span>
                  <span className="pointer-events-none absolute right-3 bottom-3 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-neutral-900 tabular-nums shadow-xs">
                    {lead.label}
                  </span>
                </div>

                <p className="mt-4 text-[10px] font-semibold tracking-[0.18em] text-neutral-400 uppercase">
                  Selected Product · {lead.orientation}
                </p>
                <p className="mt-1 font-serif text-3xl leading-[1.05] font-bold tracking-tight text-neutral-950 sm:text-4xl">
                  {lead.filename}
                </p>
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-neutral-500">
                  {lead.alt} — a {lead.orientation} study from the {count}-piece archive, presented at{" "}
                  {lead.width} × {lead.height} pixels and ready for a closer look.
                </p>
                <p className="mt-3 text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
                  By the Gallery Studio Desk
                </p>
              </motion.div>
            </AnimatePresence>
          </button>

          {/* Inside this edition */}
          <div className="flex flex-col gap-4 border-t border-neutral-200 pt-4 lg:border-t-0 lg:border-l lg:border-neutral-200 lg:pt-0 lg:pl-7">
            <p className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] text-neutral-950 uppercase">
              Inside This Edition{" "}
              <span className="text-neutral-400 tabular-nums">
                {String(Math.max(0, count - 1)).padStart(2, "0")} more
              </span>
            </p>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={edition}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.26, ease: EASE_OUT }}
                className="flex flex-col gap-4"
              >
                {sideStories.map(({ idx, image, step }) => (
                  <button
                    key={`${idx}-${step}`}
                    type="button"
                    onClick={() => onSelect(idx)}
                    aria-label={`Open ${image.filename}`}
                    className="group flex items-start gap-3 border-b border-neutral-200 pb-4 text-left last:border-b-0 last:pb-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                  >
                    <span className="relative block h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100">
                      <Image
                        src={image.src}
                        alt=""
                        width={image.width}
                        height={image.height}
                        unoptimized
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[9px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
                        Dispatch 0{step + 1}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block font-serif text-base leading-snug font-semibold text-neutral-950 decoration-neutral-400 underline-offset-4 group-hover:underline">
                        {image.filename}
                      </span>
                      <span className="mt-0.5 line-clamp-1 block text-[11px] text-neutral-400">
                        {image.alt}
                      </span>
                    </span>
                  </button>
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="mt-auto flex items-center gap-3 border-t border-neutral-200 pt-4">
              <span className="hidden shrink-0 text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase sm:block">
                Also in this issue
              </span>
              <div className="flex flex-1 items-center justify-end gap-2">
                {alsoStories.map(({ idx, image, step }) => (
                  <button
                    key={`${idx}-${step}`}
                    type="button"
                    onClick={() => onSelect(idx)}
                    aria-label={`Open ${image.filename}`}
                    className="relative block h-10 w-10 overflow-hidden rounded-lg bg-neutral-100 ring-1 ring-neutral-200 transition hover:ring-2 hover:ring-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                  >
                    <Image
                      src={image.src}
                      alt=""
                      width={image.width}
                      height={image.height}
                      unoptimized
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-5 flex items-center justify-between border-t-2 border-neutral-900 pt-2 text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase">
          <span>Gallery Studio Daily</span>
          <span className="tabular-nums">
            Page 1 · Edition {String(edition + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
        </div>
      </article>
    </div>
  );
}
