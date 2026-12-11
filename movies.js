/* Movies & series watched. Add one object per entry.
   type:   "Movies" or "Series" (controls the filter tabs; defaults to "Movies" if omitted).
   genre:  optional category tag shown on the card, e.g. "Action", "Horror", "Anime".
   title:  movie or series name.
   year:   optional release year.
   status: optional watch status, e.g. "Watched", "Watching", "Plan to Watch".
   url:    optional link (trailer, review, IMDb); shows "Open link" at the bottom right.
   poster: optional image URL (https://...), shown beside the title (falls back to a film logo if omitted).
   Leave year and status out and the card stays plain. */
const MOVIES = [
  { type: "Series", genre: "Action", title: "Arcane: League of Legends", year: 2021, status: "Watched" },
  { type: "Movies", genre: "Action", title: "Movie name", year: 2019, status: "Watched" },
];

let moviesType = "All";

const MOVIE_FALLBACK_LOGO = `<div class="movie-poster movie-logo-fallback" aria-hidden="true">
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="2.18" ry="2.18"/>
    <line x1="7" y1="2" x2="7" y2="22"/>
    <line x1="17" y1="2" x2="17" y2="22"/>
    <line x1="2" y1="12" x2="22" y2="12"/>
    <line x1="2" y1="7" x2="7" y2="7"/>
    <line x1="2" y1="17" x2="7" y2="17"/>
    <line x1="17" y1="17" x2="22" y2="17"/>
    <line x1="17" y1="7" x2="22" y2="7"/>
  </svg>
</div>`;

function renderMovies() {
  const tabs = document.getElementById("movies-filter-tabs");
  const grid = document.getElementById("movies-grid");
  if (!tabs || !grid) return;

  const types = ["All", "Movies", "Series"];
  tabs.innerHTML = types.map((t) =>
    `<button type="button" class="filter-tab ${t === moviesType ? "active" : ""}" data-movies-filter="${escapeHTML(t)}" aria-pressed="${t === moviesType}">${escapeHTML(t)}</button>`
  ).join("");

  const shown = moviesType === "All"
    ? MOVIES
    : MOVIES.filter((m) => (m.type || "Movies") === moviesType);

  grid.innerHTML = shown.length
    ? shown.map((m) => {
        const poster = m.poster && /^https?:/i.test(m.poster)
          ? `<img class="movie-poster" src="${escapeHTML(m.poster)}" alt="" width="44" height="64" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=MOVIE_FALLBACK_LOGO">`
          : MOVIE_FALLBACK_LOGO;
        const link = m.url && /^https?:/i.test(m.url)
          ? `<a href="${escapeHTML(m.url)}" target="_blank" rel="noopener noreferrer">Open link &nearr;</a>`
          : "";
        const hasStats = m.year || m.status;
        const stats = hasStats
          ? `<dl class="game-stats">
              <div><dt>Year</dt><dd>${escapeHTML(m.year || "-")}</dd></div>
              <div><dt>Status</dt><dd>${escapeHTML(m.status || "-")}</dd></div>
            </dl>`
          : "";
        const tagLabel = [m.type || "Movies", m.genre].filter(Boolean).join(" • ");
        return `
        <article class="embed-card">
          <div class="embed-header game-header">
            ${poster}
            <div>
              <span class="embed-platform-tag">${escapeHTML(tagLabel)}</span>
              <h3 class="embed-title">${escapeHTML(m.title)}</h3>
            </div>
          </div>
          ${stats}
          ${link ? `<div class="embed-footer"><span></span>${link}</div>` : ""}
        </article>`;
      }).join("")
    : `<div class="empty-state">No entries here yet.</div>`;
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-movies-filter]");
  if (!tab) return;
  moviesType = tab.getAttribute("data-movies-filter");
  renderMovies();
  document.querySelector("#movies-filter-tabs .filter-tab.active")?.focus();
});

renderMovies();
