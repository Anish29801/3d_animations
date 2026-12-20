# Gallery Studio architecture & plan

## Purpose

Provide a clean light/dark studio showcasing **22 distinct, continuously animated
product gallery styles** powered by live CDN product photography (`cdn.dummyjson.com`),
with instant browsing via a searchable **left sidebar navbar** and a moon/sun theme toggle.

## Structure

- **Editorial (6):** Masonry Waterfall, Dual-Row Marquee, Accordion Filmstrip, Bento Magazine, Spotlight Filmstrip, Contact Sheet.
- **3D Motion (11):** Coverflow, Orbit Ring, Helix Spiral, Gallery Tunnel, Prism Cube, Flipbook Deck (centered 2-page spread), Wave Plane, Ferris Wheel, Origami Screen, Colliding Bubbles (elastic physics), Rising Bubbles (bottom-to-top stream with breeze).
- **Mouse Interactive (5):** Polaroid Scatter, Cursor Drift Wall (`2D Wall` & `Row Drift`), Magnetic Tilt Grid, Spotlight Lens, Fisheye Dock.

## Shared experience

- Sticky desktop **left sidebar** (`258px`) listing all 22 styles grouped by category, with a **live search box** (filters by name, category, or description; `Esc` or `×` clears).
- Mobile/tablet slide-over left drawer containing the same search input and full 22-style list.
- Shared frosted **Lightbox** (`←`, `→`, `Esc`, dot indicators, product label, dimensions).
- **Light / dark theme toggle** (moon/sun icon) in the desktop sidebar header, mobile header, and mobile drawer; applies `.dark` on `<html>`, persists in `localStorage`, and defaults to the OS color scheme without flash.
- Full `prefers-reduced-motion: reduce` support across CSS keyframes and JS animation loops.

## Assets

- Primary image source: 14 verified `https://cdn.dummyjson.com/product-images/` WebP product photos (`HTTP 200`).
- Local `img/` and `public/img/` directories are unreferenced by the app and remain on disk pending explicit user confirmation before irreversible deletion (non-Git directory).
