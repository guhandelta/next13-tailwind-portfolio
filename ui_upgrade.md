# UI & Next.js 16 Upgrade Guide

This document records the upgrade of this portfolio from **Next.js 13.4.4 (Pages Router)** to **Next.js 16.5.0 (App Router + Turbopack)**, along with every post-upgrade fix, performance optimization, and UI enhancement—including the button-origin circular theme toggle transition.

---

## 1. Version Upgrade Summary

| Package / Platform | Before (Next.js 13) | After (Next.js 16) | Notes |
| --- | --- | --- | --- |
| `next` | `13.4.4` | `16.5.0` | App Router + Turbopack default bundler |
| `react` / `react-dom` | `18.2.0` | `19.3.1` | React 19 concurrent + hydration improvements |
| `framer-motion` | `^10.12.16` | `15.0.1` | React 19 compatibility + `MotionConfig reducedMotion="user"` |
| `eslint` / `eslint-config-next` | `8.41.0` / `13.4.4` | `9.39.5` / `16.5.0` | Migrated from `.eslintrc.json` + `next lint` to ESLint 9 flat config |
| Fonts | `next/font/google` | `@fontsource-variable/montserrat` `5.3.0` | Local variable font avoids build-time Google Fonts network dependency |
| Removed legacy packages | `cors`, `jsdom` | Removed | Replaced by Web Standard `Response` headers in Route Handlers |
| Runtime | Unspecified | Node `>=20.9.0` | Enforced via `package.json` `engines` |
| E2E Testing | None | `@playwright/test` `1.65.2` | Desktop + mobile browser coverage (`tests/e2e/`) |

---

## 2. Core Next.js 16 & App Router Migration Changes

### 2.1 Pages Router → App Router (`src/pages/` → `src/app/`)
Every page was split into a **Server Component** `page.js` (for static metadata and build-time data loading) and a **Client Component** `*View.js` (marked `'use client'` for Framer Motion, hooks, and browser APIs), preserving all existing URLs and casing:

| Route | Server Component (`page.js`) | Client Component (`*View.js`) |
| --- | --- | --- |
| `/` | `src/app/page.js` | `src/app/HomeView.js` |
| `/about` | `src/app/about/page.js` | `src/app/about/AboutView.js` |
| `/experience` | `src/app/experience/page.js` | `src/app/experience/ExperienceView.js` |
| `/Projects` | `src/app/Projects/page.js` | `src/app/Projects/ProjectsView.js` |
| `/Articles` | `src/app/Articles/page.js` | `src/app/Articles/ArticlesView.js` |
| `/Education` | `src/app/Education/page.js` | `src/app/Education/EducationView.js` |
| `/videos` | `src/app/videos/page.js` | `src/app/videos/VideosView.js` |
| `/ledger-room` | `src/app/ledger-room/page.js` | Dynamic server-gated route |

### 2.2 Root Layout (`_app.js` + `_document.js` → `src/app/layout.js`)
- Replaced `src/pages/_app.js` and `src/pages/_document.js` with `src/app/layout.js`.
- Replaced `next/head` across all pages with static App Router `export const metadata` objects.
- Added an inline pre-paint `<script>` in `<head>` to apply `.dark` on `<html>` before first paint (eliminating light/dark flash), paired with `suppressHydrationWarning` on `<html>`.
- Added `suppressHydrationWarning` on `<body>` so browser extensions (e.g., Grammarly injecting `data-gr-ext-installed`) do not trigger false React 19 hydration errors.
- Isolated Framer Motion's `<MotionConfig reducedMotion="user">` inside `src/components/MotionPreferences.js` (`'use client'`) so `RootLayout` remains a Server Component.

### 2.3 Navigation & Routing (`src/components/Navbar.js`)
- Moved `Navbar.js` out of `src/pages/` (where Next.js previously exposed it as a route) into `src/components/Navbar.js`.
- Replaced `useRouter()` from `next/router` with `usePathname()` from `next/navigation`.

### 2.4 API Routes → Route Handlers (`src/app/api/*/route.js`)
- Migrated `src/pages/api/hello.js` → `src/app/api/hello/route.js` and `src/pages/api/medium-posts.js` → `src/app/api/medium-posts/route.js` (plus added `src/app/api/videos/route.js`).
- Switched from Node `(req, res)` handlers and Express `cors` middleware to Web Standard `GET`/`OPTIONS` exports returning `Response.json(...)` with explicit CORS and `Cache-Control` headers.

### 2.5 Build & Lint Tooling (`next.config.js`, `eslint.config.mjs`, `package.json`)
- **Turbopack root (`next.config.js`):** Added `turbopack: { root: __dirname }` so Next.js 16's default Turbopack bundler resolves modules strictly from this workspace rather than walking up to parent lockfiles.
- **ESLint 9 flat config (`eslint.config.mjs`):** Replaced `.eslintrc.json` and `next lint` with `eslint .` using `eslint-config-next/core-web-vitals`.

---

## 3. Required Post-Upgrade Fixes & UI Enhancements

### 3.1 Hydration-Safe Theme Hook (`src/components/hooks/useThemeSwitcher.js`)
- Replaced the legacy `useState` + `useEffect` `localStorage` hook with React's `useSyncExternalStore(subscribe, readTheme, () => '')`.
- Returning a fixed `''` server snapshot prevents React 19 SSR/client hydration mismatches while still syncing live across OS color-scheme changes (`matchMedia`), `storage` events in other tabs, and in-page theme toggles.

### 3.2 Light/Dark Mode & DOM Fixes
- **Canvas background (`src/styles/globals.css`):** Replaced the old CSS-variable gradient on `body` (which fell back to OS dark mode even when light theme was selected) with `@apply bg-light text-dark dark:bg-dark dark:text-light`.
- **Invalid JSX attribute (`src/app/about/AboutView.js`):** Fixed two `<div class="w-1/3 sm:hidden">` elements to use `className`.
- **Invalid Tailwind dark color (`src/app/Articles/ArticlesView.js`):** Replaced nonexistent `dark:text-gold-500` (which left every 4th article title dark-on-dark in dark mode) with `dark:text-amber-400`, plus added `dark:text-gray-400` on dates and `dark:border-gray-700` on cards.
- **Unselectable text & images (`src/styles/globals.css`):** Applied `select-none` (`user-select: none`) on `body` and disabled image drag/touch callouts on `img`, while explicitly keeping `input`, `textarea`, and `[contenteditable="true"]` selectable (`user-select: text`).

### 3.3 Experience Timeline Alignment & Scroll Animations (`ExperienceView.js`, `LiIcon.js`)
- Restored `LiIcon` concentric SVG circles with `pathLength: scrollYProgress` ring-fill animation and `dark:stroke-light` visibility in dark mode.
- Aligned the vertical track, scroll-expanding progress rail (`left-[36px] w-[3px]`, center `37.5px`), and `LiIcon` circle center (`x = 37.5px`) into a single column across all breakpoints by making each `<li>` full-width (`w-full pl-20 sm:pl-24`).
- Kept the latest experience visible immediately (`isFirst`), while subsequent entries fade and expand into view (`opacity: 0, y: 48, scale: 0.97` → `opacity: 1, y: 0, scale: 1`) on scroll and stay static under `prefers-reduced-motion: reduce`.

### 3.4 Static Prerendering + Silent Background Refresh (`/videos` and `/Articles`)
- **`/videos` (`src/app/videos/page.js`, `VideosView.js`):** Passes the committed `src/data/youtube-channel.json` snapshot into `VideosView` at build time so `/videos` renders statically with zero loading spinner, then silently fetches `/api/videos` in the background on mount and updates state in place only if the payload changed.
- **`/Articles` (`src/app/Articles/page.js`, `ArticlesView.js`, `src/app/api/medium-posts/route.js`):**
  - Passes `src/data/medium-posts.json` into `ArticlesView` for instant static rendering, with a silent background fetch to `/api/medium-posts`.
  - Fixed missing cover images on member-only Medium posts by reading `item['content:encoded']?.[0] || item.description?.[0] || ''` and skipping Medium's `medium.com/_/stat` tracking pixel.
  - Formatted `pubDate` deterministically in UTC (`Intl.DateTimeFormat('en-US', { timeZone: 'UTC' })`) to avoid server/client timezone hydration mismatches.

---

## 4. Theme Toggle Animation: Circular Reveal from the Toggle Button

When the user clicks (or activates via keyboard) the Sun/Moon toggle button in `Navbar.js`, the new theme expands outward as a smooth circle starting from the exact center of the button using the **View Transitions API** (`document.startViewTransition`) and Web Animations API (`clip-path`).

### 4.1 Click Handler (`src/components/Navbar.js`)

```javascript
const handleThemeToggle = (event) => {
  const nextMode = mode === "light" ? "dark" : "light";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Progressive enhancement: fall back to an instant theme switch when the browser
  // doesn't support View Transitions or when the user prefers reduced motion.
  if (!document.startViewTransition || reducedMotion) {
    setMode(nextMode);
    return;
  }

  // Anchor the circular reveal at the exact center of the theme toggle button
  // (using getBoundingClientRect so keyboard Enter/Space activation also originates here).
  const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
  const x = left + width / 2;
  const y = top + height / 2;

  // Calculate the distance to the farthest viewport corner so the circle covers the entire screen.
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  // Scope custom ::view-transition-* overrides to theme toggles only.
  document.documentElement.classList.add("theme-transition");

  // Capture the current theme snapshot, then synchronously apply both the `.dark` class
  // and React state via flushSync so the new snapshot includes updated colors and the toggled icon.
  const transition = document.startViewTransition(() => {
    document.documentElement.classList.toggle("dark", nextMode === "dark");
    flushSync(() => setMode(nextMode));
  });

  // Once both old and new snapshots are ready, expand the new theme outward from the button.
  transition.ready
    .then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 500,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {});

  // Clean up the scoping class after the transition finishes (or is interrupted by a rapid click).
  transition.finished.finally(() => {
    document.documentElement.classList.remove("theme-transition");
  });
};
```

### 4.2 View Transition Styles (`src/styles/globals.css`)

```css
/* Theme toggle View Transition: disable the default cross-fade so the new theme
   expands cleanly as a circular clip-path from the toggle button over the old snapshot. */
.theme-transition::view-transition-old(root),
.theme-transition::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}
.theme-transition::view-transition-old(root) { z-index: 1; }
.theme-transition::view-transition-new(root) { z-index: 9999; }

/* Respect reduced-motion preferences for all view transition pseudo-elements. */
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) {
    animation: none !important;
  }
}
```

### Why each piece matters
1. **`getBoundingClientRect()` instead of `clientX`/`clientY`:** Ensures the reveal always originates from the button's exact center—even when triggered via keyboard (`Tab` + `Enter`/`Space`), where mouse coordinates are `(0, 0)`.
2. **`flushSync` + synchronous `.dark` toggle:** `startViewTransition` takes the "after" snapshot as soon as its callback completes. Using `flushSync(() => setMode(nextMode))` ensures React commits the updated Sun/Moon icon and `aria-label` synchronously before the snapshot is captured.
3. **Scoped `.theme-transition` class:** Overrides the browser's default cross-fade only during theme switches and cleans up in `transition.finished.finally(...)`.
4. **Reduced motion & browser fallback:** If `document.startViewTransition` is unavailable or `prefers-reduced-motion: reduce` is active, the theme switches immediately with no animation.

---

## 5. Verification Commands

```bash
npm run lint          # ESLint 9 flat config check across the repo
npm run build         # Next.js 16 Turbopack production build & static prerender check
npm run test:unit     # Unit tests (100% line/branch/function coverage on src/lib/*.mjs)
npm run test:e2e      # Playwright desktop & mobile E2E suite
```
