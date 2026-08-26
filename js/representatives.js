// representatives.js — Naked Congress representative directory.
// Implements design_handoff_naked_congress/README.md ("Representative directory" screen).
//
// Data note: data/members.json is still an empty placeholder
// (scripts/fetch_members.py hasn't been built yet).

const DATA_URL = "data/members.json";

// Fixed reference list — every state's full name and its 2-letter code.
// This is geography, not something that changes, so unlike the calendar
// and member data it's fine to hard-code rather than fetch.
const US_STATES = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"],
  ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"],
  ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"], ["MS", "Mississippi"],
  ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"], ["NV", "Nevada"],
  ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
  ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"], ["OK", "Oklahoma"],
  ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"], ["SC", "South Carolina"],
  ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"],
  ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"],
  ["WI", "Wisconsin"], ["WY", "Wyoming"],
];
const STATE_NAME_BY_CODE = new Map(US_STATES);

const PARTY_NAMES = {
  D: "Democrat",
  R: "Republican",
  I: "Independent",
  G: "Green",
  L: "Libertarian",
};

let allMembers = [];

const params = new URLSearchParams(window.location.search);
const filters = {
  state: params.get("state") || "",
  chamber: params.get("chamber") || "",
  query: params.get("q") || "",
};

init();

async function init() {
  populateStateFilter();
  wireUpFilters();
  applyFiltersToControls();
  const data = await loadMemberData();
  renderFreshnessBanner(data.as_of);
  allMembers = data.members;
  render();
}

async function loadMemberData() {
  try {
    const response = await fetch(DATA_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (err) {
    console.error("Could not load representative data:", err);
    return { as_of: null, members: [] };
  }
}

function renderFreshnessBanner(asOf) {
  const el = document.getElementById("data-freshness");
  el.textContent = asOf
    ? `Representative data current as of ${asOf}. Source: the Congress.gov API (see link in the footer).`
    : "No representative data has been generated yet — run scripts/fetch_members.py to populate data/members.json.";
}

function populateStateFilter() {
  const select = document.getElementById("filter-state");
  for (const [code, name] of US_STATES) {
    const option = document.createElement("option");
    option.value = code;
    option.textContent = name;
    select.appendChild(option);
  }
}

function applyFiltersToControls() {
  document.getElementById("filter-state").value = filters.state;
  document.getElementById("filter-search").value = filters.query;
  document.querySelectorAll(".pill[data-chamber]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.chamber === filters.chamber));
  });
}

function wireUpFilters() {
  document.getElementById("filter-form").addEventListener("submit", (e) => e.preventDefault());

  document.getElementById("filter-state").addEventListener("change", (e) => {
    filters.state = e.target.value;
    onFilterChange();
  });
  document.getElementById("filter-search").addEventListener("input", (e) => {
    filters.query = e.target.value.trim();
    onFilterChange();
  });
  document.querySelectorAll(".pill[data-chamber]").forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.chamber = btn.dataset.chamber;
      applyFiltersToControls();
      onFilterChange();
    });
  });
}

function onFilterChange() {
  syncUrl();
  render();
}

function syncUrl() {
  const p = new URLSearchParams();
  if (filters.state) p.set("state", filters.state);
  if (filters.chamber) p.set("chamber", filters.chamber);
  if (filters.query) p.set("q", filters.query);
  const qs = p.toString();
  history.replaceState(null, "", qs ? `${location.pathname}?${qs}` : location.pathname);
}

function applyFilters(members) {
  const query = filters.query.toLowerCase();
  return members.filter((m) => {
    if (filters.state && m.stateCode !== filters.state) return false;
    if (filters.chamber && m.chamber !== filters.chamber) return false;
    if (query && !m.name.toLowerCase().includes(query)) return false;
    return true;
  });
}

function render() {
  const visible = applyFilters(allMembers);
  renderResultLine(visible.length);
  renderCards(visible);
}

function renderResultLine(count) {
  const parts = [];
  if (filters.state) parts.push(`for ${STATE_NAME_BY_CODE.get(filters.state) || filters.state}`);
  if (filters.chamber) parts.push(`in the ${filters.chamber}`);
  if (filters.query) parts.push(`matching "${filters.query}"`);
  const noun = count === 1 ? "member" : "members";
  const detail = parts.length ? ` ${parts.join(", ")}` : "";
  document.getElementById("result-line").textContent = `${count} ${noun} shown${detail}.`;
}

function renderCards(visible) {
  const container = document.getElementById("member-container");

  if (allMembers.length === 0) {
    container.innerHTML = `<div class="empty-state">
      <p>No representative data loaded yet.</p>
      <p>Run <code>scripts/fetch_members.py</code> to populate <code>data/members.json</code>.</p>
    </div>`;
    return;
  }

  if (visible.length === 0) {
    container.innerHTML = `<div class="empty-state">
      <p>No records match the current filters.</p>
      <p>Try a different state, chamber, or search term.</p>
    </div>`;
    return;
  }

  container.innerHTML = `<div class="member-grid">${visible.map(memberCardHtml).join("")}</div>`;
}

function memberCardHtml(m) {
  const roleLine = roleLineFor(m);
  const partyEntry = PARTY_NAMES[m.party] ? `${m.party} — ${PARTY_NAMES[m.party]}` : m.party;
  const officeLine = officeLineFor(m);
  const committeesLine = m.committees && m.committees.length
    ? m.committees.join("; ")
    : "No standing committee assignment";

  const photo = m.portraitUrl
    ? `<img class="member-photo" src="${escapeHtml(m.portraitUrl)}" alt="${escapeHtml(m.name)}" loading="lazy">`
    : `<div class="monogram" aria-hidden="true">${escapeHtml(getInitials(m.name))}</div>`;

  return `<article class="member-card">
    <div class="member-card-header">
      ${photo}
      <div>
        <p class="member-name">${escapeHtml(m.name)}</p>
        <p class="member-role">${escapeHtml(roleLine)}</p>
      </div>
    </div>
    <dl class="member-facts">
      <dt>Party</dt><dd>${escapeHtml(partyEntry || "")}</dd>
      <dt>In office</dt><dd>${escapeHtml(officeLine)}</dd>
      <dt>Committees</dt><dd>${escapeHtml(committeesLine)}</dd>
    </dl>
    ${m.officialUrl ? `<a class="member-footer-link" href="${escapeHtml(m.officialUrl)}">Official site and contact ↗</a>` : ""}
  </article>`;
}

function roleLineFor(m) {
  const stateName = STATE_NAME_BY_CODE.get(m.stateCode) || m.state || "";
  if (m.chamber === "Senate") {
    return `Senator, ${stateName} · Senate`;
  }
  const district = m.district;
  const districtLabel = !district || district === "0" || district === 0 || /at.?large/i.test(String(district))
    ? "At-large district"
    : `${ordinal(district)} district`;
  return `${stateName}, ${districtLabel} · House`;
}

function officeLineFor(m) {
  if (!m.since) return "Unknown";
  const currentYear = new Date().getFullYear();
  const years = currentYear - m.since;
  let yearsLabel;
  if (years <= 0) yearsLabel = "first year";
  else if (years === 1) yearsLabel = "1 year";
  else yearsLabel = `${years} years`;
  return `Since ${m.since} · ${yearsLabel}`;
}

function ordinal(n) {
  n = parseInt(n, 10);
  const rem100 = n % 100;
  if (rem100 >= 11 && rem100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

function getInitials(name) {
  const words = name
    .replace(/\b(Sen\.|Rep\.|Senator|Representative|Jr\.|Sr\.|II|III|IV)\b/gi, "")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 1 || !/\./.test(w)); // drop bare middle initials like "J."
  if (words.length === 0) return "";
  const first = words[0][0] || "";
  const last = words[words.length - 1][0] || "";
  return (first + last).toUpperCase();
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}
