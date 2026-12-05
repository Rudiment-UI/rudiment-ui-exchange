# UI built outside Rudiment UI

The app uses Rudiment UI (`rudiment-ui@0.13.0`) wherever a component fits. It's themed to the Figma design by overriding `--rudi-*` tokens in `app/theme.css`. The pieces below use Tailwind with plain HTML, React Aria Components (the library Rudiment is built on), Recharts (which Rudiment's own charts use), or a Rudiment component with extra CSS. Each is there because Rudiment has no component or prop that produces the design.

| Feature | Where | What | Why |
|---|---|---|---|
| Currency picker | `components/currency-picker.tsx`, `.fx-picker*` / `.fx-currency-btn` in `globals.css` | React Aria Components `DialogTrigger` + `Popover` + `Autocomplete` + `SearchField` + sectioned `ListBox` | The design is a button (flag, code, caret) that opens a popover with a search field and "Popular" / "Other currencies" sections with counts. `RudiComboBox` is a text input with a flat list, and `RudiSelect` has no search. |
| Flags | `Flag` in `components/currency-picker.tsx` | `<img>` with an SVG data URI built from the bundled `circle-flags` icon data | `RudiIcon` renders these masked SVGs with new random ids on every render, so server and client HTML differ (a hydration error). Inside an image, the ids are scoped and stable. |
| History area chart | `components/history-panel.tsx` | Recharts `AreaChart` with a gradient fill and a custom tooltip, colored with Rudiment's `useChartTheme()` | `RudiLineChart` draws lines only, with no area fill, no min/mid/max y ticks, and no custom tooltip. `useChartTheme` is Rudiment's documented hook for using Recharts directly. |
| Range selector (1D…5Y) | `.fx-segmented` on `RudiRadioGroup` | Rudiment radio group drawn as a segmented control | Rudiment has no segmented control or toggle-button group. The radios keep Rudiment's keyboard and screen-reader behavior; only the look is CSS. |
| Amount fields | `.fx-amount-input` on `RudiInput` | Borderless 40px amount with the label above | `RudiInput` has no size or borderless variant. It's still a `RudiInput`, restyled with CSS. |
| Markets ticker | `components/ticker.tsx`, `.fx-ticker*` | CSS marquee with the list rendered twice (copy hidden from screen readers) | No marquee or ticker component. It pauses on hover/focus and stops with `prefers-reduced-motion`. |
| Converter card, list rows, panels | `components/converter.tsx`, `components/panels.tsx` | Tailwind layout | The design's nested card (dashed divider, fields side by side, stacked on mobile) and dense list rows don't map to `RudiCard`'s header/body/footer. |
| Mobile tab switcher | `components/exchange.tsx` | `RudiSelect` (label visually hidden) driving the same state as `RudiTabs` | The design swaps the tab row for a dropdown under 640px. Both are Rudiment; only the swap is custom. |
| "Favorited" / outlined buttons | `.fx-btn-on`, `.fx-btn-outline` | Lime fill when pinned, text-colored outline for "Log conversion" | `RudiButton` variants don't include a toggled state or a text-colored outline. |
| Logo | `components/logo.tsx` | `RudiBrand` with a custom SVG mark | The mark (a slash on a lime tile) is the design's own. |

## Deviations from the design

- **Light theme.** The Figma file has dark frames only. The light theme reuses the same scale. Lime is too light for text on white, so accent text, gains and losses use darker variants (`--fx-light-*` in `app/theme.css`). The design's dark theme is the default; the moon/sun menu switches to light or system.
- **Sign-in.** The design has no auth screens. Login, sign-up, forgot and reset password follow the app's style (`app/(auth)`). Favorites and the log need an account, so the header has a "Log in" button or an account menu.
- **"Markets" instead of "Live markets", "Central bank data" instead of "ECB data".** Frankfurter publishes end-of-day rates blended from many central banks (the ECB alone doesn't cover BDT, ARS and others). The labels say what the data is.
- **Chart caption.** The design shows "MAY 14 16:00 CET" (the ECB fix time). The app shows the date of the last daily close, because blended rates have no single fix time.
- **1D range.** Data is daily, so 1D shows the last two closes.
- **Mobile header.** The "55 currencies · EOD" line is hidden below 768px to make room for the theme and account buttons.
- **Icons.** Lucide and Phosphor (fills for the star, caret and triangle), through Iconify, bundled offline in `app/rudiment-icons.json`.
