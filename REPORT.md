# Change report

## Summary

Gallery Studio evolved from a blank white Next.js template into a responsive,
white-canvas showcase of **36 continuously animated product gallery styles** powered by
live CDN product photography (`cdn.dummyjson.com`), with a **searchable left sidebar
navbar** on desktop and a slide-over drawer on mobile/tablet.

## Delivered

- **10 Editorial galleries:** Masonry Waterfall (ambient float), Dual-Row Marquee, Accordion Filmstrip (auto-wave), Bento Magazine, Spotlight Filmstrip (Ken Burns + progress), Contact Sheet (scan pulse + sort), Index List (serif rows + sticky preview pane), Front Page (turning newspaper front page with rotating leads), Split-Flap Board (mechanical split-flap tiles on a timer), Zine Spread (open two-page spreads).
- **18 3D Motion galleries:** 3D Coverflow, 3D Orbit Ring, 3D Helix Spiral, 3D Gallery Tunnel, 3D Prism Cube, 3D Flipbook Deck (rebuilt centered 2-page spread + clean mobile card flip), 3D Wave Plane, 3D Ferris Wheel, 3D Origami Screen, 3D Colliding Bubbles (elastic physics + drag/flick + burst + counter), 3D Rising Bubbles (bottom-to-top stream + speed modes + cursor breeze), 3D Product Globe (Fibonacci sphere, spin in depth), 3D Stack Shuffle (spring-loaded deck dealing front card), 3D Kinetic Mobile (Calder-style hanging tiers + pointer tilt), 3D Domino Run (arc of cards toppling and rising), 3D Coaster Rail (banked oval track + drag scrub), 3D Folding Fan (hinged blades fluttering), 3D Depth Diorama (six-plane parallax shadow-box).
- **8 Mouse-Interactive galleries:** Polaroid Scatter (auto-reshuffle, stack, grid, drag), Cursor Drift Wall (`2D Wall` & `Row Drift`), Magnetic Tilt Grid, Spotlight Lens, Fisheye Dock, Ripple Grid (cursor waves across a calm tile wall), Magnifier Loupe (optical lens magnifying tiles), Constellation Drift (drifting medallions linked by cursor-following constellation lines).
- **Navigation & Lightbox:** Left sidebar navbar with category groups and live search (name, category, description; `Esc`/`×` clear), mobile/tablet slide-over drawer, and shared frosted keyboard-accessible lightbox.
- **Light / dark theme toggle:** Moon/sun icon button in the desktop sidebar header, mobile header, and mobile drawer. Toggles `.dark` on `<html>`, persists in `localStorage` (`gallery-studio-theme`), defaults to the OS color scheme with a flash-free inline init script, and rethemes the shell, Lightbox, and all 36 galleries via inverted Tailwind neutral tokens plus explicit dark variants for literal gradients, dot grids, and glass highlights.
- **Assets:** Migrated all 14 product entries to verified `https://cdn.dummyjson.com/product-images/` WebP URLs (`HTTP 200`). Unreferenced local `img/` and `public/img/` folders were retained pending explicit deletion consent (this workspace is not a Git repository).

## Verification

- `npm run lint` — passed.
- `npx tsc --noEmit` — passed.
- `npm run build` — passed outside the sandbox (required for Google Fonts `Inter` fetch).
- **Headless Chrome CDP checks:**
  - Verified all 22 animations in left sidebar (`width: 258px`, `left: 0`) and mobile slide-over drawer.
  - Verified live search filtering in the left navbar.
  - Verified 14/14 CDN images loaded (`0` broken images, `0` failed requests, `0` console/page errors).
  - Verified `0` horizontal overflow at `1440×900`, `768×1024`, `390×844`, and `320×568`.
  - Visually inspected desktop/mobile screenshots including Flipbook Deck (resting & mid-flip), Colliding Bubbles (`Collisions: 5`), Rising Bubbles (verified `-698px` upward movement), Masonry, Bento, Magnetic, Helix, Orbit mobile, and mobile drawer.
  - **Theme toggle:** verified light → dark → reload persistence → light, `localStorage` value, `aria-pressed` and icon swap, system dark preference default, mobile header/drawer toggles with zero overflow at `390×844`, dark Lightbox, and all 22 original galleries in dark with no unintended white surfaces (`0` console errors).
  - **14-gallery expansion (36 total):** all 36 galleries at `1440×900`, `768×1024`, `390×844`, and `320×568` — `0` page overflow, `0` section overflow, `0` console errors (`144` checks). Dark pass on the 14 new galleries showed no unintended bright surfaces. Reduced-motion pass on the 14 new galleries: all static (`0` moved elements), `0` errors. Visual screenshots inspected at desktop, 320px, and dark; Constellation lines and pointer links verified (105 lines, 9 visible pair links).
  - **Responsive narrow-stage fixes:** adaptive tiers added for Product Globe (radius/card tiers), Domino Run, Coaster Rail (`<360`, `<480`, `<640`, `<1120`, desktop), Stack Shuffle (compact mode `<640`), and Folding Fan (desktop/tablet dims); card-bounds clipping check passed at `320`, `360`, `390`, `480`, `600`, `768`, `1440` (`0` problems).
