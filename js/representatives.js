// representatives.js
//
// Renders the representative directory on representatives.html. Fetches
// data/members.json (currently empty — scripts/fetch_members.py hasn't
// been built yet) and handles the state/chamber/search filters.

const DATA_URL = "data/members.json";

let allMembers = []; // full list, loaded once
let filters = { state: "", chamber: "", search: "" };

init();

async function init() {
  wireUpFilters();
  const data = await loadMemberData();
  renderFreshnessBanner(data.as_of);
  allMembers = data.members;
  populateStateFilter(allMembers);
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
    ? `Representative data current as of ${asOf}.`
    : "No representative data has been generated yet — run scripts/fetch_members.py to populate data/members.json.";
}

// Builds the state dropdown's options from whatever states actually
// appear in the data, so it never lists a state we have no members for.
function populateStateFilter(members) {
  const select = document.getElementById("filter-state");
  const states = [...new Set(members.map((m) => m.state))].sort();
  for (const state of states) {
    const option = document.createElement("option");
    option.value = state;
    option.textContent = state;
    select.appendChild(option);
  }
}

function wireUpFilters() {
  document.getElementById("filter-state").addEventListener("change", (e) => {
    filters.state = e.target.value;
    render();
  });
  document.getElementById("filter-chamber").addEventListener("change", (e) => {
    filters.chamber = e.target.value;
    render();
  });
  document.getElementById("filter-search").addEventListener("input", (e) => {
    filters.search = e.target.value.trim().toLowerCase();
    render();
  });
}

function applyFilters(members) {
  return members.filter((m) => {
    if (filters.state && m.state !== filters.state) return false;
    if (filters.chamber && m.chamber !== filters.chamber) return false;
    if (filters.search && !m.name.toLowerCase().includes(filters.search)) return false;
    return true;
  });
}

function render() {
  const visible = applyFilters(allMembers);
  document.getElementById("result-count").textContent =
    `Showing ${visible.length} of ${allMembers.length} members.`;

  const container = document.getElementById("member-container");

  if (allMembers.length === 0) {
    container.innerHTML = `<p class="empty-state">No representative data loaded yet.</p>`;
    return;
  }

  if (visible.length === 0) {
    container.innerHTML = `<p class="empty-state">No representatives match the current filters.</p>`;
    return;
  }

  container.innerHTML = visible.map(memberCardHtml).join("");
}

// Builds one member's card. Fields are read defensively (with `|| ""`
// fallbacks) because scripts/fetch_members.py may not populate every
// field for every member (e.g. some may lack a photo).
function memberCardHtml(m) {
  const districtPart = m.chamber === "House" && m.district ? `, District ${m.district}` : "";
  const committees = (m.committees || [])
    .map((c) => `<li>${escapeHtml(c)}</li>`)
    .join("");

  return `
    <article class="member-card">
      <img class="member-photo" src="${escapeHtml(m.photoUrl || "")}" alt="Photo of ${escapeHtml(m.name)}" loading="lazy">
      <div>
        <h3>${escapeHtml(m.name)}</h3>
        <p class="member-meta">
          ${escapeHtml(m.party || "")} &middot; ${escapeHtml(m.chamber || "")} &middot; ${escapeHtml(m.state || "")}${districtPart}
        </p>
        <p class="member-meta">In office since ${escapeHtml(m.firstElected || "unknown")}</p>
        ${m.officialUrl ? `<p><a href="${escapeHtml(m.officialUrl)}">Official website</a></p>` : ""}
        ${committees ? `<ul class="member-committees">${committees}</ul>` : ""}
      </div>
    </article>
  `;
}

function escapeHtml(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}
