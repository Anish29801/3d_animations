"use client";

import { useState } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Box, LayoutGrid, Menu, MousePointerClick, Search, X } from "lucide-react";
import { GALLERY_IMAGES, GALLERY_STYLES } from "@/data/gallery";
import type { GalleryCategory, GalleryStyleId } from "@/types/gallery";
import { CollidingBubblesGallery } from "./3d/CollidingBubblesGallery";
import { CoasterGallery } from "./3d/CoasterGallery";
import { CubeGallery } from "./3d/CubeGallery";
import { DioramaGallery } from "./3d/DioramaGallery";
import { DominoGallery } from "./3d/DominoGallery";
import { FanGallery } from "./3d/FanGallery";
import { FlipbookGallery } from "./3d/FlipbookGallery";
import { GlobeGallery } from "./3d/GlobeGallery";
import { HelixGallery } from "./3d/HelixGallery";
import { KineticMobileGallery } from "./3d/KineticMobileGallery";
import { OrigamiGallery } from "./3d/OrigamiGallery";
import { RisingBubblesGallery } from "./3d/RisingBubblesGallery";
import { StackGallery } from "./3d/StackGallery";
import { TunnelGallery } from "./3d/TunnelGallery";
import { WaveGallery } from "./3d/WaveGallery";
import { WheelGallery } from "./3d/WheelGallery";
import { AccordionGallery } from "./AccordionGallery";
import { CoverflowGallery } from "./CoverflowGallery";
import { CursorGallery } from "./CursorGallery";
import { BentoGallery } from "./editorial/BentoGallery";
import { ContactSheetGallery } from "./editorial/ContactSheetGallery";
import { FrontPageGallery } from "./editorial/FrontPageGallery";
import { IndexListGallery } from "./editorial/IndexListGallery";
import { SpotlightGallery } from "./editorial/SpotlightGallery";
import { SplitFlapGallery } from "./editorial/SplitFlapGallery";
import { ZineSpreadGallery } from "./editorial/ZineSpreadGallery";
import { ConstellationGallery } from "./interactive/ConstellationGallery";
import { FisheyeDockGallery } from "./interactive/FisheyeDockGallery";
import { LoupeGallery } from "./interactive/LoupeGallery";
import { MagneticGallery } from "./interactive/MagneticGallery";
import { RippleGridGallery } from "./interactive/RippleGridGallery";
import { SpotlightCursorGallery } from "./interactive/SpotlightCursorGallery";
import { Lightbox } from "./Lightbox";
import { MarqueeGallery } from "./MarqueeGallery";
import { MasonryGallery } from "./MasonryGallery";
import { OrbitGallery } from "./OrbitGallery";
import { ScatterGallery } from "./ScatterGallery";
import { ThemeToggle } from "./ThemeToggle";

type RealCategory = Exclude<GalleryCategory, "all">;

const GROUPS: {
  id: RealCategory;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: "editorial", label: "Editorial", icon: LayoutGrid },
  { id: "3d", label: "3D Motion", icon: Box },
  { id: "interactive", label: "Mouse Interactive", icon: MousePointerClick },
];

const CATEGORY_LABEL: Record<RealCategory, string> = {
  editorial: "Editorial",
  "3d": "3D",
  interactive: "Interactive",
};

export function GalleryShowcase() {
  const [activeStyle, setActiveStyle] = useState<GalleryStyleId>("masonry");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const currentMeta =
    GALLERY_STYLES.find((style) => style.id === activeStyle) ?? GALLERY_STYLES[0];
  const activeIdxInList = GALLERY_STYLES.findIndex((s) => s.id === activeStyle);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredStyles = normalizedQuery
    ? GALLERY_STYLES.filter(
        (style) =>
          style.name.toLowerCase().includes(normalizedQuery) ||
          style.shortName.toLowerCase().includes(normalizedQuery) ||
          style.category.toLowerCase().includes(normalizedQuery) ||
          style.description.toLowerCase().includes(normalizedQuery)
      )
    : GALLERY_STYLES;

  const handleSelectStyle = (id: GalleryStyleId) => {
    setActiveStyle(id);
    setMobileMenuOpen(false);
  };

  const renderSearchBox = () => (
    <div className="relative mt-3">
      <Search
        size={13}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400"
        aria-hidden="true"
      />
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && searchQuery) {
            setSearchQuery("");
          }
        }}
        placeholder="Search animations..."
        aria-label="Search animations"
        className="w-full rounded-xl border border-neutral-200 bg-neutral-50 py-1.5 pr-8 pl-8 text-xs text-neutral-900 placeholder:text-neutral-400 transition focus:border-neutral-400 focus:bg-white focus:outline-none"
      />
      {searchQuery && (
        <button
          type="button"
          onClick={() => setSearchQuery("")}
          aria-label="Clear search"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-0.5 text-neutral-400 hover:bg-neutral-200/70 hover:text-neutral-700"
        >
          <X size={12} />
        </button>
      )}
    </div>
  );

  const renderNavList = (layoutScope: string) => {
    if (filteredStyles.length === 0) {
      return (
        <div className="px-5 py-8 text-center">
          <p className="text-xs font-medium text-neutral-500">
            No matching animations
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="mt-2.5 rounded-full border border-neutral-200 bg-white px-3 py-1 text-[11px] font-medium text-neutral-700 hover:border-neutral-400"
          >
            Reset search
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-5 px-3 py-4">
        {GROUPS.map((group) => {
          const Icon = group.icon;
          const items = filteredStyles.filter((s) => s.category === group.id);
          if (items.length === 0) return null;

          return (
            <div key={group.id}>
              <div className="mb-1.5 flex items-center justify-between px-2.5 text-[10px] font-semibold tracking-[0.12em] text-neutral-400 uppercase">
                <span className="inline-flex items-center gap-1.5">
                  <Icon size={12} />
                  {group.label}
                </span>
                <span className="tabular-nums">{items.length}</span>
              </div>

              <div className="space-y-0.5">
                {items.map((style) => {
                  const isActive = style.id === activeStyle;
                  const number = String(
                    GALLERY_STYLES.findIndex((s) => s.id === style.id) + 1
                  ).padStart(2, "0");

                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => handleSelectStyle(style.id)}
                      aria-pressed={isActive}
                      className={`relative flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 ${
                        isActive
                          ? "text-white"
                          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={`activeSidebarPill-${layoutScope}`}
                          transition={{
                            type: "spring",
                            stiffness: 380,
                            damping: 32,
                          }}
                          className="absolute inset-0 rounded-xl bg-neutral-900 shadow-xs"
                        />
                      )}
                      <span
                        className={`relative z-10 text-[10px] font-semibold tabular-nums ${
                          isActive ? "text-white/60" : "text-neutral-400"
                        }`}
                      >
                        {number}
                      </span>
                      <span className="relative z-10 truncate">{style.shortName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen w-full bg-white text-neutral-900">
        {/* Desktop Left Sidebar Navbar — all gallery names */}
        <aside className="sticky top-0 hidden h-screen w-[258px] shrink-0 flex-col border-r border-neutral-200/80 bg-white lg:flex">
          <div className="border-b border-neutral-100 px-5 py-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="text-base font-semibold tracking-tight text-neutral-950">
                  Gallery Studio
                </h1>
                <p className="mt-0.5 text-xs font-medium text-neutral-400 tabular-nums">
                  {GALLERY_STYLES.length} animations · {GALLERY_IMAGES.length} CDN products
                </p>
              </div>
              <ThemeToggle />
            </div>
            {renderSearchBox()}
          </div>

          <nav
            aria-label={`All ${GALLERY_STYLES.length} gallery animations`}
            className="no-scrollbar flex-1 overflow-y-auto"
          >
            {renderNavList("desktop")}
          </nav>

          <div className="border-t border-neutral-100 px-5 py-3 text-[11px] font-medium text-neutral-400">
            Click any product for lightbox
          </div>
        </aside>

        {/* Mobile / Tablet Slide-Over Left Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="fixed inset-0 z-40 flex lg:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/25 backdrop-blur-xs"
              />

              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 320, damping: 32 }}
                className="relative z-10 flex h-full w-[280px] max-w-[82vw] flex-col bg-white shadow-2xl"
              >
                <div className="border-b border-neutral-100 px-4 py-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-neutral-950">
                        All {GALLERY_STYLES.length} Animations
                      </p>
                      <p className="text-[11px] text-neutral-400 tabular-nums">
                        {GALLERY_IMAGES.length} CDN products
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <ThemeToggle />
                      <button
                        type="button"
                        onClick={() => setMobileMenuOpen(false)}
                        aria-label="Close menu"
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-700"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                  {renderSearchBox()}
                </div>

                <nav
                  aria-label="Mobile gallery animations"
                  className="no-scrollbar flex-1 overflow-y-auto"
                >
                  {renderNavList("mobile")}
                </nav>
              </motion.aside>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content Stage */}
        <div className="flex min-w-0 flex-1 flex-col bg-white">
          {/* Compact Mobile / Tablet Header */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-neutral-100 bg-white/92 px-4 py-3 backdrop-blur-xl lg:hidden">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={`Open all ${GALLERY_STYLES.length} animations menu`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-xs"
            >
              <Menu size={15} />
              <span>Animations</span>
            </button>

            <div className="min-w-0 flex-1 truncate text-right">
              <span className="text-xs font-semibold text-neutral-950">
                {currentMeta.shortName}
              </span>
              <span className="ml-2 text-[11px] text-neutral-400 tabular-nums">
                {String(activeIdxInList + 1).padStart(2, "0")}/{GALLERY_STYLES.length}
              </span>
            </div>

            <ThemeToggle />
          </header>

          <main className="w-full flex-1 pt-6 lg:pt-8">
            <div className="mx-auto mb-6 flex max-w-7xl flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-end sm:px-6 lg:px-8">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-neutral-500 uppercase tabular-nums">
                  {String(activeIdxInList + 1).padStart(2, "0")} /{" "}
                  {GALLERY_STYLES.length} · {CATEGORY_LABEL[currentMeta.category]}
                </span>
                <h2 className="text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
                  {currentMeta.name}
                </h2>
              </div>
              <p className="text-sm text-neutral-500">{currentMeta.description}</p>
            </div>

            <AnimatePresence mode="wait">
              <motion.section
                key={activeStyle}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                aria-label={currentMeta.name}
              >
                {/* Editorial (10) */}
                {activeStyle === "masonry" && (
                  <MasonryGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "marquee" && (
                  <MarqueeGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "accordion" && (
                  <AccordionGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "bento" && (
                  <BentoGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "spotlight" && (
                  <SpotlightGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "contact" && (
                  <ContactSheetGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "index" && (
                  <IndexListGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "frontpage" && (
                  <FrontPageGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "splitflap" && (
                  <SplitFlapGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "zine" && (
                  <ZineSpreadGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}

                {/* 3D (18) */}
                {activeStyle === "coverflow" && (
                  <CoverflowGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "orbit" && (
                  <OrbitGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "helix" && (
                  <HelixGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "tunnel" && (
                  <TunnelGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "cube" && (
                  <CubeGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "flipbook" && (
                  <FlipbookGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "wave" && (
                  <WaveGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "wheel" && (
                  <WheelGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "accordion3d" && (
                  <OrigamiGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "bubbles" && (
                  <CollidingBubblesGallery
                    images={GALLERY_IMAGES}
                    onSelect={setLightboxIndex}
                  />
                )}
                {activeStyle === "rising-bubbles" && (
                  <RisingBubblesGallery
                    images={GALLERY_IMAGES}
                    onSelect={setLightboxIndex}
                  />
                )}
                {activeStyle === "globe" && (
                  <GlobeGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "stack" && (
                  <StackGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "kinetic" && (
                  <KineticMobileGallery
                    images={GALLERY_IMAGES}
                    onSelect={setLightboxIndex}
                  />
                )}
                {activeStyle === "domino" && (
                  <DominoGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "coaster" && (
                  <CoasterGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "fan" && (
                  <FanGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "diorama" && (
                  <DioramaGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}

                {/* Interactive (8) */}
                {activeStyle === "scatter" && (
                  <ScatterGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "cursor" && (
                  <CursorGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "magnetic" && (
                  <MagneticGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "spotlight-cursor" && (
                  <SpotlightCursorGallery
                    images={GALLERY_IMAGES}
                    onSelect={setLightboxIndex}
                  />
                )}
                {activeStyle === "fisheye" && (
                  <FisheyeDockGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "ripple" && (
                  <RippleGridGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "loupe" && (
                  <LoupeGallery images={GALLERY_IMAGES} onSelect={setLightboxIndex} />
                )}
                {activeStyle === "constellation" && (
                  <ConstellationGallery
                    images={GALLERY_IMAGES}
                    onSelect={setLightboxIndex}
                  />
                )}
              </motion.section>
            </AnimatePresence>
          </main>
        </div>

        <Lightbox
          images={GALLERY_IMAGES}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
        />
      </div>
    </MotionConfig>
  );
}
