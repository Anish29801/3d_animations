# Project context

## What this application is

Gallery Studio presents **36 continuously animated product gallery styles** (10 Editorial,
18 3D Motion, 8 Mouse Interactive) on a light (`#ffffff`) or dark (`#0a0a0b`) studio canvas
using 14 live product images served from `https://cdn.dummyjson.com/product-images/`.

## Architecture

- `next.config.ts` allows remote images from `cdn.dummyjson.com` (`images.unoptimized: true`).
- `src/data/gallery.ts` holds the 14 CDN product URLs and metadata for all 36 animations.
- `src/components/gallery/GalleryShowcase.tsx` renders the sticky **left sidebar navbar** on desktop (`lg+`) and slide-over left drawer on mobile/tablet, both equipped with **live search** across animation names, categories, and descriptions, plus the shared `Lightbox`.
- All 36 animations are grouped across `src/components/gallery/`, `3d/`, `editorial/`, and `interactive/`, and respect `prefers-reduced-motion: reduce`.
- Dark mode is class-based: `ThemeToggle.tsx` toggles `.dark` on `<html>` (persisted in `localStorage` key `gallery-studio-theme`, defaulting to `prefers-color-scheme` via an inline script in `layout.tsx`). `globals.css` inverts `--color-white`/`--color-neutral-*` under `.dark`; components use `dark:` variants only for literal colors (stage gradients, dot grids, glass highlights).
- `GET /api/health` remains available.

## Guardrails

- Local `img/` and `public/img/` are unreferenced and remain untouched until explicit user confirmation for irreversible deletion (non-Git directory).
- Keep zero horizontal page overflow down to `320px`.
