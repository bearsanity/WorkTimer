Build a PERN-stack (PostgreSQL, Express, React, Node) rewrite of https://github.com/rplus/pokemongo-shiny, a Pokémon GO shiny collection tracker, and extend it with a much richer filter system. Read that repo first, especially src/lib/pm.svelte.js, src/lib/filter.svelte.js, tasks/fetch-pm.js, tasks/fetch-name.js and src/assets/data/pm.csv, and reuse its data rather than inventing new data.

## Stack
- PostgreSQL with a migration tool (node-pg-migrate or Prisma). Express API in TypeScript. React + Vite + TypeScript frontend, TanStack Query for fetching, and Zustand or URL state for filters. Docker Compose for dev (db, api, web). Vitest for tests.

## Data
1. Copy pm.csv and name.csv from the original repo into /data and write a seed script (idempotent, upsert) that loads them.
2. Schema: species(dex, family_dex, gen, name_en plus names for ko, zh, fr, de, es, it, ja, type1, type2), shinies(id, pid UNIQUE, dex, family_dex, grp, debut, sort_order, suffix, style, src, plus the classification fields below), users, user_shiny_status(user_id, shiny_id, status 0-3, updated_at).
3. Classification: write a pure, unit-tested function classify(pid, tag) that fills these columns. Derive them from the pid suffix after ".f"/".c" and from the CSV tag column:
   - is_costume (".c" pids, plus ".f" pids for events such as WCS_, DIWALI_, FASHION_, SUMMER_, tag "costume")
   - is_mega, is_primal, is_shadow
   - is_dynamax, is_gigantamax
   - region: alola | galarian | hisuian | paldean | none
   - is_alternate_form: any ".f" form that is not costume, mega, primal, regional, dynamax or gigantamax (Unown letters, Spinda, Burmy, size forms, ORIGIN, etc.)
   - is_gender_variant (".g2"), is_baby (tag "baby")
   - gen: derived from dex ranges, stored as a column
   Store the flags as real boolean columns with indexes, not tags in a string. Log every pid that classify() cannot place, so I can review it. Add a table-driven test with at least 40 real pids.
4. Types: fetch from PokeAPI once in a seed step (do not call it at runtime) and cache the result in /data.
5. Rows with a blank debut are dropped. Rows with a future debut are hidden by default. Keep invalid but nonblank debut rows as hidden tombstones.

## API
- GET /api/shinies with query params for every filter below, returning grouped results (by family_dex then grp) plus counts per filter option so the UI can show how many each toggle would hide.
- POST /api/auth/register and /login (email + password, argon2, httpOnly cookie session) for tracking. Anonymous users keep their status in localStorage and can import it on sign-up.
- GET/PUT /api/me/status for single and bulk status updates; GET/PUT /api/me/filters for saved filter presets.
- Validate all input (zod), parametrized queries only, rate limit auth routes.

## Frontend
- Grid of tiles like the original: shiny image from the PokeMiners CDN ({pid}.s.icon.png, honor the style and src overrides), localized name, suffix and #dex. Click cycles status 0 to 1 to 2 to 3 to 0 (none, met, own, extra) with optimistic updates. Header shows seen and captured counts and percentage for the current filtered view.
- Filters (all combinable, persisted in the URL query string and in saved presets):
  - Hide toggles: costumes, Dynamax, Gigantamax, alternate forms, Mega, Primal, Shadow, regional forms (also per region), gender variants, babies.
  - Include-only mode for the same categories (tri-state: show, hide, only).
  - Generation multi-select, and type multi-select (matches type1 or type2).
  - Collection status: none/met/own/extra checkboxes, plus quick "missing only" and "owned only".
  - Text search by name in any language, and debut date range.
  - Sort by dex, family group, or debut date.
  - "Reset filters" and a count badge of active filters.
- Settings: UI language and Pokémon-name language, tile size, show/hide suffix and name, dark mode.
- Share: shareable URL for filters, and CSV export of the current view.
- Accessible (keyboard operable tiles, aria labels for status) and responsive. Lazy-load images and virtualize the grid if it is large.

## Deployment (Render)
- Provide a render.yaml blueprint with: a Postgres database, and one Node web service that builds the React app and serves it statically from Express (so API and UI share an origin and the httpOnly session cookie works without CORS).
- Config only via env vars: DATABASE_URL, SESSION_SECRET, NODE_ENV, PORT (use process.env.PORT). Provide a .env.example.
- Build command: install, build web, build api. Start command: run migrations, then start the server. Seed with a separate one-off command (npm run seed), not on every boot.
- Postgres SSL: enable ssl in the pg connection when NODE_ENV=production.
- Cookies: secure + sameSite=lax, and app.set('trust proxy', 1) since Render terminates TLS.
- Add a /healthz endpoint and set it as the health check path.
- Keep Docker Compose for local dev only.

## Process
1. Start by listing the data columns you found in the original CSVs and the distinct pid suffix patterns, and show me the classification table before writing the API.
2. Build in this order: schema + seed + classify tests, API, frontend grid, filters, auth + sync, polish. Commit after each step.
3. Provide a README with setup steps (docker compose up, migrate, seed) and a list of anything you could not classify.
Do not copy the original's code verbatim, since it is Svelte; reimplement the behavior in React.
