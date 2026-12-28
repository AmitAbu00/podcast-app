# Screens and states

Every screen, every state it can be in, and how you get there. The look comes from the canvas, page **v8 · Version 1** (https://claude.ai/artifact/33RxDhuXFVYyMa6cNbfFxg, mirror in `docs/design/source/*8.dc.html`). The rule and the decisions come from the project map. Anything marked *not on the canvas* is a small call made in code; it is listed at the bottom.

## Routes

| Route | Screen | Canvas board |
|---|---|---|
| `/` | No screen: sends you on (see Start) | — |
| `/topics` | 1 · Topics | Topics8 |
| `/drive` | 2 · Your drive | Drive8 |
| `/episode` | 3 · Your episode, plus its states: Finding, Nothing fits, Didn't load, the Play sheet (4) | Episode8, Loading8, NoMatch8, Error8, Listen8 |
| any other | Not found | *not on the canvas* |

## Start (`/`)

| Saved on this phone | Goes to |
|---|---|
| Nothing, or fewer than 3 topics | `/topics` |
| 3+ topics, no drive time | `/drive` |
| 3+ topics and a drive time | `/episode` (canvas note: "the app opens straight on screen 3") |
| Storage blocked (private mode) | `/topics`, and choices live in memory for this visit |

## 1 · Topics

| State | What shows |
|---|---|
| 0 picked | Line: "Nothing highlighted yet." Button: "Pick 3 topics", fill 0, not pressable |
| 1 or 2 picked | Line: "Your mix: A, B". Button: "Pick 2 more" / "Pick 1 more", fill 1/3 or 2/3, not pressable |
| 3+ picked | Button: "Continue", full fill, goes to `/drive` |
| Coming back | Saved topics already highlighted |

Tap a topic: highlight sweeps in and the tick pops; tap again to remove. Every change is saved at once.

## 2 · Your drive

| State | What shows |
|---|---|
| Default | 35 minutes (or the saved time) |
| 10 minutes | "−" does nothing (lowest) |
| 95 minutes | "+" does nothing (highest) |
| Any time m | Rolling digits; "We'll look for episodes of ⌈m/2⌉ to m+3 minutes, so they end around when you park." |

"−" / "+" change by 5 and save at once. Back arrow → `/topics`. "Find my episode" → `/episode`. Opened with fewer than 3 topics → `/topics`.

## 3 · Your episode (`/episode`)

| State | When | What shows |
|---|---|---|
| Guard | Fewer than 3 topics saved | Sends to `/topics` |
| Guard | No drive time saved | Sends to `/drive` |
| **Finding your episode** | Files still loading | Grey card "Finding your N minutes", placeholders, moving bar |
| **The episodes didn't load** | Network fails, timeout (10 s), a file is not valid JSON, or no valid episode in it | Title, the line about saved choices, "Try again" (loads again, back to Finding) |
| **Your episode** | At least one episode fits | "YOUR EPISODE · 1 OF N", minutes card, topic, language tag, title and show (right to left for Hebrew), fit line, fit bar |
| Fit line | gap = drive − minutes | gap > 0 "Ends 2 minutes before you park"; 0 "Ends right as you park"; < 0 "Runs 1 minute past your drive" |
| Another | N > 1 | Next in the ranking; after the last, back to the first |
| Another | N = 1 | Disabled (*not on the canvas*) |
| **Nothing fits** | No episode in the chosen topics fits | "Nothing fits N minutes." + why, and up to 3 other topics that do fit, each with its count. The top one comes highlighted (as on the board). Tap to toggle |
| Nothing fits, some highlighted | — | "Show my episode": adds them to your topics, shows the episode |
| Nothing fits, none highlighted | — | Grey "Pick a topic", not pressable |
| Nothing fits, no other topic fits either | e.g. very short drives | "No topic has an episode of A to B minutes." + only "Change time" (*not on the canvas*) |
| Top pills | Always on 3 and its states | "N min drive ✎" → `/drive`, "N topics ✎" → `/topics` |

## 4 · Play it in (sheet over screen 3)

| State | What shows |
|---|---|
| Open | "Play" slides the sheet up over a dark scrim |
| Apple Podcasts | Opens that episode's page in a new tab, sheet closes |
| Spotify | Opens a Spotify search for title + show in a new tab, sheet closes |
| Close | "Not now", a tap on the scrim, or Escape |

## Not found (*not on the canvas*)

Any unknown address: "This page doesn't exist." and a "Start" button to `/`. Same layout as "The episodes didn't load".

## Data checks (model)

An episode row is used only if it has: a whole number id, a `topic_id` that exists in `topics.json`, a non-empty title and show, whole minutes from 1 to 300, a score from 0 to 100, an `https://` link, and `lang` `en` or `he`. Bad rows are skipped and counted in the console. No valid row at all → "The episodes didn't load".

## Calls made in code (not on the canvas)

- Another is disabled when only one episode fits.
- Nothing fits with no other topic: its own line and only "Change time".
- Not found page.
- Ties in the ranking: higher score first, then the newer episode, then the lower id.
- Phone-first column, at most 430 px wide and centred on a desktop.
