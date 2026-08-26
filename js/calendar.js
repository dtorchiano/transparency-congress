// calendar.js
//
// Renders the session calendar on index.html. No framework, no build step —
// this file just fetches data/session-calendar.json and draws a table.
//
// Data note: data/session-calendar.json is currently empty (as_of: null)
// because scripts/fetch_session_calendar.py hasn't been built yet. Until
// that script runs, every day in the table will show "No data" rather than
// guessing at a status — see the project's "accuracy over completeness"
// rule in CLAUDE.md.

const DATA_URL = "data/session-calendar.json";
const MS_PER_DAY = 24 * 60 * 60 * 1000;

// The one piece of state this page needs: what date range is on screen,
// expressed as a start date plus a length in days. Every button just
// changes one of these two numbers and re-renders.
const view = {
  startDate: startOfToday(),
  lengthDays: 28, // default: "next 4 weeks"
};

let calendarByDate = new Map(); // filled in once the JSON has loaded

init();

async function init() {
  wireUpButtons();
  const data = await loadCalendarData();
  renderFreshnessBanner(data.as_of);
  calendarByDate = indexByDate(data.days);
  render();
}

async function loadCalendarData() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    // Fail loudly in the console (per CLAUDE.md: fail loudly, don't
    // silently show something that looks like real data).
    console.error("Could not load session calendar data:", err);
    return { as_of: null, days: [] };
  }
}

function indexByDate(days) {
  const map = new Map();
  for (const day of days) {
    map.set(day.date, day);
  }
  return map;
}

function renderFreshnessBanner(asOf) {
  const el = document.getElementById("data-freshness");
  el.textContent = asOf
    ? `Calendar data current as of ${asOf}.`
    : "No calendar data has been generated yet — run scripts/fetch_session_calendar.py to populate data/session-calendar.json.";
}

function wireUpButtons() {
  document.getElementById("btn-prev").addEventListener("click", () => {
    view.startDate = addDays(view.startDate, -view.lengthDays);
    render();
  });
  document.getElementById("btn-next").addEventListener("click", () => {
    view.startDate = addDays(view.startDate, view.lengthDays);
    render();
  });
  document.getElementById("btn-3mo-back").addEventListener("click", () => {
    view.lengthDays = 90;
    view.startDate = addDays(startOfToday(), -90);
    render();
  });
  document.getElementById("btn-3mo-forward").addEventListener("click", () => {
    view.lengthDays = 90;
    view.startDate = startOfToday();
    render();
  });
  document.getElementById("btn-today").addEventListener("click", () => {
    view.lengthDays = 28;
    view.startDate = startOfToday();
    render();
  });
}

function render() {
  renderRangeLabel();
  renderTable();
}

function renderRangeLabel() {
  const endDate = addDays(view.startDate, view.lengthDays - 1);
  const label = `${formatDate(view.startDate)} – ${formatDate(endDate)}`;
  document.getElementById("view-range-label").textContent = label;
}

function renderTable() {
  const container = document.getElementById("calendar-container");
  const days = [];
  for (let i = 0; i < view.lengthDays; i++) {
    days.push(addDays(view.startDate, i));
  }

  const rows = days.map((date) => {
    const key = isoDate(date);
    const entry = calendarByDate.get(key);
    return `<tr>
      <td>${formatDate(date)}</td>
      <td>${dayOfWeekName(date)}</td>
      <td>${statusBadge(entry)}</td>
    </tr>`;
  });

  container.innerHTML = `
    <table class="calendar-table">
      <thead>
        <tr><th>Date</th><th>Day</th><th>Status</th></tr>
      </thead>
      <tbody>${rows.join("")}</tbody>
    </table>
  `;
}

// Turns one day's {house, senate, holiday} data into a single readable
// badge. Keeping this logic in one place makes it easy to change later
// if the underlying data shape changes.
function statusBadge(entry) {
  if (!entry) {
    return `<span class="status-badge no-data">No data</span>`;
  }
  if (entry.holiday) {
    return `<span class="status-badge holiday">Federal holiday</span>`;
  }
  const houseIn = entry.house === "in-session";
  const senateIn = entry.senate === "in-session";
  if (houseIn && senateIn) {
    return `<span class="status-badge both">Both chambers in session</span>`;
  }
  if (houseIn) {
    return `<span class="status-badge house-only">House only</span>`;
  }
  if (senateIn) {
    return `<span class="status-badge senate-only">Senate only</span>`;
  }
  return `<span class="status-badge recess">Recess</span>`;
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

function formatDate(date) {
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function dayOfWeekName(date) {
  return date.toLocaleDateString(undefined, { weekday: "short" });
}
