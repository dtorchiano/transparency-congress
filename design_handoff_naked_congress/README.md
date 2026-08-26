# Handoff: Naked Congress — session calendar + representative directory

## Overview

Naked Congress (nakedcongress.org) is a free, open-source, non-partisan civic tool. This
handoff covers the first two pages:

1. **Session calendar** (landing page) — a real calendar grid showing, day by day, whether
   the House, the Senate, both, neither (recess) or a federal holiday is in effect, plus a
   plain-language headcount of how many of the 535 members are due in the Capitol.
2. **Representative directory** — a filterable list of members by state and chamber.

A third view, **Design directions**, is a review artifact only (it documents the colour and
flag-mark options that were considered). **Do not ship it.** It is reachable from the footer
link "Design directions (1a–1f)" — delete that link and the view when implementing.

## About the design files

`naked-congress-prototype.html` in this bundle is a **design reference created in HTML** — a
self-contained prototype showing intended look, copy and behavior. It is **not production
code to copy**. The task is to recreate these designs in the target codebase using its
established framework, patterns and libraries; if no codebase exists yet, pick the
appropriate stack (a static-first framework such as Astro, Next.js or SvelteKit suits this
content) and implement there.

Two things in the prototype are prototype-only scaffolding and must be replaced, not ported:

- **The schedule data is synthetic.** `statusFor(date)` generates a plausible pattern from a
  14-week rotation. Replace it with the published House and Senate calendars.
- **The member data is a 20-record sample** covering CA, GA, NY, PA, TX, with initials
  instead of portraits. Replace with the full 535 from an authoritative source
  (congress.gov / unitedstates/congress-legislators).

## Fidelity

**High fidelity.** Colours, type, spacing, states and copy are final. Recreate pixel-for-pixel
using the codebase's own primitives. Everything below is exact and measured from the
prototype.

---

## Design tokens

### Colour — the committed system

The site runs on a single purple, chosen so no screen reads as red (Republican-coded) or blue
(Democrat-coded) territory. The selected direction is **1c "Civic violet"**.

| Token | Hex | Role | Contrast |
|---|---|---|---|
| `--np` | `#722989` | Primary. Buttons, links, eyebrows, stat figures, focus ring, chips, top rules | 8.7:1 with white text |
| `--npd` | `#4d1a5d` | Deep. "Both chambers" calendar cells, footer, hero scrim, flag canton | 13.2:1 with white text |
| `--npt` | `#f8f0fa` | Lightest tint. "Senate only" cells, monogram tiles, specimen backgrounds | — |
| `--npt2` | `#ecdaf1` | Mid tint. "House only" cells, `::selection` | — |
| `--npl` | `#dfc7e7` | Purple hairline. Card top borders, dashed empty state, flag mark ring | — |
| `--ink` | `#191919` | Body text | 16.6:1 on white |
| `--ink2` | `#575757` | Secondary text, weekend date numbers, control borders | 7.2:1 on white |
| `--line` | `#e6e6e6` | Neutral hairline / grid gap | — |
| — | `#ffffff` | Page background (always) | — |
| — | `#fafafa` | Weekend cell fill | — |
| — | `#f2f2f2` | Federal holiday cell fill | — |

Two alternates were built and rejected; keep them only if you want a themeable build:
`royal` (`--np #611d72`, `--npd #41134e`, `--npt #f6f0f8`, `--npt2 #e8dbee`, `--npl #dcc9e3`)
and `aubergine` (`#4b2451` / `#331838` / `#f4f0f5` / `#e4dae6` / `#d5c9d8`).

**Hard colour rules — these are the brief, not preferences:**

- **Red and blue appear nowhere in the UI.** No party colours, no tricolor, no accent pair.
  (`--flag-red #9b2b23` / `--flag-blue #1f3f74` exist in the prototype only for the unused
  "thirteen-stripe rule" flag option; drop them.)
- **Party affiliation is always text.** Never a swatch, coloured chip, coloured text or
  background. It renders as `D — Democrat`, `R — Republican`, `I — Independent`,
  `G — Green` in a definition list.
- **Never encode calendar status by colour alone.** Every day carries a written label, a
  headcount sentence, and two chamber chips. Colour is the third, redundant channel.
- Avoid `#005ea2` (US Web Design System blue), Public Sans, blackletter/heavy serif
  mastheads, and anything resembling an official seal.

### Typography

**Plus Jakarta Sans** only (Google Fonts, weights 400/600/700/800). Fallback stack:
`'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`.

| Role | Size / weight | Tracking | Notes |
|---|---|---|---|
| Body base | 17px / 400, line-height 1.5 | — | Never below 16px anywhere |
| Hero h1 | 44px / 800, line-height 1.08 | −0.02em | `text-wrap: pretty` |
| Page h2 | 38px / 800, line-height 1.1 | −0.02em | Two-part: lead line in `--ink2` 700, payoff in `--ink` 800 |
| Section h3 | 22px / 800 | −0.015em | |
| Eyebrow | 13px / 700, uppercase | 0.14em | `--np` on page, `--ink2` in cards |
| Stat figure | 46px / 800, line-height 1 | −0.03em | `--np` |
| Card title | 19px / 800 | −0.015em | |
| Calendar date | 19px / 800 | −0.02em | Underlined when it is today |
| Cell status label | 14px / 700 | — | |
| Cell headcount | 12px / 600 | — | `--ink2`, or `#e8dbee` on `--npd` |
| Controls / pills | 15px / 700 | — | |
| Table / meta / legend copy | 15px / 400–700 | — | |
| Footer legal | 14px / 400, opacity .72 | — | |

Headlines are sentence case and split in two parts (de-emphasised lead line, emphasised
payoff). Eyebrows are uppercase with wide tracking. Buttons and nav are sentence case.
No emoji anywhere.

### Spacing, shape, elevation

- Container: `max-width 1200px`, side padding 24px, centred.
- Page block padding: `44px` top, `72px` bottom.
- Section rhythm: 40–56px between blocks; 20–26px inside cards.
- Grid gaps: 20px (rep cards), 24px (specimen cards), 26px (stats), 1px (calendar cells — the
  gap itself is `--line`, so the grid reads as hairline-ruled).
- **Shape: two states only.** Content is hard-edged (`border-radius: 0` — cards, calendar
  cells, legend swatches, monograms, badges). Controls are full pills (`border-radius: 999px`
  — buttons, nav, chamber filter). Form fields are the single 8px exception.
- No shadows anywhere. Separation is 1px hairlines: `--line` for neutral, `--npl` for the 5px
  purple top rule on primary cards.
- Emphasis device: `border-top: 5px solid var(--np)` on the "today" card and the filter panel.

---

## Screens

### 1. Global chrome

**Masthead** (`border-bottom: 1px solid --line`; container padding 18px 24px; flex row,
gap 20px, wraps):

- **Flag mark**, 48×32px, `box-shadow: 0 0 0 1px var(--npl)`:
  - 13 horizontal stripes via
    `repeating-linear-gradient(180deg, var(--np) 0 2.462px, #fff 2.462px 4.923px)`
  - canton: 20.8×17.2px, `--npd`, top-left, containing a 4×3 CSS grid of 4.2px white stars
    (`clip-path: polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)`),
    1px padding, items centred.
  - `role="img"`, `aria-label="Naked Congress mark: an American flag rendered entirely in purple"`.
  - **This is the site's single flag moment.** All purple, no red, no blue. Do not repeat the
    mark elsewhere, do not add flag imagery to any other surface.
- **Wordmark**: "Naked Congress", 23px/800, −0.02em, line-height 1. Below it the tagline
  "Nothing hidden. No spin." at 12px/uppercase/0.14em tracking, `--ink2`, 5px top margin.
  Both wrapped in a link to the calendar page.
- **Nav** (right, `margin-left:auto`, `flex: 0 0 auto`, `white-space: nowrap`, gap 6px): two
  pills, "Session calendar" and "Representatives". Active pill = `--np` fill, white text,
  1px `--np` border, `aria-current="page"`. Inactive = white fill, `--ink` text, 1px `--ink2`
  border.

**Footer** (`--npd` background, white text):

- Row one, container padding 44px 24px, `justify-content: space-between`, wraps: brand block
  (20px/800 name + 16px description at 78% opacity, max-width 26em) and two link columns
  ("Pages", "Sources") with 12px uppercase 0.14em headings at 60% opacity, gap 44px.
- Row two, separated by `1px solid rgba(255,255,255,.18)`, padding 16px 24px: `nakedcongress.org`
  left, `Public domain data · 2026` right, 14px at 72% opacity.
- Footer links are white; the "Design directions (1a–1f)" link is review scaffolding — remove.

**Skip link**: first focusable element, `href="#main"`, off-screen at `left:-9999px`, white
background, 10px 16px padding when focused.

### 2. Session calendar (landing, `data-screen-label="Session calendar"`)

Order of blocks:

1. Eyebrow "SESSION CALENDAR" (`--np`).
2. h2 — lead line `When Congress is working,` in `--ink2` 700, payoff `and when it isn't.`
   in `--ink` 800. Max-width 22em.
3. **Today card** — `border: 1px solid var(--npl)`, `border-top: 5px solid var(--np)`,
   padding 22px 24px, flex row (wraps), gap 18px 32px, baseline-aligned. Left: eyebrow
   "TODAY" + date at 24px/800 ("Wednesday, August 26"). Right: status sentence at 17px
   `--ink2`, max-width 34em, e.g. "Recess — neither chamber sits. No members are due in the
   Capitol today." or "Both chambers in session. 535 of 535 members are due in the Capitol
   today — 435 House, 100 Senate."
4. **Stat band** — 3 columns (1 on mobile), gap 26px, each with `border-top: 1px solid --line`,
   16px top padding, a 46px/800 `--np` figure and a 16px `--ink2` caption (max-width 20em).
   Figures are computed from the schedule for the current calendar year: days with at least
   one chamber sitting; days both chambers sat; and the constant `535` — "members tracked —
   100 senators, 435 House seats". This is a credibility device; keep the numbers derived, never
   hard-coded.
5. **Controls row** — `justify-content: space-between`, wraps, gap 12px 20px.
   - Left: span toggle, `role="group" aria-label="How much to show"`, pills "4 weeks"
     (default) and "3 months" (13 weeks). Switching span resets the offset to 0.
   - Right: "← Previous 4 weeks" / "Today" / "Next 4 weeks →" pills. Labels change to
     "Previous 3 months" / "Next 3 months" in the 13-week span. Prev/next move the window by
     exactly one span; "Today" is the active-styled pill when offset is 0.
6. **Range label** — 20px/800, `aria-live="polite"`, e.g. "August 23 – September 19 · from
   today". Announces on every navigation.
7. **The grid** (≥760px) — weekday header row (7 columns, `Sun…Sat`, 12px/700 uppercase
   0.14em, `--ink2`, padding 8px 10px), then one 7-column grid per week, `gap: 1px` on a
   `--line` background so every cell is hairline-separated.

   Each cell: `min-height 96px`, padding 10px, `display: flex; flex-direction: column`.
   - Top row: date number (19px/800) left; month abbreviation (11px/700 uppercase 0.12em,
     75% opacity) right — shown only on the 1st of a month and on the very first cell of the
     view.
   - Bottom block (`margin-top: auto`): status label, then headcount line, then the two
     chamber chips.
   - **Chamber chips** — 20×20px, 11px/800, centred, 1px border. In session: filled square
     (`--np` fill / white text, `border-radius: 3px`; on `--npd` cells the fill inverts to
     white on `--npd`). Out: outlined circle (transparent fill, `border-radius: 10px`). "H"
     and "S". `aria-hidden` — the screen-reader sentence carries the same fact.
   - **Today** is marked with `box-shadow: inset 0 0 0 3px var(--np)` plus an underlined date
     number.
   - Each cell contains a visually-hidden sentence (the standard clip-rect pattern) reading
     e.g. "Wednesday August 26: Recess — neither chamber sits, Nobody in (today)".

   | Status | Fill | Label | Headcount | Chips |
   |---|---|---|---|---|
   | Both chambers | `--npd`, white text | `Both` | `All 535 in` | H filled, S filled |
   | House only | `--npt2`, `--ink` | `House` | `435 of 535 in` | H filled, S outlined |
   | Senate only | `--npt`, `--ink`, **plus** `repeating-linear-gradient(135deg, rgba(0,0,0,.07) 0 1px, transparent 1px 7px)` hatch | `Senate` | `100 of 535 in` | H outlined, S filled |
   | Recess | `#fff`, `--ink2` | `Out` | `Nobody in` | both outlined |
   | Federal holiday | `#f2f2f2`, `--ink2` | `Holiday` | `Nobody in` | both outlined |
   | Weekend | `#fafafa`, date in `--ink2` | *(none)* | *(none)* | none |

   The Senate hatch is deliberate: House and Senate tints are close in value, so the two are
   also separated by texture, label and chip pattern.

8. **Mobile agenda** (<760px) — replaces the grid entirely; do not shrink the grid. One block
   per week: a 13px/700 uppercase 0.14em `--ink2` heading with the full range ("August 30 –
   September 5"), then Mon–Fri rows inside a `1px solid --line` box with 1px gaps. Each row:
   12px 14px padding, day label ("Mon 24") in a fixed 82px column, then status label +
   headcount, then the chips pushed right. A closing white row states the weekend in day
   order: "Sun 23 and Sat 29 — neither chamber sits".
9. **Legend** — `1px solid --line`, padding 20px 22px, heading "WHAT THE LABELS MEAN", then a
   2-column (1 on mobile) grid, gap 16px 28px. Six entries: the five statuses (each with a
   74px-min swatch rendered in that status's exact fill, showing its label text, and a title
   that includes the headcount — "Both chambers — 535 members in") plus a sixth explaining the
   chips: "A filled square means that chamber sits; an outlined circle means it does not."
   Closing line: "Every day carries a written label. Colour only repeats what the words
   already say."
10. Data provenance line, 15px `--ink2`.

### 3. Representative directory (`data-screen-label="Representative directory"`)

1. Eyebrow "WHO REPRESENTS YOU"; h2 lead "Two senators, one House member." / payoff
   "Here they are."
2. **Filter panel** — `1px solid --line` with `border-top: 5px solid var(--np)`, padding
   20px 22px, flex row, gap 18px 24px, `align-items: flex-end`, wraps to a column on mobile.
   Fields are labelled with 14px/700 labels, 7px gap:
   - **State** — `<select>`, min-width 220px, padding 11px 14px, `1px solid --ink2`,
     `border-radius: 8px`. Options: "All states" plus all 50 states by full name.
   - **Chamber** — `role="group"`, three pills: "Both chambers" (default), "Senate", "House",
     `aria-pressed` on each.
   - **Search by name** — `<input type="search">`, `flex: 1 1 200px`, same field styling,
     placeholder "Start typing a name". Filters case-insensitively on substring as you type.
   - The panel is a `<form>` with submit prevented; filtering is live.
3. **Result line** — 17px `--ink2`, `aria-live="polite"`: "4 members shown for Texas." /
   "20 members shown across the sample states."
4. **Card grid** — 3 columns (1 on mobile), gap 20px. Card: `1px solid --line`, padding 20px,
   flex column, gap 14px.
   - Header row: 56×56px monogram tile (`--npt` fill, `--np` initials, 19px/800, square,
     `aria-hidden`) + name (19px/800) and a 15px `--ink2` line
     "Senator, California · Senate" or "New York, 14th district · House".
   - `<dl>` grid (`auto 1fr`, gap 6px 14px, 15px): **Party** → `D — Democrat` (700 weight,
     text only, no colour); **In office** → "Since 2019 · 7 years" (singular "1 year";
     "first year" for a 2026 arrival); **Committees** → semicolon-separated list, or
     "No standing committee assignment".
   - Footer link, `margin-top: auto`, 15px/700: "Official site and contact ↗" → the member's
     official page.
   - Photographs: when real portraits are wired in, keep the 56px square, no rounding, and
     keep the monogram as the fallback. Alt text should be the member's name; the card text
     already carries the role.
5. **Empty state** — replaces the grid when no records match: `1px dashed var(--npl)`, padding
   36px 24px, centred. "No records in this preview for Ohio." plus an explanatory line. In
   production this becomes a genuine no-match message for the search term.

---

## Interactions & behavior

- **Navigation** is client-side view switching in the prototype; in production these are two
  routes (`/` for the calendar, `/representatives` for the directory). Filter state should live
  in the query string (`?state=TX&chamber=senate&q=`) so a filtered directory is linkable, and
  the calendar window likewise (`?span=4&offset=0`).
- **Calendar navigation**: `offset` is measured in weeks and moves by exactly `span` weeks.
  `span` is 4 or 13. Changing span resets offset to 0. The window always starts on the Sunday
  of the current week plus the offset.
- **Focus**: `:focus-visible { outline: 3px solid var(--np); outline-offset: 2px }` globally.
  Every pill, select, input and link must show it. Never remove outlines.
- **Hover**: links darken from `--np` to `--npd` and thicken the underline from 1px to 2px.
  Pills darken one step. No lift, no shadow, no scale on content.
- **Motion**: there is none beyond hover colour changes. Honour
  `@media (prefers-reduced-motion: reduce)` by collapsing any transition you add to ~0ms.
- **Live regions**: the calendar range label and the directory result line are
  `aria-live="polite"`; they are the only announcements.
- **Responsive**: single breakpoint at **760px** (measured on the page container, not the
  viewport, in the prototype — a CSS media query is fine in production). Below it: calendar
  becomes the agenda list, stats/legend/rep grid become single column, filters stack, nav pills
  wrap. Layout must survive 320px width and 200% text zoom without horizontal scroll.
- **Semantics**: one `<h1>`-level page title per route, `<header>` / `<nav aria-label="Main">` /
  `<main id="main">` / `<footer>` landmarks, `<dl>` for member facts, real `<label>` for every
  field, `<article>` per member card.

## State

| State | Values | Notes |
|---|---|---|
| `route` | calendar \| directory | Real routes in production |
| `span` | 4 \| 13 (weeks) | Default 4 |
| `offset` | integer weeks | Default 0 = current week |
| `stateFilter` | `ALL` or 2-letter code | Default `ALL` |
| `chamber` | `ALL` \| `Senate` \| `House` | Default `ALL` |
| `query` | string | Live substring match on name |
| `isNarrow` | boolean | From container width / media query |

Data needed: (a) a session-status record per date — `{ date, house: bool, senate: bool,
holiday: string|null }`, from the official House and Senate calendars; (b) a member record —
`{ name, state, chamber, seat/district, party, since, committees[], officialUrl, portraitUrl }`.
Both are static enough to build at deploy time and revalidate daily; no client fetching is
required for the initial render, which keeps the pages fast and screen-reader friendly.

## Assets

- **Font**: Plus Jakarta Sans (Google Fonts / self-host). No other typeface.
- **Flag mark**: pure CSS in the prototype (gradient stripes + clip-path stars). Ship it as a
  single optimised SVG — 13 stripes in `#722989` on white, canton in `#4d1a5d`, 12 white
  stars, 1px `#dfc7e7` frame — with the same `aria-label`.
- **No photography is used in the shipped direction.** A photographic flag hero was explored
  (direction 1e) and not chosen; the prototype's drop-slot for it is scaffolding.
- **No icon set.** The only glyphs are the arrows `→` `↗` and the `H`/`S` chamber letters.

## Files

- `naked-congress-prototype.html` — self-contained prototype (open in any browser). Contains
  both pages plus the design-directions review board.
- Source of truth for the design lived in the project as `Naked Congress.dc.html`; this bundle
  is the compiled, dependency-free copy.
