# Project: Naked Congress

## Domain

nakedcongress.org (already owned by the maintainer). Repo name should be
`naked-congress` for consistency (lowercase, hyphenated, matching common GitHub
convention) unless the maintainer prefers otherwise.

## Mission

Make it easy for any citizen to understand what their federal representatives are
actually doing — when Congress is in session, who represents them, and (in later
phases) what legislation is being debated, who's funding campaigns, and how public
money is spent on running congressional offices.

This project is a **free public service**. It is **open source under the AGPL-3.0
license** (see LICENSE — fetch the official text from
https://www.gnu.org/licenses/agpl-3.0.txt rather than reproducing it from memory).
AGPL was chosen deliberately: if someone hosts a modified version of this project as
a service, they must release their changes too. This is meant to prevent the
project's tooling — built on public, taxpayer-funded data — from being taken
private or paywalled.

The maintainer (project owner) does not have a professional software development
background and is learning as we build. **Explain what you're doing in plain
language before you do it, especially for anything unfamiliar (new tools, new
dependencies, new concepts). Ask before installing anything not already agreed to
here.**

## Core principles (non-negotiable)

1. **Objectivity over editorializing.** This tool presents data — floor time,
   votes, spending, bill topics — and lets the reader draw their own conclusions.
   It never labels legislation, topics, or members as "important," "substantive,"
   "distraction," or similar. Where legislation needs a category, use the official
   policy-area/subject terms assigned by Congress.gov — never an invented or
   editorial label.
2. **Visual neutrality — no red/blue partisan coding, anywhere.** Party
   affiliation is shown as **text/abbreviation only — "D," "R," "I," "G," or
   other party abbreviation as applicable — never as a color swatch, colored
   background, or colored text.** This applies everywhere party appears, not
   just the representative directory. The full visual system (palette,
   iconography) is specified in `design-brief.md` — read it before building any
   UI, not just the representative page.
3. **Cite official sources only, and show your work to the reader.** Every data
   point on the site should trace back to an official government source
   (Congress.gov, GovInfo, Senate.gov, House.gov, the FEC, etc.). No scraping of
   unofficial third-party aggregators as a source of truth. Beyond just using
   good sources internally: **every page should show the reader where the data
   came from, with an actual clickable link to the primary source**, so they can
   verify it themselves rather than take the site's word for it. This is core to
   the transparency mission, not an afterthought.
4. **Accuracy over completeness.** If a data source is ambiguous, unconfirmed, or
   its current format hasn't been verified, say so in code comments and to the
   maintainer rather than guessing or silently filling gaps.
5. **Accessible, plain-language output.** This is for ordinary citizens, not
   policy professionals. Avoid unexplained jargon in the UI.
6. **Mobile-responsive by default.** A large share of visitors will be on a
   phone. Every page must work cleanly at phone width, not just desktop — this
   is a requirement, not a stretch goal.
7. **Beginner-maintainable code.** The maintainer will need to read and understand
   this code. Prefer clarity over cleverness. Comment generously, especially in
   any data-fetching/parsing scripts explaining *why*, not just *what*.
8. **Privacy-respecting analytics only.** The site should use a cookie-free,
   privacy-respecting analytics tool (e.g., Plausible, Umami, or GoatCounter —
   **TO VERIFY BEFORE BUILDING:** confirm current features/self-hosting options
   for whichever is chosen, don't assume from memory) so the maintainer can see
   basic usage patterns (which pages get used, roughly how many visitors) to
   guide future improvements. The site must state explicitly, visibly, in plain
   language, that it does not use tracking cookies and does not sell or share
   visitor data with third parties — this should appear somewhere a visitor
   will actually see it, not just buried in a policy page.

## Current phase: MVP — two pages only

Build **only** the two pages below. Do not add campaign finance data, bill
tracking, C-SPAN/transcript features, comments, user accounts, or a database in
this phase — see "Future phases" at the bottom for why, and don't build toward
them prematurely.

## Tech stack (MVP)

- Plain **HTML, CSS, and vanilla JavaScript** — no framework, no build step.
- Data stored in **static JSON files** in a `/data` folder, regenerated
  periodically by small, well-commented Node.js or Python scripts (your choice —
  pick whichever you can explain most simply) — not a live database or backend.
- Hosted on **GitHub Pages** (free, and it's the same platform used for version
  control).
- Version control via **git**, repository on **GitHub**, public visibility.

## Proposed repo structure

```
/
├── index.html              # Calendar page (landing page)
├── representatives.html    # Representative directory page
├── /css
│   └── style.css
├── /js
│   ├── calendar.js
│   └── representatives.js
├── /data
│   ├── session-calendar.json
│   └── members.json
├── /scripts                # Data-refresh scripts (run manually for now)
│   ├── fetch_session_calendar.py
│   └── fetch_members.py
├── LICENSE
├── README.md
└── CLAUDE.md
```

## Data sources

### Congress.gov API (members, committees)
- Official Library of Congress API. Requires a free API key from
  https://api.congress.gov/sign-up/.
- Rate limit: 5,000 requests/hour (confirmed from official GitHub docs as of this
  writing — reconfirm if you hit unexpected limits, rate limits can change).
- **TO VERIFY BEFORE BUILDING:** the exact current endpoint paths and response
  schema for the `/member` endpoint. Read the live docs at https://api.congress.gov/
  directly — do not assume field names from memory or from this document.

### Congressional session calendar
- **Senate:** official "Tentative Schedule" page at
  https://www.senate.gov/legislative/[year]_schedule.htm — a plain HTML table
  listing state work periods (recess ranges) and federal holidays. Days not
  listed as a state work period or holiday = Senate in session. This is the
  primary source for the Senate side.
- **House:** official calendar table at https://www.house.gov/legislative-activity
  — a real HTML month-grid (not a PDF) with a legend distinguishing "District work
  periods," "Days in session," "Federal holidays," and "Event," shown as a rolling
  ~3-month window. **TO VERIFY BEFORE BUILDING:** inspect the actual page markup
  (CSS classes on each day cell) to confirm how session/recess status is encoded
  in the HTML, since this wasn't confirmed from a text-only fetch. There is also a
  "subscribable and embeddable" calendar at https://www.house.gov/voting-days that
  appeared to be a JavaScript-rendered widget — check whether it exposes an
  underlying .ics/iCal feed URL, which would be easier to parse than the HTML
  table if it exists.
- Do **not** use the official House or Senate PDF calendars as a primary data
  source — they're color-coded graphics, not structured data, and are hard to
  parse reliably. Fine to use only as a manual visual cross-check.
- Do not use unofficial third-party "combined calendar" PDFs (law firms,
  associations, etc.) as a source of truth — official sources only.

### Representative photos
- **TO VERIFY BEFORE BUILDING:** no official government API confirmed to serve
  member photos directly. There is reportedly a community-maintained open dataset
  of member photos and biographical data (historically associated with the
  "unitedstates" open-government project on GitHub) — confirm this still exists
  and is current before relying on it. If no reliable open source is confirmed,
  fall back to linking to the member's official government website rather than
  hosting/guessing at an image.

## Page 1: Congressional Session Calendar (landing page, `index.html`)

**Format: an actual calendar grid** (day cells laid out by week/month, like a
real wall calendar), not a list or agenda view. Each day cell should be
**labeled with text** — "House," "Senate," "Both," "Recess," "Holiday" (or a
short abbreviation with a legend) — not conveyed by color alone. Color may be
used *in addition to* the text label for quick scanning, but the text label is
the source of truth and must be present and readable at a glance, including for
colorblind users and screen readers.

**Default view:** the **next 4 weeks** from today.

**From the default view, the user can:**
- Toggle to see the **previous 4 weeks**.
- Navigate to a **3-months-forward** view.
- Navigate to a **3-months-back** view.

**Design notes:**
- Clearly distinguish House-only session, Senate-only session, both chambers in
  session, full recess, and federal holiday — five genuinely distinct states,
  each with its own text label.
- **TO VERIFY BEFORE BUILDING:** check whether the House's official calendar
  source distinguishes ordinary in-session days from *pro forma* sessions
  (brief, business-free sessions held specifically to avoid triggering recess-
  appointment rules). If that distinction exists in the source data, preserve
  it and label it accurately rather than showing a pro forma day as a normal
  working session — collapsing the two would be misleading on a site whose
  whole purpose is accuracy.
- State the "as of" / last-updated date for the underlying data somewhere
  visible, since this is a periodically-refreshed static file, not a live feed.
- Include a visible, clickable link to the primary source (Senate.gov / House.gov
  schedule pages) so a reader can verify the calendar themselves.
- Not applicable to non-voting delegates — this page is chamber-schedule data,
  not member-specific.

## Page 2: Representative Directory (`representatives.html`)

**Scope:** both chambers — all sitting Senators and Representatives — **plus
non-voting delegates and the resident commissioner** (DC, Puerto Rico, Guam,
American Samoa, U.S. Virgin Islands, Northern Mariana Islands). Delegates must
be clearly labeled as non-voting members, not silently mixed in as if they were
voting Representatives — this is an accuracy requirement, not a display
preference.

**Browse/filter:** by state/territory at minimum (dropdown or search). Consider
also allowing filter by chamber (House/Senate) and by voting/non-voting status.

**Fields per representative (MVP default set):**

| Field | Source |
|---|---|
| Name | Congress.gov API |
| Photo | TBD — see "Representative photos" above |
| Party | Congress.gov API — **display as text abbreviation only ("D"/"R"/"I"/"G"/other) — never as a color swatch or colored background/text. See core principle #2.** |
| Chamber | Congress.gov API |
| State/territory (+ District if House) | Congress.gov API |
| Voting status | Congress.gov API — clearly label non-voting delegates/resident commissioner |
| Years in office / first elected | Congress.gov API |
| Official website & DC office contact | Congress.gov API |
| Committee assignments | Congress.gov API |

Do **not** include social media handles or any engagement/commentary features in
this phase. Include a visible, clickable link to the source record on
Congress.gov for each representative, so a reader can verify the data
themselves.

## Data refresh process

Data is not live. `/scripts` contains small scripts the maintainer runs manually
to regenerate the JSON files in `/data`. Each script should:
- Print plain-language progress messages (the maintainer is non-technical).
- Fail loudly and clearly if a source's format has changed, rather than silently
  producing bad data.
- Write a timestamp into the output JSON so the site can display "data current as
  of [date]."

## Future phases (do not build yet — noted here so scope stays contained)

- Legislation tracker tagged by official Congress.gov policy area (objective,
  no editorial labeling).
- Amendment tracking.
- Campaign finance data via the FEC's OpenFEC API (not yet researched in depth —
  verify current API status before scoping).
- Office spending data via the House's quarterly Statement of Disbursements and
  the Senate equivalent (not yet identified — verify before scoping).
- Congressional Record floor-speech transcripts via the GovInfo API.
- Roll-call vote participation (a real, official proxy for "did they show up and
  vote" — distinct from physical attendance, which isn't systematically tracked
  anywhere official).
- Comments / community engagement — this requires user accounts, a real backend
  and database, and a moderation policy. Treat as a distinct project phase with
  its own planning, not an incremental add-on.
- Eventually reorganizing under a nonprofit legal entity if the project grows —
  not a near-term concern.

## Working agreement

- Ask before adding any dependency, library, or tool not listed here.
- Ask before restructuring the repo layout described above.
- If a data source turns out not to work as described in this file, stop and
  flag it rather than substituting an unverified alternative.
- Keep commits small and describe them in plain language.
