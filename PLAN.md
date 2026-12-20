# Gallery Studio architecture & plan

## Purpose

Provide a clean light/dark studio showcasing **36 distinct, continuously animated
product gallery styles** powered by live CDN product photography (`cdn.dummyjson.com`),
with instant browsing via a searchable **left sidebar navbar** and a moon/sun theme toggle.

## Structure

- **Editorial (10):** Masonry Waterfall, Dual-Row Marquee, Accordion Filmstrip, Bento Magazine, Spotlight Filmstrip, Contact Sheet, Index List, Front Page, Split-Flap Board, Zine Spread.
- **3D Motion (18):** Coverflow, Orbit Ring, Helix Spiral, Gallery Tunnel, Prism Cube, Flipbook Deck (centered 2-page spread), Wave Plane, Ferris Wheel, Origami Screen, Colliding Bubbles (elastic physics), Rising Bubbles (bottom-to-top stream with breeze), Product Globe, Stack Shuffle, Kinetic Mobile, Domino Run, Coaster Rail, Folding Fan, Depth Diorama.
- **Mouse Interactive (8):** Polaroid Scatter, Cursor Drift Wall (`2D Wall` & `Row Drift`), Magnetic Tilt Grid, Spotlight Lens, Fisheye Dock, Ripple Grid, Magnifier Loupe, Constellation Drift.

## Shared experience

- Sticky desktop **left sidebar** (`258px`) listing all 36 styles grouped by category, with a **live search box** (filters by name, category, or description; `Esc` or `×` clears).
- Mobile/tablet slide-over left drawer containing the same search input and full 36-style list.
- Shared frosted **Lightbox** (`←`, `→`, `Esc`, dot indicators, product label, dimensions).
- **Light / dark theme toggle** (moon/sun icon) in the desktop sidebar header, mobile header, and mobile drawer; applies `.dark` on `<html>`, persists in `localStorage`, and defaults to the OS color scheme without flash.
- Full `prefers-reduced-motion: reduce` support across CSS keyframes and JS animation loops.

## Expansion plan (22 → 36)

1. **Batch A — 3D:** `GlobeGallery` (Product Globe), `StackGallery` (Stack Shuffle), `KineticMobileGallery` (Kinetic Mobile).
2. **Batch B — 3D:** `DominoGallery` (Domino Run), `CoasterGallery` (Coaster Rail), `FanGallery` (Folding Fan).
3. **Batch C:** `DioramaGallery` (Depth Diorama) + editorial `IndexListGallery` (Index List), `FrontPageGallery` (Front Page).
4. **Batch D:** editorial `SplitFlapGallery` (Split-Flap Board), `ZineSpreadGallery` (Zine Spread) + interactive `RippleGridGallery` (Ripple Grid).
5. **Batch E:** interactive `LoupeGallery` (Magnifier Loupe), `ConstellationGallery` (Constellation Drift).
6. **Integration:** register ids/metadata in `src/types/gallery.ts` and `src/data/gallery.ts`, wire all 14 into `GalleryShowcase.tsx`, update counts/labels.
7. **Verification:** `npm run lint`, `npx tsc --noEmit`, `npm run build`, Playwright checks for all 36 (light + dark, reduced motion, mobile 320px, lightbox, console errors), then docs.

## Assets

- Primary image source: 14 verified `https://cdn.dummyjson.com/product-images/` WebP product photos (`HTTP 200`).
- Local `img/` and `public/img/` directories are unreferenced by the app and remain on disk pending explicit user confirmation before irreversible deletion (non-Git directory).
