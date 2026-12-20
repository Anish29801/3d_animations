"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { GalleryImage } from "@/types/gallery";

interface LightboxProps {
  images: GalleryImage[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function Lightbox({
  images,
  activeIndex,
  onClose,
  onNavigate,
}: LightboxProps) {
  const isOpen = activeIndex !== null;
  const activeImage = activeIndex !== null ? images[activeIndex] : null;

  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowRight") {
        onNavigate((activeIndex + 1) % images.length);
      } else if (event.key === "ArrowLeft") {
        onNavigate((activeIndex - 1 + images.length) % images.length);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, images.length, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {isOpen && activeImage && activeIndex !== null && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-white/94 p-4 backdrop-blur-xl sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label={`Image viewer: ${activeImage.label} of ${images.length}`}
        >
          <div className="pointer-events-none absolute top-4 right-4 left-4 z-10 flex items-center justify-between sm:top-6 sm:right-6 sm:left-6">
            <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-neutral-200 bg-white/90 px-4 py-2 text-xs font-medium text-neutral-700 shadow-sm backdrop-blur">
              <span className="tabular-nums text-neutral-950">
                {activeImage.label} / {String(images.length).padStart(2, "0")}
              </span>
              <span className="h-3 w-px bg-neutral-200" aria-hidden="true" />
              <span className="hidden text-neutral-500 sm:inline">
                {activeImage.filename}
              </span>
              <span className="hidden h-3 w-px bg-neutral-200 md:inline-block" aria-hidden="true" />
              <span className="hidden tabular-nums text-neutral-400 md:inline">
                {activeImage.width} × {activeImage.height}
              </span>
            </div>

            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onClose();
              }}
              aria-label="Close lightbox"
              className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white/90 text-neutral-800 shadow-sm transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            >
              <X size={18} />
            </button>
          </div>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onNavigate((activeIndex - 1 + images.length) % images.length);
            }}
            aria-label="Previous image"
            className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white/90 text-neutral-800 shadow-sm transition hover:scale-105 hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:left-6"
          >
            <ChevronLeft size={20} />
          </button>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeImage.id}
              className="relative flex max-h-[82vh] max-w-[82vw] items-center justify-center"
              initial={{ opacity: 0, scale: 0.94, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -6 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
              onClick={(event) => event.stopPropagation()}
            >
              <Image
                src={activeImage.src}
                alt={activeImage.alt}
                width={activeImage.width}
                height={activeImage.height}
                unoptimized
                priority
                className="max-h-[82vh] w-auto max-w-[82vw] rounded-2xl object-contain shadow-[0_28px_80px_rgba(15,23,42,0.14)] ring-1 ring-neutral-200/80"
              />
            </motion.div>
          </AnimatePresence>

          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onNavigate((activeIndex + 1) % images.length);
            }}
            aria-label="Next image"
            className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-neutral-200 bg-white/90 text-neutral-800 shadow-sm transition hover:scale-105 hover:border-neutral-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:right-6"
          >
            <ChevronRight size={20} />
          </button>

          <div
            className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-neutral-200 bg-white/90 px-3 py-2 shadow-sm backdrop-blur sm:bottom-6"
            onClick={(event) => event.stopPropagation()}
          >
            {images.map((image, idx) => (
              <button
                key={image.id}
                type="button"
                onClick={() => onNavigate(idx)}
                aria-label={`View image ${image.label}`}
                aria-current={idx === activeIndex ? "true" : undefined}
                className={`h-2 rounded-full transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                  idx === activeIndex
                    ? "w-6 bg-neutral-900"
                    : "w-2 bg-neutral-300 hover:bg-neutral-500"
                }`}
              />
            ))}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
