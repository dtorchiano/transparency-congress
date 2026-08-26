# Project: [Working Title TBD] — Congressional Transparency Project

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
2. **Cite official sources only.** Every data point on the site should trace back
   to an official government source (Congress.gov, GovInfo, Senate.gov, House.gov,
   the FEC, etc.). No scraping of unofficial third-party aggregators as a source
   of truth.
3. **Accuracy over completeness.** If a data source is ambiguous, unconfirmed, or
   its current format hasn't been verified, say so in code comments and to the
   maintainer rather than guessing or silently filling gaps.
4. **Accessible, plain-language output.** This is for ordinary citizens, not
   policy professionals. Avoid unexplained jargon in the UI.
5. **Beginner-maintainable code.** The maintainer will need to read and understand
   this code. Prefer clarity over cleverness. Comment generously, especially in
   any data-fetching/parsing scripts explaining *why*, not just *what*.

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

**Default view:** the **next 4 weeks** from today, showing per day: House in
session / Senate in session / both / neither (recess) / federal holiday.

**From the default view, the user can:**
- Toggle to see the **previous 4 weeks**.
- Navigate to a **3-months-forward** view.
- Navigate to a **3-months-back** view.

**Design notes:**
- Clearly distinguish House-only session days, Senate-only session days, both
  chambers in session, and full recess — these genuinely differ and conflating
  them would be inaccurate.
- Label federal holidays distinctly from ordinary recess days.
- State the "as of" / last-updated date for the underlying data somewhere visible,
  since this is a periodically-refreshed static file, not a live feed.

## Page 2: Representative Directory (`representatives.html`)

**Scope:** both chambers — all sitting Senators and Representatives.

**Browse/filter:** by state at minimum (dropdown or search). Consider also
allowing filter by chamber (House/Senate).

**Fields per representative (MVP default set):**

| Field | Source |
|---|---|
| Name | Congress.gov API |
| Photo | TBD — see "Representative photos" above |
| Party | Congress.gov API |
| Chamber | Congress.gov API |
| State (+ District if House) | Congress.gov API |
| Years in office / first elected | Congress.gov API |
| Official website & DC office contact | Congress.gov API |
| Committee assignments | Congress.gov API |

Do **not** include social media handles or any engagement/commentary features in
this phase.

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
