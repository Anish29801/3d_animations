# Gallery Studio

A Next.js App Router showcase featuring **36 continuously animated product gallery
styles** on a clean light (`#ffffff`) or dark (`#0a0a0b`) studio canvas, with a
**searchable left sidebar navbar** listing all 36 animations grouped by **Editorial (10)**,
**3D Motion (18)**, and **Mouse Interactive (8)**. Product images load directly from
`cdn.dummyjson.com`.

Use the **moon / sun toggle** in the sidebar header (and mobile header/drawer) to switch
themes. The choice persists in `localStorage` (`gallery-studio-theme`), with the OS color
scheme used as the default until the first toggle.

## All 36 Gallery Styles

### Editorial (10)
1. **Masonry Waterfall** — natural-ratio waterfall with continuous ambient float.
2. **Dual-Row Marquee** — infinite counter-scrolling ribbons with hover pause.
3. **Accordion Filmstrip** — two expanding strips with auto-wave and hover hold.
4. **Bento Magazine** — asymmetric 12-column Swiss spread with sweeping highlight.
5. **Spotlight Filmstrip** — Ken Burns hero stage with hairline progress bar and contact rail.
6. **Contact Sheet** — numbered light-table matrix with scan pulse and sorting.
7. **Index List** — serif index rows with a sticky preview pane and sweeping highlight cursor.
8. **Front Page** — turning newspaper front page with rotating lead stories and edition progress.
9. **Split-Flap Board** — departure board of mechanical split-flap tiles flipping on a timer.
10. **Zine Spread** — open two-page zine spreads that slide and flip like a printed booklet.

### 3D Motion (18)
11. **3D Coverflow** — perspective depth carousel with swipe, arrows, and auto-play.
12. **3D Orbit Ring** — rotating cylindrical ring with drag inertia and vertical tilt.
13. **3D Helix Spiral** — ascending DNA spiral rotating in depth with drag spin.
14. **3D Gallery Tunnel** — infinite perspective Z-corridor with mouse-look steering.
15. **3D Prism Cube** — floating 6-face architectural cube cycling all 14 products.
16. **3D Flipbook Deck** — centered two-page studio artbook turning crisp 3D pages.
17. **3D Wave Plane** — tilted isometric grid rippling with a traveling Z-depth wave.
18. **3D Ferris Wheel** — vertical rotating drum keeping every frame upright.
19. **3D Origami Screen** — hinged zig-zag folding screen flattening on focus.
20. **3D Colliding Bubbles** — glossy glass spheres with elastic collision physics, drag/flick, and burst.
21. **3D Rising Bubbles** — translucent 3D bubbles rising from bottom to top with cursor breeze.
22. **3D Product Globe** — Fibonacci sphere of billboarded product cards you can spin in depth.
23. **3D Stack Shuffle** — spring-loaded deck dealing and shuffling its front card on repeat.
24. **3D Kinetic Mobile** — Calder-style hanging tiers that sway gently and tilt with the pointer.
25. **3D Domino Run** — arc of standing cards toppling in sequence and rising back up.
26. **3D Coaster Rail** — cards riding a banked oval track past static sleepers; drag to scrub.
27. **3D Folding Fan** — hinged hand-fan blades opening and closing in a rhythmic flutter.
28. **3D Depth Diorama** — layered parallax shadow-box moving the subject through six planes.

### Mouse Interactive (8)
29. **Polaroid Scatter** — draggable framed deck morphing between scatter, stack, and grid.
30. **Cursor Drift Wall** — spring-damped parallax canvas (**2D Wall** & **Row Drift**).
31. **Magnetic Tilt Grid** — real-time 3D cursor tilt, magnetic pull, and specular gloss.
32. **Spotlight Lens** — muted monochrome wall lit by a full-color spotlight beam.
33. **Fisheye Dock** — elastic Gaussian bell-curve magnification wave strip.
34. **Ripple Grid** — calm tile wall where cursor movement sends soft waves across the grid.
35. **Magnifier Loupe** — optical loupe that glides over the grid magnifying products under the lens.
36. **Constellation Drift** — drifting medallions linked by live constellation lines that follow your cursor.

## Run & Verify

```powershell
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Health check:
[http://localhost:3000/api/health](http://localhost:3000/api/health).

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

## Project map

```text
src/
├── app/
│   ├── api/health/route.ts
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/gallery/
│   ├── 3d/                    # 16 3D motion & bubble galleries
│   ├── editorial/             # 7 Bento, Spotlight, Contact Sheet, Index, Front Page, Split-Flap, Zine galleries
│   ├── interactive/           # 6 Magnetic, Spotlight Lens, Fisheye Dock, Ripple Grid, Loupe, Constellation galleries
│   ├── AccordionGallery.tsx
│   ├── CoverflowGallery.tsx
│   ├── CursorGallery.tsx
│   ├── GalleryShowcase.tsx    # Searchable left sidebar + mobile drawer + lightbox host
│   ├── ThemeToggle.tsx        # Moon/sun light–dark theme toggle with persistence
│   ├── Lightbox.tsx
│   ├── MarqueeGallery.tsx
│   ├── MasonryGallery.tsx
│   ├── OrbitGallery.tsx
│   └── ScatterGallery.tsx
├── data/gallery.ts            # 14 CDN product URLs & 36 gallery definitions
├── types/
│   ├── api.ts
│   └── gallery.ts
└── utils/axiosInstance.ts
```

## Dependencies

- Next.js 16, React 19, TypeScript, Tailwind CSS v4
- `framer-motion` — spring physics, transitions, `layoutId` indicators, drag gestures
- `lucide-react` — UI icons
- `axios`, `three` — pre-existing dependencies retained in `package.json`
