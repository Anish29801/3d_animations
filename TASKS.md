# Task checklist

- [x] Reset template to a blank white (`#ffffff`) studio canvas.
- [x] Install `framer-motion` and build shared typed manifest (`src/data/gallery.ts`, `src/types/gallery.ts`) and `Lightbox`.
- [x] Build initial 7 continuously animated galleries (Masonry, Marquee, Coverflow, Scatter, Accordion, Orbit, Cursor Drift).
- [x] Expand catalog with 7 new 3D, 3 new Editorial, and 3 new Mouse-Interactive galleries (20 total).
- [x] Migrate all 14 product items to verified live CDN URLs (`https://cdn.dummyjson.com/product-images/`) and configure `next.config.ts`.
- [x] Replace top switcher with a responsive **left sidebar navbar** (desktop sticky rail + mobile/tablet slide-over drawer).
- [x] Rebuild **3D Flipbook Deck** as a centered open 2-page spread (with clean mobile single-card flip).
- [x] Add **3D Colliding Bubbles** (elastic collision physics, drag/flick, burst) and **3D Rising Bubbles** (bottom-to-top stream with breeze & speed modes) — **22 total**.
- [x] Add **live search** inside the left sidebar navbar and mobile drawer.
- [x] Update all markdown docs (`README.md`, `AGENTS.md`, `CLAUDE.md`, `PLAN.md`, `TASKS.md`, `REPORT.md`, `ai_context/README.md`).
- [x] Add light/dark theme toggle (moon/sun icon) in the sidebar, mobile header, and mobile drawer with `localStorage` persistence, OS color-scheme default, and dark-themed styling across all 22 galleries and the Lightbox.
- [x] Add 7 new 3D galleries: Product Globe, Stack Shuffle, Kinetic Mobile, Domino Run, Coaster Rail, Folding Fan, Depth Diorama.
- [x] Add 4 new Editorial galleries: Index List, Front Page, Split-Flap Board, Zine Spread.
- [x] Add 3 new Mouse-Interactive galleries: Ripple Grid, Magnifier Loupe, Constellation Drift.
- [x] Register all 14 new styles in `src/types/gallery.ts` and `src/data/gallery.ts`, wire them into `GalleryShowcase.tsx` (36 total: 10 Editorial, 18 3D, 8 Interactive).
- [x] Verify all 36 galleries (lint, typecheck, build, Playwright light/dark/reduced-motion/mobile/lightbox checks) and update docs.
- [ ] Permanently delete unreferenced `img/` and `public/img/` folders (awaiting explicit user confirmation since this folder is not a Git repository).
