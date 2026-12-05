@AGENTS.md

# rudi-exchange

FX_CHECKER exchange-rate app from the Figma design (`foreign-exchange-checker`), built with Rudiment UI, Next.js 16 (App Router, Cache Components), Netlify Identity and Netlify Database. Rates come from Frankfurter v2 (`api.frankfurter.dev/v2`, no key). Decisions and Q&A: `INSTRUCTIONS.md`. Plan and review: `tasks/todo.md`.

- **Rudiment UI**: read `node_modules/rudiment-ui/dist/llms.txt` (conventions) and `llms-full.txt` (props), or use the `rudiment-ui` MCP server in `.mcp.json`. Use `onPress`, value-based `onChange`, Iconify icon names. After adding an icon name (write it out in full, e.g. `circle-flags:us`), run `npx rudiment-ui-icons app components lib --out app/rudiment-icons.json`.
- **Styling**: Rudiment's CSS is in the `rudiment` cascade layer (`app/globals.css`), so Tailwind utilities win. Theme with tokens in `app/theme.css` first (dark = Figma, light derived). Anything built outside Rudiment goes in `docs/custom-ui.md`.
- **Rates**: `lib/rates.ts` (`'use cache'`, hours). One USD-based call feeds every cross rate (`lib/fx.ts#crossRate`); history goes through `/api/history`.
- **Auth**: `@netlify/identity`. Mutations in the browser, `getUser()` on the server. After a login or logout, use `hardNavigate()`. The home page is public; favorites and the log need a user.
- **Data**: `lib/db.ts` (raw SQL via `@netlify/database`), every query scoped by `user_id`. Schema changes = a new file in `netlify/database/migrations/`; never edit an applied one.
- **Local dev**: `netlify dev` (port 8888), then `netlify database migrations apply`. Identity is not proxied locally, so test signed-in flows on a deploy.
- Package manager: pnpm.
