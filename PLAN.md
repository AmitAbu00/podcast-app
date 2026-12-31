# Coding plan

Goal: version 1 of the app on the project map, ready to tag `v1` (map t36) before the team's own changes start. The map decides what we build, the canvas (v8) decides how it looks, `SCREENS.md` lists every state.

## Stack

- Next.js (App Router), React, TypeScript, built as a static site (`output: "export"`), so Vercel serves plain files.
- Data: `public/data/topics.json` and `public/data/episodes.json`, written by `notebook/podcast_data.ipynb`. The app fetches them at runtime, which is what makes the Finding and Didn't load states real. No database, no login, no keys.
- Choices (topics and minutes) in the phone's local storage.
- Checks: `npm run check` = typecheck + lint + unit tests (Vitest). `npm run build && npm run e2e` = Playwright on a 390 × 844 phone, against the built site. `npm start` serves `out/` locally. `BASE_URL=<url>` points the same tests at a deployed site.

## Layout (the MVC split the document describes)

| Folder | Holds |
|---|---|
| `model/` | types, loading and checking the two files |
| `controller/` | `pickEpisodes` and `suggestTopics` (pure functions), saved choices, the episodes hook |
| `view/` | the screens and their parts, the copy (`strings.ts`), the design tokens and styles (`screens.css`) |
| `app/` | routes only: each page renders one view |

## Phases

| # | Phase | Done when |
|---|---|---|
| 0 | Notebook + real data | Runs top to bottom (`python3 scripts/run_notebook.py`), files in `public/data/` ✅ |
| 1 | Skeleton | Next app builds, tokens and fonts in, `npm run check` green |
| 2 | Model + controller | Rule and checks covered by unit tests, including the map's check case ✅ (23 tests) |
| 3 | Screens | All of `SCREENS.md` built, side by side with the boards at 390 × 844 ✅ |
| 4 | End-to-end | Playwright covers the main path, persistence, nothing fits, didn't load, broken file, Hebrew titles, the sheet ✅ (27 tests × WebKit + Chromium) |
| 5 | Review + freeze | Code review pass, fixes, then ready for `git tag v1` ✅ (tag not made: map t36 is the team's call) |

Out of version 1 (canvas v8 "later" / "out"): Would you play this?, two saved drives, drive detection, streaks, sponsored episodes.

## Live

- Site: https://podcast-app-ashen.vercel.app (Vercel project `podcast-app`). Repo: https://github.com/AmitAbu00/podcast-app (public).
- Notebook in Colab: https://colab.research.google.com/github/AmitAbu00/podcast-app/blob/main/notebook/podcast_data.ipynb. `RAW_CSV_URL` points at the committed raw CSV.
- `BASE_URL=https://podcast-app-ashen.vercel.app npx playwright test` runs the phone tests against the live site (54 passed, 2026-12-29; 68 passed with version 2, 2026-12-31).
- Version 1 is tagged `v1` (commit 3403210). The five changes after it are one commit each, titled `change 1` to `change 5`; screenshots of v1 are in `screenshots/`, of v2 in `screenshots/v2/`.

## Waiting on Amit

- Install the Vercel GitHub app on the repo (https://github.com/apps/vercel), then `npx vercel git connect`, so every push deploys. Until then: `npx vercel deploy --prod`.
