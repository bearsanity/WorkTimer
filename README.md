# WorkTimer

A small single-page stopwatch that logs each timed session to an editable history table.
Built with Vite, React, TypeScript and Chakra UI v3. There is no backend.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

Other scripts:

| Command             | What it does                                  |
| ------------------- | --------------------------------------------- |
| `npm run build`     | Type-check (`tsc -b`) and build into `dist/`  |
| `npm run typecheck` | Type-check only                               |
| `npm run preview`   | Serve the production build                    |
| `npm run lint`      | Lint with oxlint                              |

## Deploy to GitHub Pages

`.github/workflows/deploy.yml` builds the app and pushes the contents of `dist/` to the
`gh-pages` branch on every push to `main` (it can also be started by hand from the Actions
tab). `vite.config.ts` uses `base: './'`, so the build works under any repository name.

One-time setup: in **Settings → Pages**, set **Source** to **Deploy from a branch** and pick
branch **`gh-pages`**, folder **`/ (root)`**. Don't point Pages at `main`: that branch holds
the unbuilt source (`index.html` loads `/src/main.tsx`), so the page comes up blank.
The site is served at `https://<user>.github.io/<repo>/`.

## How it works

- **Start / Stop.** Stop adds a row to the history (newest first) and focuses that row's
  note field so you can type right away. **Reset** (enabled only while stopped) clears the
  display without touching the log.
- **+1 min / −1 min** (while running) move the start time earlier or later, e.g. press +1 min
  twice if you started two minutes late. The logged start time reflects the adjustment.
- **Notes** save on blur or Enter. Escape reverts the edit.
- **Delete** asks for a quick confirmation.
- **Export CSV** downloads every row as Date, Start, End, Duration, Note.
- Light and dark mode follow the system setting until you use the toggle in the top-right corner.

## How the data is stored

Everything is kept in your browser's `localStorage`, so nothing leaves your machine. There
are two keys. `worktimer.entries` holds a JSON array of sessions shaped like
`{ id, startedAt, endedAt, durationMs, note }`, where `startedAt` and `endedAt` are ISO 8601
timestamps and dates and times are formatted only for display. `worktimer.timer` holds
`{ startedAt }` (epoch milliseconds) while the stopwatch is running and `null` otherwise. The
display always computes elapsed time as `Date.now() - startedAt` instead of counting ticks,
so it stays accurate when the tab is throttled, reloaded or closed and reopened. All
reads and writes are wrapped in try/catch. Invalid entries are dropped, and if a value is
not valid JSON the app starts from an empty list and copies the raw text to
`<key>.corrupt` so it isn't lost. Changes made in another tab are picked up through the
`storage` event. The colour-mode choice is stored under `theme` by `next-themes`.
