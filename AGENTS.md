# Contribution guide

This repository is a Next.js App Router application presenting **Gallery Studio** —
36 continuously animated product galleries on a light (`#ffffff`) or dark (`#0a0a0b`)
studio canvas, toggled with the moon/sun button in the navbar.

## Code ownership

- `src/app/` owns routes, metadata, global CSS, and API route handlers (`GET /api/health`).
- `src/components/gallery/` owns the showcase shell (`GalleryShowcase.tsx`), `ThemeToggle.tsx`, shared `Lightbox.tsx`, and the 7 core galleries.
- `src/components/gallery/3d/` owns 16 3D motion galleries (`Helix`, `Tunnel`, `Cube`, `Flipbook`, `Wave`, `Wheel`, `Origami`, `CollidingBubbles`, `RisingBubbles`, `Globe`, `Stack`, `KineticMobile`, `Domino`, `Coaster`, `Fan`, `Diorama`).
- `src/components/gallery/editorial/` owns 7 editorial galleries (`Bento`, `Spotlight`, `ContactSheet`, `IndexList`, `FrontPage`, `SplitFlap`, `ZineSpread`).
- `src/components/gallery/interactive/` owns 6 mouse-interactive galleries (`Magnetic`, `SpotlightCursor`, `FisheyeDock`, `RippleGrid`, `Loupe`, `Constellation`).
- `src/data/gallery.ts` owns the 14 live CDN product images (`cdn.dummyjson.com`) and metadata for all 36 styles.
- `src/types/` owns shared TypeScript contracts (`api.ts`, `gallery.ts`).
- `src/utils/` owns reusable helpers (`axiosInstance.ts`).
- `README.md` is the canonical setup and gallery catalog guide.
- `ai_context/README.md` is the canonical short-form AI project context.

## Change checklist

1. Keep the light (`#ffffff`) and dark (`#0a0a0b`) studio canvases and crisp neutral UI styling consistent in both themes. Dark mode works by inverting Tailwind's white/neutral variables under `.dark` in `src/app/globals.css`; use `dark:` variants for literal colors.
2. Ensure every gallery respects `prefers-reduced-motion: reduce` and has keyboard-accessible controls.
3. Keep mobile/tablet layouts free of horizontal page overflow down to `320px`.
4. Update relevant `.md` docs when routes, gallery counts, dependencies, or assets change.
5. Run `npm run lint`, `npx tsc --noEmit`, and `npm run build` before describing changes as verified.
