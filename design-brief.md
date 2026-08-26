# Visual Design Brief — Naked Congress

## What this is

**Naked Congress** (nakedcongress.org) — a free, open-source, non-partisan civic
tool. The name itself is part of the brief: "naked" signals exposed, nothing
hidden, no spin — worth letting that idea genuinely inform the design's
attitude (directness, clarity, nothing dressed up or ornamental) rather than
treating the name as just a label to put in a header. Two pages for now: a
congressional session calendar (when Congress is in session vs. out) and a
representative directory (who represents each state). The audience is an
ordinary citizen with no prior knowledge of how Congress works — not policy
professionals, not political insiders.

## The single hardest constraint: read as neutral to everyone

This is the design's real job, harder than it sounds. Two different failure modes
to avoid simultaneously:

**Don't read as partisan cable news.** Fox News (navy #003366 / white / red
#c20017) and Newsmax (explicitly built around a "patriotic tricolor" of blue,
red, and white) both lean on bold red-white-blue combinations. Avoid a literal
tricolor treatment, avoid saturated flag-red paired with navy in a way that
mimics a network bug or ticker.

**Don't read as a "paper of record"** — outlets like The Washington Post
(near-black #231f20, blackletter serif), The Wall Street Journal (ebony #222222
/ azure #4091e0), and The New York Times (black / white / saffron) are widely
perceived as politically coded despite their own claims of objectivity, and their
heavy black serif masthead style specifically signals "legacy newspaper." Avoid
that aesthetic too — no blackletter or heavy traditional serif mastheads, no
newspaper-column layout with hairline rules.

**Don't read as an official .gov site.** Federal sites converge on a specific
look: a particular blue (~#005ea2) and the "Public Sans" typeface (part of the
U.S. Web Design System). Avoid that specific blue and avoid Public Sans, and
avoid any imagery resembling an official seal or emblem.

**Reference point instead:** civic-data nonprofits like OpenSecrets and CREW
(Citizens for Responsibility and Ethics in Washington). OpenSecrets' actual CSS
was inspected directly, giving verified (not estimated) brand colors, ranked by
frequency of use: **#232740** (dark navy/indigo — their true primary color, used
far more than anything else), **#3d71b7** (medium blue — secondary/interactive
accent), **#d73930** (red — reserved strictly for calls-to-action like "Donate"
and "Submit," never used structurally), **#191919** (near-black body text),
**#767676** (secondary gray text), **#ffffff** (white background), and a small
green (~#6dc328) used only as a logo accent. This is a genuine three-tier
system — dominant indigo, secondary blue, rare red-for-action — confirmed from
source, not guessed. CREW's screenshot shows the same underlying pattern (pale
background, dominant navy, red reserved for donation buttons only), though its
saved file only contained a generic CMS default palette rather than verified
brand colors. Clean sans-serif type throughout on both sites — no serif
mastheads. CREW also uses large stat call-outs ("28+ Ongoing lawsuits," "1090+
Records requests") as a credibility device — worth considering here too (e.g.,
"119 days in session this year," "435 House seats tracked").

**Campaign Legal Center — a strong precedent for the flag reference
specifically.** Confirmed real hex values from their page code: #012D3B (deep
navy, near-black), #006c90 (medium teal-blue), #009DD1 (bright cyan/sky blue),
#eceef2 (pale blue-gray for section backgrounds). More useful than the colors
alone: CLC's logo is a small, abstract, diagonal-striped flag mark in navy and
red paired with a plain wordmark — restrained, not literal, not seal-like. Their
homepage hero uses a real photograph of an American flag against open sky, with
a dark overlay behind the headline text, rather than a graphic flag icon. That
combination — an abstract mark for the identity/signature element, a dignified
photographic flag reference for mood/hero imagery — is a strong precedent for
exactly the balance this brief is asking for, and worth citing directly to
Claude Design as an example of the tone to hit (not to copy the mark itself).

## Required elements

- **Plain white background** as the base.
- **Primary color: a strong shade of purple.** This is a deliberate choice, not
  a placeholder — decided specifically to avoid the site being read as
  politically "blue" (Democratic-coded) or "red" (Republican-coded). Purple was
  chosen because it's already a recognized cultural shorthand for bipartisanship
  in American politics (swing states are "purple states," "purple America" as a
  phrase for cross-party unity) — so it reads as neutral by association, not
  just by accident. This should be the dominant color across the actual UI
  system: navigation, headers, buttons, data visualization, anything people see
  repeatedly.

  **Go dark, not blue-shifted.** Lean toward a deep, rich purple rather than a
  light or pastel one — darker purples carry real cultural weight (the historic
  "royal purple" association) and read as stronger and more authoritative than
  a lighter lavender, which can read as soft or decorative. Critically, treat
  darkness and hue as two separate decisions: **lower the lightness/value, but
  keep the hue itself genuinely centered between red-violet and blue-violet.**
  Don't let "make it darker" become "make it bluer" — a dark purple that's
  quietly drifted toward navy defeats the entire purpose of choosing purple in
  the first place. Generate a few real candidate values and check each one both
  for hue balance (roughly equidistant from red and blue, not leaning either
  direction) and for WCAG contrast performance with white/light text before
  settling on one.
- **Red and blue are NOT the identity colors of this site** and should not
  dominate the UI. They may still appear in one restrained, deliberate place: a
  flag reference confined to a single moment (see below), not spread across
  buttons, headers, or repeated UI elements.
- **A reference to the American flag** — restrained and abstract, confined to
  one clear moment (e.g., a small logo mark, or a single hero photograph), not
  spread across the UI as a color scheme. Campaign Legal Center's approach is a
  good precedent: an abstract diagonal-striped flag mark for their logo, and a
  real photograph of a flag against open sky for hero imagery, with the rest of
  their actual interface running on their own brand colors, not red/white/blue.
  Follow that pattern: flag reference as one signature moment, purple as the
  system that carries everywhere else.
- **High-contrast text.** Both a design and an accessibility requirement — see
  below.
- **Party affiliation (D/R/I/G/other) is text/abbreviation only — never a color
  swatch, colored background, or colored text.** This is a hard rule, not a
  style suggestion — it's the main way the red/blue problem could sneak back in
  through the representative directory specifically.
- **The calendar is a real calendar grid with text-labeled days** ("House,"
  "Senate," "Both," "Recess," "Holiday," or short abbreviations with a legend),
  not a color-only status view. Color can reinforce the text label for fast
  scanning, but the label is the source of truth.
- **Mobile-responsive is a hard requirement**, not a nice-to-have — design for
  phone width from the start, not as an afterthought pass.

## Accessibility (real requirement, not a nice-to-have)

- Body text must meet **WCAG 2.1 AA contrast** (4.5:1 minimum for normal text,
  3:1 for large text); prefer AAA (7:1) for primary body copy given the civic
  mission.
- Never convey meaning by color alone (e.g., "in session" vs. "recess" on the
  calendar needs a text label or icon, not just a color difference) — this
  matters directly for colorblind users on a calendar that's fundamentally a
  status-by-color grid.
- Visible keyboard focus states on every interactive element.
- Respect `prefers-reduced-motion`.
- Legible type at a real body size (no sub-16px body text), scalable without
  breaking layout.
- Full semantic HTML structure for screen readers (proper headings, landmarks,
  alt text on any meaningful image).

## Pages in scope

1. **Session calendar** (landing page) — next 4 weeks as default view, toggle to
   previous 4 weeks, navigate to 3-months-forward / 3-months-back views. Must
   clearly distinguish House-only session, Senate-only session, both in session,
   recess, and federal holiday as five distinct, non-color-only states.
2. **Representative directory** — browsable/filterable by state (and ideally
   chamber). Fields: name, photo, party, chamber, state/district, years in
   office, official website/contact, committee assignments.

(Full functional spec lives in the project's CLAUDE.md — this brief is about
look and feel, not data or logic.)

## Tone

Serious without being cold. Approachable without being casual. Think "a
well-run public library's website," not "cable news," not "government portal,"
not "startup landing page." Plain-language labels throughout — no bureaucratic
or legalistic phrasing.

## What's NOT being asked for here

No color palette, typeface pairing, or layout system is being prescribed in this
brief — that's the design work itself. Bring a real point of view within the
constraints above, including one deliberate risk (likely the flag-reference
signature element), and explain the reasoning behind the choices.
