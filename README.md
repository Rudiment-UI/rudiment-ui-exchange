# FX Checker · built with Rudiment UI

An exchange-rate checker built from the Figma design `foreign-exchange-checker`. Convert between 55 currencies, compare one amount across 8 currencies, chart history (1D to 5Y), pin favorite pairs and keep a conversion log. Dark (as designed), light and system themes.

- **UI**: [Rudiment UI](https://rudiment-ui.netlify.app), themed with tokens (`app/theme.css`). Gaps are documented in `docs/custom-ui.md`.
- **Framework**: Next.js 16 App Router (Cache Components), Tailwind CSS v4
- **Rates**: [Frankfurter](https://frankfurter.dev) v2, no API key. Server-cached for hours (`lib/rates.ts`).
- **Auth**: Netlify Identity (`@netlify/identity`): email/password, Google, email confirmation, password reset
- **Data**: Netlify Database (Postgres) via `@netlify/database` for favorites and the conversion log; migrations in `netlify/database/migrations`
- **Hosting**: Netlify (https://rudi-ui-exchange.netlify.app)

## Develop

```bash
pnpm install
netlify dev                               # http://localhost:8888, starts a local Postgres
netlify database migrations apply         # once, and after adding a migration
```

Identity isn't proxied by `netlify dev`, so signed-in features need a deploy (preview or production).

## Checks

```bash
pnpm lint && npx tsc --noEmit && pnpm build
```
