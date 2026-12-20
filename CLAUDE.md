# Project instructions

## Current project

**Gallery Studio** is a Next.js App Router showcase featuring **36 continuously animated
product gallery styles** (10 Editorial, 18 3D Motion, 8 Mouse Interactive) on a clean
light (`#ffffff`) or dark (`#0a0a0b`) studio canvas.

- Navigation lives in a sticky **left sidebar navbar** on desktop (`lg+`) and a slide-over left drawer on mobile/tablet, complete with **live search** across animation names, categories, and descriptions.
- A **moon / sun theme toggle** sits in the sidebar header, mobile header, and mobile drawer. It toggles `.dark` on `<html>`, persists to `localStorage` (`gallery-studio-theme`), and defaults to the OS color scheme via an inline init script in `src/app/layout.tsx`.
- All 14 product images load from the live CDN `https://cdn.dummyjson.com/product-images/` (allowed in `next.config.ts`).
- Clicking any product image in any gallery opens the shared keyboard-accessible `Lightbox`.

## Stack and paths

- Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS v4.
- `framer-motion` for springs, transitions, `layoutId` indicators, and drag gestures.
- `lucide-react` for UI icons; `axios` and `three` retained in `package.json`.
- Application code lives under `src/` with the `@/*` path alias.
- Global light/dark tokens (`.dark` inverts `--color-white` and `--color-neutral-*`), marquee/float keyframes, and `.no-scrollbar` live in `src/app/globals.css`.
- Health check: `src/app/api/health/route.ts`.

## Implementation rules

- Keep all 36 galleries continuously animated on arrival while honoring `prefers-reduced-motion: reduce`.
- Maintain zero horizontal page overflow from `320px` mobile to desktop widths.
- Use `next/image` with `unoptimized` (configured in `next.config.ts`) for sharp CDN images inside 3D transforms and physics loops.
- Report exact lint, typecheck, build, and browser-test results accurately.

## Verification

Run `npm run lint`, `npx tsc --noEmit`, and `npm run build`.
