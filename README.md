# Portfolio Website Developed using NextJS 13.4<br />


  ## With styling and UI animations using TailwindCSS and Framer Motion

Use Node.js 20.9 or newer and npm. Run `npm ci`, then `npm run dev`
to open the site on port 4000. Run `npm run lint` and `npm run build`
to check changes before deploying.

Videos uses the public `@guhandelta` upload feed by default. The verified
snapshot in `src/data/youtube-channel.json` supplies older uploads and
public playlist cards without a key, and keeps the page populated if the
feed is unavailable. Refresh the snapshot when playlist contents change.
For live playlist updates and full upload pagination, set a server-only
`YOUTUBE_API_KEY` with YouTube Data API v3 enabled. The matching channel
is already configured by default.

Visitors can launch either deployment of Syndicate Ledger from the
Crack the Ledger section on `/Projects`.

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
- Videos uses the public Atom feed and a saved playlist catalog by default.
  An optional server-only key enables the full YouTube Data API.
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
