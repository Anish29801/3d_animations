# Gallery Studio

A Next.js App Router showcase featuring **22 continuously animated product gallery
styles** on a clean light (`#ffffff`) or dark (`#0a0a0b`) studio canvas, with a
**searchable left sidebar navbar** listing all 22 animations grouped by **Editorial (6)**,
**3D Motion (11)**, and **Mouse Interactive (5)**. Product images load directly from
`cdn.dummyjson.com`.

Use the **moon / sun toggle** in the sidebar header (and mobile header/drawer) to switch
themes. The choice persists in `localStorage` (`gallery-studio-theme`), with the OS color
scheme used as the default until the first toggle.

## All 22 Gallery Styles

### Editorial (6)
1. **Masonry Waterfall** — natural-ratio waterfall with continuous ambient float.
2. **Dual-Row Marquee** — infinite counter-scrolling ribbons with hover pause.
3. **Accordion Filmstrip** — two expanding strips with auto-wave and hover hold.
4. **Bento Magazine** — asymmetric 12-column Swiss spread with sweeping highlight.
5. **Spotlight Filmstrip** — Ken Burns hero stage with hairline progress bar and contact rail.
6. **Contact Sheet** — numbered light-table matrix with scan pulse and sorting.

### 3D Motion (11)
7. **3D Coverflow** — perspective depth carousel with swipe, arrows, and auto-play.
8. **3D Orbit Ring** — rotating cylindrical ring with drag inertia and vertical tilt.
9. **3D Helix Spiral** — ascending DNA spiral rotating in depth with drag spin.
10. **3D Gallery Tunnel** — infinite perspective Z-corridor with mouse-look steering.
11. **3D Prism Cube** — floating 6-face architectural cube cycling all 14 products.
12. **3D Flipbook Deck** — centered two-page studio artbook turning crisp 3D pages.
13. **3D Wave Plane** — tilted isometric grid rippling with a traveling Z-depth wave.
14. **3D Ferris Wheel** — vertical rotating drum keeping every frame upright.
15. **3D Origami Screen** — hinged zig-zag folding screen flattening on focus.
16. **3D Colliding Bubbles** — glossy glass spheres with elastic collision physics, drag/flick, and burst.
17. **3D Rising Bubbles** — translucent 3D bubbles rising from bottom to top with cursor breeze.

### Mouse Interactive (5)
18. **Polaroid Scatter** — draggable framed deck morphing between scatter, stack, and grid.
19. **Cursor Drift Wall** — spring-damped parallax canvas (**2D Wall** & **Row Drift**).
20. **Magnetic Tilt Grid** — real-time 3D cursor tilt, magnetic pull, and specular gloss.
21. **Spotlight Lens** — muted monochrome wall lit by a full-color spotlight beam.
22. **Fisheye Dock** — elastic Gaussian bell-curve magnification wave strip.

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
│   ├── 3d/                    # 9 3D motion & bubble galleries
│   ├── editorial/             # Bento, Spotlight, Contact Sheet
│   ├── interactive/           # Magnetic, Spotlight Lens, Fisheye Dock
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
├── data/gallery.ts            # 14 CDN product URLs & 22 gallery definitions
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
