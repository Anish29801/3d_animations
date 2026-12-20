"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Expand, Pause, Play } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface FlipbookGalleryProps {
  images: GalleryImage[];
  onSelect: (index: number) => void;
}

export function FlipbookGallery({ images, onSelect }: FlipbookGalleryProps) {
  const count = images.length;
  const [page, setPage] = useState(0);
  const [flipState, setFlipState] = useState<{
    from: number;
    to: number;
    dir: 1 | -1;
  } | null>(null);
  const [isAuto, setIsAuto] = useState(true);
  const pageRef = useRef(0);
  const isFlippingRef = useRef(false);
  const flipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  const turnTo = (next: number, dir: 1 | -1) => {
    const wrapped = ((next % count) + count) % count;
    if (wrapped === pageRef.current || isFlippingRef.current) return;
    isFlippingRef.current = true;
    setFlipState({ from: pageRef.current, to: wrapped, dir });
    if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    flipTimerRef.current = window.setTimeout(() => {
      setPage(wrapped);
      pageRef.current = wrapped;
      setFlipState(null);
      isFlippingRef.current = false;
    }, 680);
  };

  useEffect(() => {
    return () => {
      if (flipTimerRef.current !== null) window.clearTimeout(flipTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isAuto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = window.setInterval(() => {
      if (!isFlippingRef.current) {
        const next = (pageRef.current + 1) % count;
        isFlippingRef.current = true;
        setFlipState({ from: pageRef.current, to: next, dir: 1 });
        flipTimerRef.current = window.setTimeout(() => {
          setPage(next);
          pageRef.current = next;
          setFlipState(null);
          isFlippingRef.current = false;
        }, 680);
      }
    }, 3000);

    return () => window.clearInterval(timer);
  }, [isAuto, count]);

  const currentImg = images[page];
  const prevImg = images[(page - 1 + count) % count];
  const nextDisplay = flipState ? images[flipState.to] : currentImg;

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col items-center px-4 pb-16 sm:px-6 lg:px-8">
      <div className="mb-5 flex w-full flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          Centered 3D artbook spread · Click right page to expand or turn
        </p>
        <button
          type="button"
          onClick={() => setIsAuto((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-1.5 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400 hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
        >
          {isAuto ? <Pause size={13} /> : <Play size={13} />}
          <span>{isAuto ? "Pause" : "Auto-flip"}</span>
        </button>
      </div>

      {/* Desktop Open Two-Page Spread */}
      <div
        className="relative hidden h-[470px] w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-[radial-gradient(circle_at_center,#f5f5f6_0%,#ffffff_76%)] dark:bg-[radial-gradient(circle_at_center,#15151a_0%,#0a0a0b_76%)] md:flex"
        style={{ perspective: "1800px" }}
      >
        <div
          className="relative flex h-[390px] w-[660px] rounded-2xl shadow-[0_32px_75px_rgba(15,23,42,0.14)] ring-1 ring-neutral-200/90 lg:h-[410px] lg:w-[740px]"
          style={{ transformStyle: "preserve-3d" }}
        >
          {/* Base Left Page (Previous item editorial sheet) */}
          <div className="relative flex h-full w-1/2 flex-col justify-between overflow-hidden rounded-l-2xl border-r border-neutral-200/80 bg-gradient-to-l from-neutral-50 to-white p-7">
            <div className="flex items-center justify-between text-[11px] font-medium tracking-wider text-neutral-400 uppercase">
              <span>Previous Plate</span>
              <span className="tabular-nums">{prevImg.label} / {String(count).padStart(2, "0")}</span>
            </div>

            <div className="flex flex-1 flex-col items-center justify-center py-4">
              <div className="relative h-44 w-44 overflow-hidden rounded-2xl bg-white p-2 shadow-sm ring-1 ring-neutral-200/70">
                <Image
                  src={prevImg.src}
                  alt={prevImg.alt}
                  width={prevImg.width}
                  height={prevImg.height}
                  unoptimized
                  className="h-full w-full object-contain opacity-90"
                />
              </div>
              <p className="mt-4 text-sm font-semibold text-neutral-900">
                {prevImg.filename}
              </p>
              <p className="mt-0.5 text-xs text-neutral-400">
                {prevImg.alt}
              </p>
            </div>

            <div className="flex items-center justify-between border-t border-neutral-100 pt-3 text-[11px] text-neutral-400">
              <span>Studio Edition</span>
              <button
                type="button"
                onClick={() => turnTo(page - 1, -1)}
                className="font-medium text-neutral-700 hover:text-neutral-950"
              >
                ← Turn back
              </button>
            </div>
          </div>

          {/* Base Right Page (Underlying destination when flipping forward) */}
          <button
            type="button"
            onClick={() => onSelect(flipState?.dir === 1 ? flipState.to : page)}
            className="group relative flex h-full w-1/2 flex-col justify-between overflow-hidden rounded-r-2xl bg-white p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-neutral-900"
            aria-label={`Open full view of ${nextDisplay.filename}`}
          >
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-400">
              <span className="tabular-nums text-neutral-900">
                Plate {nextDisplay.label}
              </span>
              <span className="inline-flex items-center gap-1 opacity-70 group-hover:opacity-100">
                <Expand size={12} />
                Expand
              </span>
            </div>

            <div className="relative flex flex-1 items-center justify-center py-3">
              <Image
                src={nextDisplay.src}
                alt={nextDisplay.alt}
                width={nextDisplay.width}
                height={nextDisplay.height}
                unoptimized
                className="max-h-[270px] w-auto max-w-full rounded-xl object-contain transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex items-center justify-between border-t border-neutral-100 pt-3 text-xs font-medium">
              <span className="text-neutral-900">{nextDisplay.filename}</span>
              <span className="text-neutral-400 tabular-nums">
                {String(count).padStart(2, "0")} plates
              </span>
            </div>
          </button>

          {/* Realistic center spine crease shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/[0.08] to-transparent"
          />

          {/* Actively Flipping 3D Sheet (only mounted while turning — ZERO Z-fighting!) */}
          <AnimatePresence>
            {flipState && (
              <motion.div
                key={`${flipState.from}-${flipState.to}-${flipState.dir}`}
                initial={{ rotateY: flipState.dir === 1 ? 0 : -180 }}
                animate={{ rotateY: flipState.dir === 1 ? -180 : 0 }}
                transition={{ duration: 0.68, ease: [0.32, 0.04, 0.24, 1] }}
                style={{
                  transformOrigin: "left center",
                  transformStyle: "preserve-3d",
                  left: "50%",
                }}
                className="pointer-events-none absolute inset-y-0 z-40 w-1/2"
              >
                {/* Front face (visible when angle < 90deg) */}
                <div
                  style={{ backfaceVisibility: "hidden" }}
                  className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-r-2xl border border-neutral-200 bg-white p-6 shadow-xl"
                >
                  <div className="text-[11px] font-medium text-neutral-900 tabular-nums">
                    Plate {(flipState.dir === 1 ? images[flipState.from] : images[flipState.to]).label}
                  </div>
                  <div className="flex flex-1 items-center justify-center py-3">
                    <Image
                      src={(flipState.dir === 1 ? images[flipState.from] : images[flipState.to]).src}
                      alt=""
                      width={1000}
                      height={1000}
                      unoptimized
                      className="max-h-[270px] w-auto max-w-full rounded-xl object-contain"
                    />
                  </div>
                  <div className="border-t border-neutral-100 pt-3 text-xs font-medium text-neutral-900">
                    {(flipState.dir === 1 ? images[flipState.from] : images[flipState.to]).filename}
                  </div>
                </div>

                {/* Back face (visible when angle > 90deg) */}
                <div
                  style={{
                    transform: "rotateY(180deg)",
                    backfaceVisibility: "hidden",
                  }}
                  className="absolute inset-0 flex flex-col items-center justify-center overflow-hidden rounded-l-2xl border border-neutral-200 bg-gradient-to-l from-neutral-50 to-white p-7 shadow-xl"
                >
                  <div className="relative h-44 w-44 overflow-hidden rounded-2xl bg-white p-2 shadow-sm ring-1 ring-neutral-200/70">
                    <Image
                      src={(flipState.dir === 1 ? images[flipState.from] : images[flipState.to]).src}
                      alt=""
                      width={1000}
                      height={1000}
                      unoptimized
                      className="h-full w-full object-contain opacity-90"
                    />
                  </div>
                  <p className="mt-4 text-sm font-semibold text-neutral-900">
                    {(flipState.dir === 1 ? images[flipState.from] : images[flipState.to]).filename}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Clean 3D Card Flip (never clips off left edge) */}
      <div
        className="relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-3xl border border-neutral-200/80 bg-[radial-gradient(circle_at_center,#f5f5f6_0%,#ffffff_76%)] dark:bg-[radial-gradient(circle_at_center,#15151a_0%,#0a0a0b_76%)] p-4 md:hidden"
        style={{ perspective: "1200px" }}
      >
        <AnimatePresence mode="wait">
          <motion.button
            key={currentImg.id}
            type="button"
            onClick={() => onSelect(page)}
            initial={{ rotateY: 55, opacity: 0, scale: 0.94 }}
            animate={{ rotateY: 0, opacity: 1, scale: 1 }}
            exit={{ rotateY: -55, opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-[340px] w-full max-w-[300px] flex-col justify-between rounded-2xl border border-neutral-200 bg-white p-4 shadow-[0_20px_48px_rgba(15,23,42,0.14)]"
          >
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-400">
              <span className="tabular-nums text-neutral-900">Plate {currentImg.label}</span>
              <Expand size={12} />
            </div>
            <div className="flex flex-1 items-center justify-center py-2">
              <Image
                src={currentImg.src}
                alt={currentImg.alt}
                width={currentImg.width}
                height={currentImg.height}
                unoptimized
                className="max-h-[220px] w-auto max-w-full object-contain"
              />
            </div>
            <div className="border-t border-neutral-100 pt-2.5 text-xs font-semibold text-neutral-900">
              {currentImg.filename}
            </div>
          </motion.button>
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={() => turnTo(page - 1, -1)}
          aria-label="Previous page"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          type="button"
          onClick={() => onSelect(page)}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-xs font-medium text-neutral-700 shadow-xs transition hover:border-neutral-400"
        >
          <span className="tabular-nums text-neutral-950">
            {currentImg.label} / {String(count).padStart(2, "0")}
          </span>
          <span className="h-3 w-px bg-neutral-200" aria-hidden="true" />
          <span>{currentImg.filename}</span>
          <Expand size={12} className="text-neutral-400" />
        </button>

        <button
          type="button"
          onClick={() => turnTo(page + 1, 1)}
          aria-label="Next page"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-xs transition hover:border-neutral-400"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="no-scrollbar mt-4 flex max-w-full items-center gap-1.5 overflow-x-auto px-2 py-1">
        {images.map((image, idx) => (
          <button
            key={image.id}
            type="button"
            onClick={() => {
              if (idx !== page) turnTo(idx, idx > page ? 1 : -1);
            }}
            aria-label={`Turn to page ${image.label}`}
            className={`h-2 rounded-full transition-all ${
              idx === page
                ? "w-6 bg-neutral-900"
                : "w-2 bg-neutral-300 hover:bg-neutral-500"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
