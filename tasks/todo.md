# rudi-exchange: build plan

Design: Figma `foreign-exchange-checker` (FX_CHECKER). Decisions: `INSTRUCTIONS.md`. Reuses the setup proven in `../rudi-notes`.

## What the design contains
- One screen: header (logo, "55 CURRENCIES · EOD · ECB DATA"), scrolling "LIVE MARKETS" ticker, "CHECK THE RATE" converter (send/receive amounts, currency pickers with search, swap, rate line, Favorite + Log Conversion), then 4 tabs:
  - **History**: Open / Last / Change / % Change stats, 1D 1W 1M 3M 1Y 5Y range, area chart with hover tooltip
  - **Compare**: 1,000 FROM USD to 8 currencies, star to favorite
  - **Favorites**: pinned pairs with rate and daily change, star to unpin
  - **Log**: logged conversions with relative time, delete, clear all
- Desktop 1440, tablet 768, mobile 375 (tabs become a select; swap is vertical). Empty states for every tab.
- Tokens: JetBrains Mono everywhere; neutral 900→50, lime 500/800, green 500, red 500.
- **Gaps in the design:** no light-mode frames and no auth screens. Light theme is derived from the same scale; auth pages follow the app's style. Both documented in `docs/custom-ui.md`.

## Plan
- [x] Scaffold Next.js 16 + Tailwind v4 + pnpm, pinned rudiment-ui, MCP config, CLAUDE.md
- [x] Theme: Figma tokens → `--rudi-*` (dark default per design, light derived, system), JetBrains Mono
- [x] Rates: Frankfurter v2 (`api.frankfurter.dev/v2`), 55-currency list, server-cached route handlers
- [x] Database: migration for `favorites` and `conversion_logs`, scoped by Identity user id
- [x] Auth: Netlify Identity login / signup / forgot / reset / Google, header account menu; favorites + log require sign-in
- [x] UI: header, ticker, converter, currency picker, tabs, history chart, compare, favorites, log, empty states, all breakpoints
- [x] Theme toggle (light / dark / system)
- [x] Rudiment-branded favicon, apple icon, OG/Twitter image, manifest
- [x] `docs/custom-ui.md`
- [x] Verify: tsc, lint, build, browser check light/dark + breakpoints
- [x] Private GitHub repo `rudiment-ui-exchange`, Netlify project `rudi-ui-exchange`, deploy
- [x] User: enable Identity (+ Google) in the dashboard; link the repo for continuous deploys
- [x] Test signed-in flows on production (favorite, unpin, log, delete, persistence)
- [ ] Not yet exercised: Clear all, logout, Google sign-in, password reset

## Review (2026-12-05)

**Checks run:** `tsc --noEmit`, `pnpm lint`, `pnpm build`, and a production deploy to https://rudi-ui-exchange.netlify.app. Migration `0001` applied on deploy. `/`, `/login`, `/api/history`, `/opengraph-image`, `/apple-icon`, `/icon.svg` and the manifest all return 200.

**Checked in Chrome (local and production):** desktop dark, converter, picker search with mouse and keyboard, History chart with tooltip, range and up/down tones, Compare list, mobile light layout (stacked fields, tab select), restore of the last pair from localStorage. No app console errors.

**Found and fixed during testing:**
- flag SVGs hydrated with random mask ids → flags render as data-URI images
- the picker ignored clicks (`onAction` doesn't fire with `selectionMode`) → `onSelectionChange`
- the saved pair was overwritten with the defaults on load → save waits for a `ready` state
- the % change arrow wrapped onto its own line → `nowrap`

**Signed-in checks on production (after Identity was enabled):** sign-up with email confirmation, favorite (FAVORITED state, count), unpin from the Favorites list, log conversion (toast, count), delete a log entry, and all of it persisting across reloads. Pushes to `main` now deploy automatically.

**Found and fixed:** the pinned star icon rendered white (Rudiment colors the svg directly) → the color is set on the svg.

**Not exercised yet:** Clear all (skipped: it would have deleted the user's own entry), logout, Google sign-in, password reset.
