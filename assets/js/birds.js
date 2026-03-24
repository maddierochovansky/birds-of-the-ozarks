/* ============================================================
   BIRDS OF THE OZARKS — eBird Live Sightings
   Author: Maddie Rochovansky (maddierochovansky.com)

   This module handles fetching, deduplicating, and rendering
   recent bird sightings from the eBird API v2.

   In production, the API call is routed through a serverless
   function (Netlify/Vercel) so the key is never exposed to
   the client. See README.md for setup instructions.
   ============================================================ */


/* ── CONFIGURATION ────────────────────────────────────────── */

// Replace with your own key from https://ebird.org/api/keygen
// In production this value lives in an environment variable,
// not in client-side code.
const EBIRD_API_KEY = 'YOUR_EBIRD_API_KEY';

const CONFIG = {
  lat:        36.6076,   // Shell Knob, MO
  lng:       -93.6088,
  distKm:     40,        // ~25 mile radius
  daysBack:   14,
  maxResults: 30,
  displayMax: 24,        // after deduplication
};


/* ── ENTRY POINT ──────────────────────────────────────────── */

async function loadSightings() {
  const container = document.getElementById('sightings-container');
  if (!container) return;

  // If no real key is present, render the portfolio placeholder
  // explaining what the live feed does in production
  if (EBIRD_API_KEY === 'YOUR_EBIRD_API_KEY') {
    renderPlaceholder(container);
    return;
  }

  try {
    const data = await fetchSightings();

    if (!data || data.length === 0) {
      container.innerHTML = '<div class="sightings-message">No sightings reported nearby in the past two weeks.</div>';
      return;
    }

    const unique = deduplicateBySpecies(data);
    renderSightingsGrid(container, unique);

  } catch (err) {
    renderError(container);
  }
}


/* ── DATA FETCHING ────────────────────────────────────────── */

// Fetches recent geo-based observations from the eBird API v2.
// In production this call routes through a serverless proxy
// function rather than hitting the eBird endpoint directly,
// which keeps the API key out of client-side code.
// The allorigins.win CORS proxy below is used in local/demo
// environments only where a serverless function is not available.
async function fetchSightings() {
  const { lat, lng, distKm, daysBack, maxResults } = CONFIG;

  const ebirdUrl = [
    `https://api.ebird.org/v2/data/obs/geo/recent`,
    `?lat=${lat}&lng=${lng}`,
    `&dist=${distKm}`,
    `&back=${daysBack}`,
    `&maxResults=${maxResults}`,
    `&sort=date`,
    `&key=${EBIRD_API_KEY}`,
  ].join('');

  // allorigins.win is a public CORS proxy — acceptable for a
  // read-only demo but replaced by the serverless function in
  // production. See README.md for the production setup.
  const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(ebirdUrl)}`;

  const res = await fetch(proxyUrl);
  if (!res.ok) throw new Error(`eBird API error: ${res.status}`);

  const wrapper = await res.json();
  return JSON.parse(wrapper.contents);
}


/* ── DATA PROCESSING ──────────────────────────────────────── */

// Deduplicates observations by common name, keeping the most
// recent sighting per species, then caps at CONFIG.displayMax.
function deduplicateBySpecies(observations) {
  const seen = new Map();

  observations.forEach(obs => {
    if (!seen.has(obs.comName)) {
      seen.set(obs.comName, obs);
    }
  });

  return Array.from(seen.values()).slice(0, CONFIG.displayMax);
}

// Formats an eBird observation date string (YYYY-MM-DD HH:MM)
// into a short readable date like "Mar 18".
function formatObsDate(obsDt) {
  if (!obsDt) return '';
  const datePart = obsDt.split(' ')[0];
  return new Date(datePart + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'short',
    day:   'numeric',
  });
}

// Cleans up eBird location names by stripping common prefixes
// that are redundant in the local context.
function cleanLocationName(locName) {
  if (!locName) return '';
  return locName
    .replace('Table Rock Lake--', '')
    .replace('Shell Knob--', '');
}


/* ── RENDERING ────────────────────────────────────────────── */

// Builds and injects the sightings grid from deduplicated data.
function renderSightingsGrid(container, observations) {
  const grid = document.createElement('div');
  grid.className = 'sightings-grid';

  observations.forEach(obs => {
    const date     = formatObsDate(obs.obsDt);
    const location = cleanLocationName(obs.locName);
    const count    = obs.howMany ? `${obs.howMany} seen` : 'seen';

    const item = document.createElement('div');
    item.className = 'sighting-item';
    item.innerHTML = `
      <div class="sighting-name">${obs.comName}</div>
      <div class="sighting-meta">
        ${date}${location ? ` &middot; ${location}` : ''} &middot; ${count}
      </div>`;

    grid.appendChild(item);
  });

  removeLastRowBorders(grid);

  container.innerHTML = '';
  container.appendChild(grid);
}

// Removes bottom borders from the last row of the sightings
// grid to avoid a double-border against the container edge.
// Note: this runs once at load time. If the viewport is resized
// across a breakpoint, borders may not recalculate. A resize
// observer or CSS-only approach would be more robust in production.
function removeLastRowBorders(grid) {
  const items = grid.querySelectorAll('.sighting-item');
  const total = items.length;
  const cols  = window.innerWidth <= 600 ? 1
              : window.innerWidth <= 900 ? 2
              : 3;

  for (let i = total - cols; i < total; i++) {
    if (items[i]) items[i].style.borderBottom = 'none';
  }
}

// Renders a placeholder state explaining the live integration
// for portfolio/demo contexts where no API key is present.
function renderPlaceholder(container) {
  container.innerHTML = `
    <div class="sightings-message">
      <strong>Live feed not active in this demo.</strong>
      In production, this section fetches real-time bird sightings
      from the <a href="https://documenter.getpostman.com/view/664302/S1ENwy59" target="_blank" rel="noopener">eBird API v2</a>
      (Cornell Lab of Ornithology) within 40km of the project location,
      deduplicates by species, and renders the 24 most recent observations.
      The API key is stored as an environment variable in a serverless
      proxy function and is never exposed to the client.
      Browse live data directly on
      <a href="https://ebird.org/region/US-MO-Stone" target="_blank" rel="noopener">eBird &mdash; Stone County, MO</a>.
    </div>`;
}

// Renders a graceful error state if the fetch fails.
function renderError(container) {
  container.innerHTML = `
    <div class="sightings-message">
      Couldn't load live sightings right now. Browse directly at
      <a href="https://ebird.org/region/US-MO-Stone" target="_blank" rel="noopener">
        eBird &mdash; Stone County, MO
      </a>.
    </div>`;
}


/* ── INIT ─────────────────────────────────────────────────── */

loadSightings();
