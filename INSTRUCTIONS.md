# Instructions

Create a new next.js app using the rudiment ui framework. The instructions for setup are here: https://rudiment-ui.netlify.app/?path=/docs/getting-started-installation-next-js--docs

MCP details: https://rudiment-ui.netlify.app/?path=/docs/getting-started-ai-mcp-server--docs
LLMs.txt: https://rudiment-ui.netlify.app/?path=/docs/getting-started-ai-llms-txt--docs

The full Figma project link is https://www.figma.com/design/rFdTktcVoa1OdfpWsSH4X5/foreign-exchange-checker?node-id=54-2&p=f&m=dev

The Figma link contains the design system, the prototype, the components, and the project design files. It covers dark mode and light mode.

Use Rudiment UI components wherever possible. Certain features may fall outside the scope of Rudiment UI and it is ok to use Tailwind and standard HTML to create the missing design elements. When that is necessary, document the feature and a markdown file that explains what and why.

This project will be hosted on Netlify.

- I dave a payment method tied to the account
- Account name: Joshua Briley's team
- Project name will be: rudi-ui-exchange
- Use the Netlify Database: https://docs.netlify.com/build/data-and-storage/netlify-database/
- Use Netlify Identity for auth related features: https://docs.netlify.com/manage/security/secure-access-to-sites/identity/overview/

Code will live on Github but will be private.

### Additional instructions (added 2026-12-05)

- The project needs Rudiment UI branded Open Graph and social tags, the images they point to, and a favicon.

- username: somecallmejosh.
- Repo name: rudiment-ui-exchange
- CLI access is available, and authorized for Netlify and Github
- Use the https://frankfurter.dev/ api for the exchange rates. No API key is required.

---

## Follow-up questions and answers

These are recorded so future projects can reuse the decisions.

| #   | Question                                                                                                                                     | Answer                                                                                                                                                                                                               |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Package manager: pnpm or npm?                                                                                                                | **pnpm**                                                                                                                                                                                                             |
| 2   | May Claude create the private GitHub repo, push, create the Netlify project, provision the database, and deploy without asking at each step? | **Yes, do all of it.**                                                                                                                                                                                               |
| 3   | Build everything in Figma, or a core MVP first?                                                                                              | **Everything in Figma**: auth, notes CRUD, tags, archive, search, settings (color theme, font theme, change password), all breakpoints, light and dark.                                                              |
| 4   | Commit to `main`, or use feature branches and PRs?                                                                                           | **Commit to `main`** for this solo private repo.                                                                                                                                                                     |
| 5   | What should "Rudiment UI branded" OG/social images and favicon look like?                                                                    | No question asked: the user maintains Rudiment UI. Claude reused the official mark (`favicon.svg` from rudiment-ui.netlify.app) and matched the style of its social card (dark grid, "R." lockup, red point accent). |
| 6   | How should signed-in flows be tested, given Claude can't enter passwords on a live site?                                                     | **The user signs up, confirms, and logs in** in Claude's Chrome window; Claude tests from there.                                                                                                                     |
| 7   | Identity's settings reported Google disabled. Keep the Google button?                                                                        | **Keep it.** The user enabled Google; Identity settings now report `google: true`.                                                                                                                                   |
| 8   | Continuous deploys from GitHub: link in the UI, or keep CLI deploys?                                                                         | **The user linked the repo in the Netlify UI.** Pushes to `main` deploy automatically.                                                                                                                               |

### Findings that shaped the setup (2026-12-05)

- Rudiment UI needs no Next.js config. Import `rudiment-ui/styles` once in `app/layout.tsx`. It's pre-1.0, so pin the version.
- The Rudiment MCP server ships in the package: `claude mcp add --scope project rudiment-ui -- npx --no rudiment-ui-mcp`.
- Netlify Database is managed Postgres: the `@netlify/database` package, the `NETLIFY_DB_URL` env var, and migrations in `netlify/database/migrations`, which run on each deploy. It requires a credit-based plan.

### Build notes for rudi-exchange (2026-12-05)

- The Figma file has **dark frames only** and **no auth screens**. Light theme and auth pages are derived; see `docs/custom-ui.md`.
- Frankfurter **v2** (`api.frankfurter.dev/v2/rates`) covers all 55 currencies in the design (v1 is ECB-only and lacks BDT, ARS, AED…). One USD-based call feeds every cross rate.
- Netlify project `rudi-ui-exchange` was created on team slug `somecallmejosh` (Pro plan) with `netlify sites:create`; the Netlify Database was provisioned on the first deploy.
