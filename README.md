# Naengsu Studio · Micro Web Tool 08 — 2027 Deep Work & Pomodoro Session Log

**Live:** https://aniag8043-debug.github.io/deep-work-timer/ (GitHub Pages)
**Hub:** https://aniag8043-debug.github.io/ (untouched by this deploy — separate repository)
**Repo:** `aniag8043-debug/deep-work-timer` (public, standalone — the hub repo is not modified)

A zero-cost, zero-server micro web tool: everything is client-side JavaScript (no API keys, no accounts, no cookies, no tracking, no third-party requests after the page loads). English + Korean live toggle (EN · 한) with automatic browser-language detection and `?lang=ko` / `?lang=en` override.

## What's inside

### 1 — Pomodoro / deep-work timer
- **Presets**: `25 / 5 · Classic Pomodoro`, `50 / 10 · Deep work`, `90 / 20 · Ultradian`, and `Custom`.
- **Custom lengths**: focus 1–180 min, break 1–60 min. Editing either length switches the mode to Custom and resets the timer to the start of a focus block.
- **Start / Pause / Reset**. The countdown runs in the tab; state is saved to `localStorage` and restored paused after a reload (never auto-runs after reopening).
- **Chime ON/OFF — Web Audio API**: a three-note sine arpeggio when a focus block ends and a two-note chime when a break ends, generated with `OscillatorNode` + `GainNode` (no audio file, no network). Switching Sound ON plays a test chime.
- **Phase flow**: when a focus block ends it is logged automatically under the active tag (start time = when Start was pressed) and the **break starts on its own**; when the break ends the timer returns to a focus block in `Ready` state.
- **Progress bar** (elapsed % of the current phase), phase chip (`Focus` / `Break`), status chip (`Ready` / `Running` / `Paused`), and a `Now` line with the focus goal and what comes next.

### 2 — Session tags, projects and the session log
- Up to **8 tags** (radio-select the active tag, rename inline, delete). First visit pre-fills five localized tags (EN: Writing · Deep work · Learning · Planning · Admin).
- Every finished focus block adds a session: `{ date, start, minutes, tag, note (focus goal) }`.
- **+ Log a session** adds one by hand (today, current time, the focus length and active tag); **Load sample day** fills a realistic week for a quick look (localized EN / KO).
- Session list in the controls (scrollable) with delete per row; the sheet shows the latest 10.

### 3 — Stats, weekly chart and distraction Top 3
- **KPIs**: Today's focus · This week · Sessions today · Streak (consecutive days ending today or yesterday).
- **Daily target** (minutes, default 120) drives the “today vs target” % on the timer card and the dashed target line in the chart.
- **Weekly bar chart — inline SVG** (Mon–Sun of the current week, today highlighted, minute value above each bar, dashed target line).
- **Focus by tag** — cumulative focus minutes per tag with sessions count and share % + mini bar (tags with 0 minutes are hidden; sessions whose tag was deleted fall into “No tag”).
- **Distraction log** — quick add (input + Enter / `+ Log`) with an aggregated list in the controls; the sheet shows the automatically tallied **Top 3** with count and share.
- **At a glance** side card mirrors Today · This week · Streak.

### 4 — Sheet (live preview, also the A4 print page)
- Header: `2027 Deep Work & Session Log` · `TOOL 08 · NAENGSU STUDIO` · `2027` · language tag.
- Meta line: focus goal · date · daily target.
- **4 KPIs** + subline (daily target · today's logged time & % · sessions today · average session).
- **This week** SVG chart with target line.
- Two columns: **Focus by tag** table (`# · Tag · Sessions · Focus · Share` with bar) and **Top distractions** (`rank · label · count · share`).
- **Session log** table (`# · Date · Start · Tag · Min · Focus goal / note`) — latest 10 + all-time total row.
- Footer: `Free Deep Work & Pomodoro Session Log · stays in this browser` · `aniag8043-debug.github.io/deep-work-timer`.

### 5 — Presets, exports, autosave
- **Export JSON** — tool, exportedAt, lang, date, focusGoal, dailyTargetMin, timer, stats, week (7 days), tags, focusByTag, sessions, distractionTop3, distractions.
- **Export CSV** — UTF-8 BOM spreadsheet: summary block, week block, focus_by_tag, sessions, distractions_top3, distractions_all.
- **Print / Save as PDF** — `@media print` prints only the sheet on **one A4 portrait page**.
- **localStorage autosave** on every change (`Saved · HH:MM`, key `naengsu-deep-work-08-v1`); **Reset** returns to a blank sheet after a confirm dialog.

### 6 — Quiet CTAs (all real, live links, `utm_source=webtool8&utm_medium=organic`)
- **Free tools 01–07**: `prompt-builder` · `habit-tracker` · `weekly-timeblock` · `work-email-builder` · `okr-roadmap` · `subscription-audit` · `meeting-cost`, plus the **Hub**
- **Gumroad free starters ($0+)**: `monday-reset-meeting-pack` · `2027-90-day-okr-quarterly-review-pack`
- **Gumroad paid guide 10**: `2027-meeting-decision-os` — $7 → **$3.50** with `LAUNCH50`
- **Gumroad All-in-One bundle**: `all-in-one-2027-bundle` — $39 → **$19.50** with `LAUNCH50` (also in the done-CTA ribbon)
- **Etsy 7th listing**: `4646254691` — USD 8.90 — `naengsustudio.etsy.com` only; **Etsy shop** `Live · 7` badge
- **Amazon live 2**: `B0HX4DQXVJ` Kindle $7.99 · `B0HX4LBDPH` Paperback $14.99
- **Ad slots**: three empty reserved containers (`#ad-slot-top`, `#ad-slot-side`, `#ad-slot-inline`) that collapse when empty (`display:none`) — no ad script is loaded.
- **`www.` Etsy links 0 occurrences · paid Korean Notion product-id fragment 0 occurrences · KDP titles under review 0 mentions** — the first two are enforced by the publish script.
- Footer carries the **AI disclosure**.

### SEO from day one
- `<meta name="robots" content="index,follow,max-image-preview:large">`, canonical `https://aniag8043-debug.github.io/deep-work-timer/`, OG/Twitter cards, JSON-LD `WebApplication`.
- `sitemap.xml` and `robots.txt` shipped in the same first publish.
- Local fonts (no third-party requests), `assets/og-image-1200x630.jpg`, `assets/favicon.svg`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, full CSS (warm cream editorial system), print stylesheet, 3 reserved ad slots |
| `app.js` | i18n dictionary (EN/KO), state, timer + Web Audio chime, stats, sheet rendering, events, JSON/CSV export |
| `assets/fonts/*.ttf` | EB Garamond · Inter · JetBrains Mono (local, 7 files) |
| `assets/cover-11-meeting-decision-os.jpg` | Cover for Gumroad paid guide 10 (featured card) |
| `assets/cover-7-all-in-one-bundle.jpg` | Cover for the All-in-One bundle card |
| `assets/cover-10-budget-subscription-audit.jpg` | Cover for the Etsy 7th listing card |
| `assets/favicon.svg`, `assets/og-image-1200x630.jpg` | Icon + social preview |
| `build_og.py` | Rebuilds the 1200×630 OG image with Pillow |
| `publish_deep_work_timer.py` | Creates the repo, pushes files with the Git Data API, enables Pages + HTTPS, verifies live |
| `sitemap.xml`, `robots.txt`, `.nojekyll` | SEO + Pages |
| `screenshots/` | Desktop / mobile / print captures (local only, not published) |

## How to publish again

```bash
python3 publish_deep_work_timer.py   # reads $GITHUB_NAENGSUSTUDIO_PAT (vault) — never printed
```

## QA log

_To be filled after live browser QA._
