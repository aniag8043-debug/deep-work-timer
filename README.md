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

## QA log (2026-12-23, live browser + DOM)

- **i18n**: `en` 237 keys = `ko` 237 keys (0 diff); HTML `data-i18n*` keys 157 + JS `ui[...]` keys 85 → missing 0 in either language. `esprima` parse OK.
- **Timer (25/5)**: Start → 24:57 after ~3.8 s, Running chip, Start disabled / Pause enabled; Pause at 24:46 → Paused; reload restores the paused countdown at 24:46 from `localStorage` (never auto-runs after reopening).
- **Focus completion (custom 1 / 1)**: focus block ended at 01:00 → session logged automatically as `12/23 03:10 · 1 min · Writing · Draft the 2027 Q1 plan`; phase switched to **Break** and the break auto-started (`00:56`, Running); toast `Focus session logged · 1 min`; Today 1h 40m → 1h 41m, 4 sessions, week 3h 21m, Writing 3 sessions. Break end → phase **Focus** `01:00` `Ready` (not running), toast `Break over — ready for the next focus.` Both completions call `playChime()` (Web Audio `OscillatorNode` + `GainNode`, 3-note focus / 2-note break sequence); Sound toggle OFF → `🔕 Sound OFF` + toast, ON → test chime + toast `Sound on — chime tested.`
- **Presets & custom**: 90/20 click → clock `90:00`, inputs 90 / 20, `mode=ultradian`, toast `Timer preset: 90 / 20 · Ultradian`; editing a length switches `mode=custom` and resets the timer to the start of a focus block.
- **Sample day (EN, Wed Dec 23 2026)**: 6 sessions · Today `1h 40m` (83% of 2h) · This week `3h 20m` · Sessions today `3` · Streak `3 d` · avg `33 min`; bars Mon 75 / Tue 25 / Wed 100 (today highlighted); **Focus by tag** Writing 2 · 1h 40m · 50%, Deep work 2 · 50 min · 25%, Learning 2 · 50 min · 25%; **Top distractions** Phone ping 3× 50%, Slack message 2× 33%, Quick coffee 1× 17% (6 logged); Session log Total 200. KO sample mirrors it (`1시간 40분`, `3시간 20분`, `3일`, `평균 세션 33분`).
- **Tags**: `+ Add tag` → 6 / 8 (new row focused); renamed to `Client A`; selected radio → timer meta `Tag: Client A`; manual `+ Log a session` logged under Client A; deleting the tag folded its session into the `No tag` bucket, active tag fell back to the first tag, count 5 / 8.
- **Distraction log**: added `Email ding` → list updated and Top 3 showed `Email ding 1× 14%` (7 logged); remove-one (`×`) → back to 6 logged, Quick coffee returned to #3.
- **Reset**: confirm dialog (`Clear every session, tag and distraction and start again?`) → blank sheet, localized default tags, 25 / 5, 120 min target, and preset pressed-state corrected to 25 / 5.
- **EN ↔ 한 toggle**: 271–273 DOM lines swapped per toggle; title/meta description, `<html lang>`, sheet language tag and every static label switch; user data (tags, sessions, distractions) stays as typed.
- **Export JSON** (4,746 B): `tool, exportedAt, lang, date, focusGoal, dailyTargetMin, timer, stats, week (7 days), tags, focusByTag, sessions, distractionTop3, distractions` — e.g. `stats.todayMin 102`, `todaySessions 5`, `weekMin 202`, `avgSessionMin 25`, `streakDays 3`, `timer.mode "custom"`, `focusMin 1`, `breakMin 1`, `remainingSec 60`, `soundOn true`.
- **Export CSV** (1,827 B, UTF-8 BOM, 55 lines): summary block (14 rows) + week block + focus_by_tag + sessions (8 rows) + distractions_top3 (3) + distractions_all (7) + blank-line section separators.
- **Print / PDF**: KO sample 211,464 B → **1 page** (594.96 × 841.92 pt, A4 portrait); EN sample 96,250 B → **1 page**. Rendered page-1 PNGs reviewed (header, 4 KPIs, weekly SVG chart, tag table, distraction Top 3, session table, footer fit one page).
- **Layout**: 1920 px — `innerWidth 1920`, `document.scrollWidth 1905` (no horizontal overflow). Mobile 390 px (same-origin iframe wrapper, removed afterwards) — `innerWidth 390`, `docScrollWidth 390`; the sheet's two columns collapse to one; Session log table sits in `.table-scroll` (client 316 / scroll 460) with `Swipe the table sideways →` hint.
- **Links**: 47 `href`s (41 external) — all external links carry `utm_source=webtool8&utm_medium=organic` except the canonical URL and the YouTube channel; `LAUNCH50` 14, Gumroad 8, Amazon 6 (2 ASINs: `B0HX4DQXVJ` · `B0HX4LBDPH`), Etsy 7 (all `naengsustudio.etsy.com`, listing `4646254691`), hub 7; `www.` Etsy links **0** · paid Notion product-id fragment **0** · KDP titles under review **0** mentions; 2 script tags (JSON-LD + app.js), third-party resource requests **0**.
- **Ad slots**: `#ad-slot-top`, `#ad-slot-side`, `#ad-slot-inline` present and empty → computed `display:none`; no ad script loaded.
- **Fixed during QA**: (1) timer mini-stats label `sessions today` overflowed its cell → label `today` / `오늘` + wrap allowed; (2) tag table squeezed `Deep work` onto two lines → sheet columns `1.3fr / 0.9fr`, share bar 20 px, tighter cell padding; (3) preset `aria-pressed` stayed on the old preset after Reset → `syncPresetButtons()` added to `renderAll()`; (4) cache-bust `app.js?v=2`.
- **Screenshots** (`screenshots/`, `read_file` reviewed): desktop EN top, builder, sheet, resources, resources2, books, footer; desktop KO top, builder, sheet; mobile 390 EN top, controls, timer, sheet, resources; print EN & KO PDF + page-1 PNG.

## Commits (main)

`2175223f6b` initial deploy → `d4f211e875` QA fixes (labels · tag table · preset pressed-state) → `a056902e76` `app.js?v=2` → `bd292d369b` temporary `qa-mobile.html` → `3a3c3457ca` remove `qa-mobile.html` (verified 404) → final README QA-log commit.
