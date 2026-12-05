# Portfolio Website Developed using NextJS 13.4<br />


  ## With styling and UI animations using TailwindCSS and Framer Motion

Use Node.js 20.9 or newer and npm. Run `npm ci`, then `npm run dev`
to open the site on port 4000. Run `npm run lint` and `npm run build`
to check changes before deploying.

To enable Videos, set `YOUTUBE_API_KEY` and either
`YOUTUBE_CHANNEL_ID` or `YOUTUBE_CHANNEL_HANDLE` in `.env.local` and
your hosting environment. Enable YouTube Data API v3 for that key.
The key is used only on the server.

The Projects sampler uses the trail and RNG modules from Syndicate Ledger
at revision ea2045c. If those generators change upstream, sync
`src/vendor/ledger` from `src/engine/trail.ts` and `src/engine/rng.ts`.

The game landing page at `/ledger-room` is disabled by default. Enable it
with `LEDGER_ROOM_ENABLED=true`. The enabled page is unlisted and
marked noindex. Anyone with its URL can open it.

### Upgrade decisions and tests

- The portfolio uses the Next.js App Router. Existing public URL spellings,
  including `/Projects`, `/Articles`, and `/Education`, are preserved.
  The root layout owns shared styling, the page files own metadata, and
  browser effects live in client components. The API keeps its existing
  paths through App Router route handlers.
- Montserrat is bundled locally so builds do not require Google Fonts.
  The theme is applied before first paint and follows the OS unless a
  visitor has explicitly selected a theme.
- Project cards reuse the existing project catalog. The Three.js scene lives in
  a separate browser bundle and draws on demand, so decorative depth does not
  require continuous GPU work or block browsing on devices without WebGL.
- The puzzle UI calls the game’s own generators and solver. It runs in the
  browser so replay does not require a database or a separate service.
- Videos uses YouTube’s public uploads and playlist APIs with server-side
  credentials. Playlist contents load when opened to limit API calls.
- Articles stays on the existing Medium feed. The built-in article archive
  remains available when the feed is slow or unavailable.

Use Node 22 or later for `npm run test:unit`. It enforces 100% line,
branch, and function coverage for the portfolio-owned helpers in `src/lib`.
The sampler tests also exercise both vendored generators across 2,000
cases. That coverage threshold does not include vendored code or UI components.

Run `npx playwright install chromium`, `npm run build`, and
`npm run test:e2e` to verify the production app at desktop and mobile
sizes. Browser tests use fixtures for YouTube and Medium so they remain
repeatable without credentials or live feeds.
