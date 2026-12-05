# FX Checker · built with Rudiment UI

FX Checker is a currency app. It converts between 55 currencies, compares one amount across 8 currencies, charts rate history from 1 day to 5 years, pins favorite pairs and keeps a log of conversions. It has dark (as designed), light and system themes.

Live: https://rudi-ui-exchange.netlify.app

## Why this project exists

The app is a test of [Rudiment UI](https://joshuabriley.com/projects/rudiment-ui/), my accessible React component library. Storybook shows each component on its own. A real product shows what's missing when the components have to work together: which components don't exist yet, which props a real design needs, and which bugs only appear with server rendering, real data and a signed-in user.

Claude (Claude Code) built the app from a design file with the Rudiment MCP server and the package's `llms.txt`. That makes the build a second test: can an AI agent build a finished product with Rudiment using only the library's own docs? Each place where it had to leave Rudiment was written down (`docs/custom-ui.md`). Those notes are now the to-do list for the next Rudiment releases.

## Thanks to Frontend Mentor

The design and brief come from [Frontend Mentor](https://www.frontendmentor.io)'s premium [Foreign exchange currency converter](https://www.frontendmentor.io/challenges/foreign-exchange-currency-converter) challenge. Its realistic, fully designed projects make it a good test for a component library: the design wasn't made with Rudiment in mind, so nothing was picked to suit it. Thank you, Frontend Mentor.

## Stack

- **UI**: Rudiment UI `0.13.0` (pinned while it's pre-1.0), themed with tokens in `app/theme.css`
- **Framework**: Next.js 16 App Router (Cache Components), Tailwind CSS v4
- **Rates**: [Frankfurter](https://frankfurter.dev) v2, no API key, cached on the server for hours (`lib/rates.ts`)
- **Auth**: Netlify Identity: email and password, Google, email confirmation, password reset
- **Data**: Netlify Database (Postgres) for favorites and the conversion log, with every query scoped to the user
- **Hosting**: Netlify, deployed on every push to `main`

## How Claude built it

1. **Read the design.** Claude read the design file through the Figma MCP server: one screen with a header, a markets ticker, a converter, and four tabs (History, Compare, Favorites, Log), each at 1440, 768 and 375 px, with empty states. It also listed what the design left out: there were no light-mode frames and no sign-in screens.
2. **Turn the design tokens into a theme.** The design's colors (neutral 900–50, lime, green, red) and font (JetBrains Mono) became overrides of Rudiment's `--rudi-*` tokens. No component was forked to match the design. The theme does all of it.
3. **Map each part of the design to a component.** Claude looked up each part in Rudiment's docs through the MCP server. About 30 Rudiment components are used, including `RudiTabs`, `RudiSelect`, `RudiMenu`, `RudiForm`, `RudiInput`, `RudiStatCard`, `RudiEmptyState`, `RudiAlert`, `RudiBadge` and the toast region.
4. **Build the data and auth.** It wrote the rates layer, a database migration, Identity sign-in, and server routes.
5. **Check it in a browser.** Claude ran type checks, lint and a production build, then tested in Chrome at each breakpoint in both themes. It fixed what it found and deployed. I signed up on the live site so Claude could test the signed-in flows there.

Questions and answers from the build are recorded in `INSTRUCTIONS.md`. The plan and test review are in `tasks/todo.md`.

### Decisions Claude made

- **Frankfurter v2, not v1.** v1 only has the ECB's ~30 currencies and is missing BDT, ARS, AED and others that the design shows. v2 covers all 55. One USD-based request supplies every cross rate, so the ticker, converter and Compare tab share one cached request.
- **Labels that match the data.** Frankfurter's rates are end-of-day rates from many central banks, so "Live markets" became "Markets" and "ECB data" became "Central bank data". The chart caption shows the date of the last close instead of the design's ECB fix time. 1D shows the last two closes, because the data is daily.
- **Its own light theme.** The design was dark only. Claude used the same color scale for light mode and made accent text, gains and losses darker, because lime text on white fails contrast.
- **Sign-in screens in the app's style.** The home page stays public. Favorites and the log need an account, so the header shows "Log in" or an account menu.
- **Mobile.** Below 640 px the tab row becomes a `RudiSelect` (as designed), and the "55 currencies" line in the header is hidden to fit the theme and account buttons.

### Where it left Rudiment, and why

Claude used Rudiment wherever a component could produce the design. Where none could, it used React Aria Components (which Rudiment is built on), Recharts (which Rudiment's charts use), or a Rudiment component with extra CSS. Each case is listed in `docs/custom-ui.md`:

| Feature | What Claude did | What Rudiment is missing |
|---|---|---|
| Currency picker | React Aria `Popover` + `Autocomplete` + sectioned `ListBox` | A searchable popover picker with sections. `RudiComboBox` is a text field with a flat list, and `RudiSelect` has no search. |
| Flags | `<img>` with an SVG data URI | `RudiIcon` gives masked SVGs new random ids on each render, which caused a hydration error |
| History chart | Recharts `AreaChart`, colored with Rudiment's `useChartTheme()` | An area fill, custom y-axis ticks and a custom tooltip in `RudiLineChart` |
| 1D…5Y range | `RudiRadioGroup` styled as a segmented control | A segmented control or toggle-button group |
| Amount fields | `RudiInput` with extra CSS | Size and borderless variants |
| Markets ticker | CSS marquee | A ticker component |
| "Favorited" button | `RudiButton` with extra CSS | A toggled (pressed) state |

It also found two problems inside Rudiment. With `selectionMode` set, a list's `onAction` never fires, so the picker uses `onSelectionChange`. And Rudiment sets an icon's color on the SVG itself, so the pinned star needed its color set there too.

## What Rudiment UI provided

- **Time savings.** The build, four bug fixes and the signed-in testing were all committed on one afternoon (2026-12-05). Forms, menus, tabs, selects, alerts, toasts and empty states came ready to use with their behavior and states built in. Claude's work went into the product: data, auth and the few missing pieces.
- **Accessibility.** Rudiment is built on React Aria, so keyboard support, focus management, ARIA roles and screen reader announcements are built in. That includes the menu, tabs, select, forms and toasts. Where Claude went outside Rudiment, it kept the same standard. The picker uses React Aria directly. The range selector is still a radio group, so only its look changed. The ticker hides its duplicate copy from screen readers, pauses on hover and focus, and stops when reduced motion is on. The light theme was adjusted for contrast.
- **Docs an agent can use.** The `llms.txt` files and the MCP server that ship with the package were enough for Claude to choose components and props without guessing. Theming through tokens meant matching the design never needed a fork.
- **A list of what to build next.** The custom pieces and the two bugs above are what Rudiment should add or fix next. That list is the main reason this project exists.

More about Rudiment UI: [joshuabriley.com/projects/rudiment-ui](https://joshuabriley.com/projects/rudiment-ui/)

## Develop

```bash
pnpm install
netlify dev                               # http://localhost:8888, starts a local Postgres
netlify database migrations apply         # once, and after adding a migration
```

Identity isn't proxied by `netlify dev`, so test signed-in features on a deploy (preview or production).

## Checks

```bash
pnpm lint && npx tsc --noEmit && pnpm build
```
