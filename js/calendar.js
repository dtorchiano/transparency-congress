// calendar.js — Naked Congress session calendar.
// Implements design_handoff_naked_congress/README.md ("Session calendar" screen).
//
// Data note: data/session-calendar.json is still an empty placeholder
// (scripts/fetch_session_calendar.py hasn't been built yet). Every day
// without a real entry renders as a dashed "No data" cell — a state the
// design brief doesn't define, added because CLAUDE.md's "accuracy over
// completeness" rule means we should never guess at a status we don't have.

const DATA_URL = "data/session-calendar.json";
const TOTAL_MEMBERS = 535;
const HOUSE_SEATS = 435;
const SENATE_SEATS = 100;
const WEEKDAY_ABBR = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// ---- View state: span (4 or 13 weeks) + offset (weeks from the current
// week's Sunday). Kept in the URL query string so a given view is linkable,
// per the design brief's "Interactions & behavior" section. ----
const params = new URLSearchParams(window.location.search);
const view = {
  span: params.get("span") === "13" ? 13 : 4,
  offset: parseInt(params.get("offset"), 10) || 0,
};

let calendarByDate = new Map();

init();

async function init() {
  wireUpControls();
  const data = await loadCalendarData();
  renderFreshnessBanner(data.as_of);
  calendarByDate = indexByDate(data.days);
  renderTodayCard();
  renderStatBand(data.days);
  renderLegend();
  render();
}

async function loadCalendarData() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.error("Could not load session calendar data:", err);
    return { as_of: null, days: [] };
  }
}

function indexByDate(days) {
  const map = new Map();
  for (const day of days) map.set(day.date, day);
  return map;
}

function renderFreshnessBanner(asOf) {
  const el = document.getElementById("data-freshness");
  el.textContent = asOf
    ? `Calendar data current as of ${asOf}. Source: House voting-day calendar and Senate schedule (see links in the footer).`
    : "No calendar data has been generated yet — run scripts/fetch_session_calendar.py to populate data/session-calendar.json.";
}

// ---- Status classification ----
//
// Every day resolves to one of: both, house, senate, recess, holiday,
// weekend, or nodata. Weekend/nodata aren't part of the design brief's own
// five statuses — a Saturday or Sunday only falls back to the plain
// "weekend" look when there's no evidence either chamber actually met that
// day, so a rare real weekend session still shows accurately.
function classifyDay(date) {
  const entry = calendarByDate.get(isoDate(date));
  const weekend = date.getDay() === 0 || date.getDay() === 6;

  if (entry) {
    if (entry.holiday) {
      return { key: "holiday", holidayName: entry.holiday };
    }
    if (entry.house && entry.senate) return { key: "both" };
    if (entry.house) return { key: "house" };
    if (entry.senate) return { key: "senate" };
    return { key: weekend ? "weekend" : "recess" };
  }
  return { key: weekend ? "weekend" : "nodata" };
}

const STATUS_META = {
  both: {
    cellClass: "cal-cell--both",
    label: "Both",
    headcount: "All 535 in",
    chips: { house: "in", senate: "in" },
    clause: "House and Senate both sit",
    today: `Both chambers in session. ${TOTAL_MEMBERS} of ${TOTAL_MEMBERS} members are due in the Capitol today — ${HOUSE_SEATS} House, ${SENATE_SEATS} Senate.`,
    legendTitle: `Both chambers — ${TOTAL_MEMBERS} members in`,
  },
  house: {
    cellClass: "cal-cell--house",
    label: "House",
    headcount: `${HOUSE_SEATS} of ${TOTAL_MEMBERS} in`,
    chips: { house: "in", senate: "out" },
    clause: "House sits, Senate does not",
    today: `House in session, Senate in recess. ${HOUSE_SEATS} of ${TOTAL_MEMBERS} members are due in the Capitol today — ${HOUSE_SEATS} House.`,
    legendTitle: `House only — ${HOUSE_SEATS} of ${TOTAL_MEMBERS} members in`,
  },
  senate: {
    cellClass: "cal-cell--senate",
    label: "Senate",
    headcount: `${SENATE_SEATS} of ${TOTAL_MEMBERS} in`,
    chips: { house: "out", senate: "in" },
    clause: "Senate sits, House does not",
    today: `Senate in session, House in recess. ${SENATE_SEATS} of ${TOTAL_MEMBERS} members are due in the Capitol today — ${SENATE_SEATS} Senate.`,
    legendTitle: `Senate only — ${SENATE_SEATS} of ${TOTAL_MEMBERS} members in`,
  },
  recess: {
    cellClass: "cal-cell--recess",
    label: "Out",
    headcount: "Nobody in",
    chips: { house: "out", senate: "out" },
    clause: "neither chamber sits",
    today: "Recess — neither chamber sits. No members are due in the Capitol today.",
    legendTitle: "Recess — nobody in",
  },
  holiday: {
    cellClass: "cal-cell--holiday",
    label: "Holiday",
    headcount: "Nobody in",
    chips: { house: "out", senate: "out" },
    clause: "federal holiday, neither chamber sits",
    today: (d) => `Federal holiday${d.holidayName ? ` — ${d.holidayName}` : ""}. No members are due in the Capitol today.`,
    legendTitle: "Federal holiday — nobody in",
  },
  weekend: {
    cellClass: "cal-cell--weekend",
    label: null,
    headcount: null,
    chips: null,
    clause: "neither chamber sits",
    today: "Weekend. Neither chamber typically sits.",
  },
  nodata: {
    cellClass: "cal-cell--nodata",
    label: "No data",
    headcount: null,
    chips: null,
    clause: "status not yet known",
    today: "No data yet — the fetch scripts haven't been run. Today's status is unknown.",
  },
};

function wireUpControls() {
  document.getElementById("span-4").addEventListener("click", () => setSpan(4));
  document.getElementById("span-13").addEventListener("click", () => setSpan(13));
  document.getElementById("btn-prev").addEventListener("click", () => {
    view.offset -= view.span;
    render();
  });
  document.getElementById("btn-next").addEventListener("click", () => {
    view.offset += view.span;
    render();
  });
  document.getElementById("btn-today").addEventListener("click", () => {
    view.offset = 0;
    render();
  });
}

function setSpan(span) {
  view.span = span;
  view.offset = 0; // per the design brief: switching span resets the offset
  render();
}

function syncUrl() {
  const p = new URLSearchParams();
  p.set("span", view.span);
  p.set("offset", view.offset);
  history.replaceState(null, "", `${location.pathname}?${p.toString()}`);
}

function render() {
  syncUrl();
  renderControlLabels();
  renderRangeLabel();
  renderGrid();
  renderAgenda();
}

function renderControlLabels() {
  document.getElementById("span-4").setAttribute("aria-pressed", String(view.span === 4));
  document.getElementById("span-13").setAttribute("aria-pressed", String(view.span === 13));

  const unit = view.span === 13 ? "3 months" : "4 weeks";
  document.getElementById("btn-prev").textContent = `← Previous ${unit}`;
  document.getElementById("btn-next").textContent = `Next ${unit} →`;
  const todayBtn = document.getElementById("btn-today");
  todayBtn.textContent = "Today";
  todayBtn.classList.toggle("is-active", view.offset === 0);
}

function windowStart() {
  const today = startOfToday();
  const sunday = addDays(today, -today.getDay());
  return addDays(sunday, view.offset * 7);
}

function renderRangeLabel() {
  const start = windowStart();
  const end = addDays(start, view.span * 7 - 1);
  const fmt = (d) => d.toLocaleDateString(undefined, { month: "long", day: "numeric" });
  let label = `${fmt(start)} – ${fmt(end)}`;
  if (view.offset === 0) label += " · from today";
  document.getElementById("range-label").textContent = label;
}

function renderTodayCard() {
  const today = startOfToday();
  document.getElementById("today-date").textContent = today.toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  const status = classifyDay(today);
  const meta = STATUS_META[status.key];
  const sentence = typeof meta.today === "function" ? meta.today(status) : meta.today;
  document.getElementById("today-status").textContent = sentence;
}

// Figures are computed from the data, not hard-coded, per the design
// brief's "keep the numbers derived, never hard-coded" instruction.
function renderStatBand(days) {
  const year = new Date().getFullYear();
  let any = 0;
  let both = 0;
  for (const day of days) {
    if (!day.date.startsWith(String(year))) continue;
    if (day.house || day.senate) any++;
    if (day.house && day.senate) both++;
  }
  document.getElementById("stat-any").textContent = any.toLocaleString();
  document.getElementById("stat-both").textContent = both.toLocaleString();
}

function renderGrid() {
  const container = document.getElementById("calendar-grid");
  const start = windowStart();
  const totalDays = view.span * 7;
  const today = startOfToday();

  let html = WEEKDAY_ABBR.map((d) => `<div class="cal-weekday-head">${d}</div>`).join("");

  for (let i = 0; i < totalDays; i++) {
    const date = addDays(start, i);
    const status = classifyDay(date);
    const meta = STATUS_META[status.key];
    const isToday = isoDate(date) === isoDate(today);
    const showMonth = date.getDate() === 1 || i === 0;

    const classes = ["cal-cell", meta.cellClass];
    if (isToday) classes.push("cal-cell--today");

    html += `<div class="${classes.join(" ")}">
      <div class="cal-cell-top">
        <span class="cal-date">${date.getDate()}</span>
        ${showMonth ? `<span class="cal-month">${date.toLocaleDateString(undefined, { month: "short" })}</span>` : ""}
      </div>
      <div class="cal-cell-bottom">
        ${meta.label ? `<p class="cal-status-label">${meta.label}</p>` : ""}
        ${meta.headcount ? `<p class="cal-headcount">${meta.headcount}</p>` : ""}
        ${meta.chips ? renderChips(meta.chips) : ""}
      </div>
      <span class="sr-only">${srSentence(date, status, meta, isToday)}</span>
    </div>`;
  }

  container.innerHTML = html;
}

function renderChips(chips) {
  return `<div class="cal-chips">
    <span class="chip ${chips.house === "in" ? "in" : "out"}" aria-hidden="true">H</span>
    <span class="chip ${chips.senate === "in" ? "in" : "out"}" aria-hidden="true">S</span>
  </div>`;
}

function srSentence(date, status, meta, isToday) {
  const dayName = date.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });
  const label = meta.label || "Weekend";
  const headcount = meta.headcount || "Nobody in";
  const suffix = isToday ? " (today)" : "";
  return `${dayName}: ${label} — ${meta.clause}, ${headcount}${suffix}.`;
}

function renderAgenda() {
  const container = document.getElementById("calendar-agenda");
  const start = windowStart();
  const totalWeeks = view.span;
  const fmt = (d) => d.toLocaleDateString(undefined, { month: "long", day: "numeric" });
  const today = startOfToday();

  let html = "";
  for (let w = 0; w < totalWeeks; w++) {
    const weekStart = addDays(start, w * 7);
    const weekEnd = addDays(weekStart, 6);
    html += `<div class="agenda-week">
      <p class="agenda-week-heading">${fmt(weekStart)} – ${fmt(weekEnd)}</p>
      <div class="agenda-list">`;

    // Monday through Friday as individual rows.
    for (let d = 1; d <= 5; d++) {
      const date = addDays(weekStart, d);
      const status = classifyDay(date);
      const meta = STATUS_META[status.key];
      const isToday = isoDate(date) === isoDate(today);
      html += `<div class="agenda-row">
        <span class="agenda-day">${WEEKDAY_ABBR[date.getDay()]} ${date.getDate()}</span>
        <div class="agenda-status-block">
          <p class="agenda-status-label">${meta.label || "Weekend"}${isToday ? " (today)" : ""}</p>
          ${meta.headcount ? `<p class="agenda-headcount">${meta.headcount}</p>` : ""}
        </div>
        ${meta.chips ? `<div class="agenda-chips">${renderChips(meta.chips)}</div>` : ""}
      </div>`;
    }

    html += `</div>${weekendSummary(weekStart)}</div>`;
  }

  container.innerHTML = html;
}

// The closing weekend row. Combines Sunday and Saturday into one plain
// sentence in the common case; if either day actually has real session
// data (rare, but has happened), it's called out individually instead of
// being silently folded into "neither chamber sits".
function weekendSummary(weekStart) {
  const sunday = weekStart;
  const saturday = addDays(weekStart, 6);
  const sunStatus = classifyDay(sunday);
  const satStatus = classifyDay(saturday);

  const plain = sunStatus.key === "weekend" && satStatus.key === "weekend";
  if (plain) {
    return `<p class="agenda-weekend-row">Sun ${sunday.getDate()} and Sat ${saturday.getDate()} — neither chamber sits</p>`;
  }

  const describe = (date, status) => {
    const meta = STATUS_META[status.key];
    return `${WEEKDAY_ABBR[date.getDay()]} ${date.getDate()} — ${meta.label || "neither chamber sits"}`;
  };
  return `<p class="agenda-weekend-row">${describe(sunday, sunStatus)}; ${describe(saturday, satStatus)}</p>`;
}

function renderLegend() {
  const entries = ["both", "house", "senate", "recess", "holiday"];
  const container = document.getElementById("legend-grid");

  let html = entries
    .map((key) => {
      const meta = STATUS_META[key];
      return `<div class="legend-item">
        <div class="legend-swatch ${meta.cellClass}">${meta.label}</div>
        <p class="legend-title">${meta.legendTitle}</p>
      </div>`;
    })
    .join("");

  html += `<div class="legend-item">
    <div class="legend-chip-demo" aria-hidden="true">
      <span class="chip in">&nbsp;</span>
      <span class="chip out">&nbsp;</span>
    </div>
    <p class="legend-title">A filled square means that chamber sits; an outlined circle means it does not.</p>
  </div>`;

  container.innerHTML = html;
}

// ---- small date helpers (kept dependency-free on purpose) ----

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function addDays(date, n) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

function isoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
