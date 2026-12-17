/* Movies & series cards. Content comes from CMS: pages.home.movies.items
   type = "Movies" | "Series" (drives the filter tabs). */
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

  const MOVIES = shown(content().pages.home.movies.items);
  const labels = { All: ui("all"), Movies: ui("movies"), Series: ui("series") };
  tabs.innerHTML = ["All", "Movies", "Series"].map((t) =>
    `<button type="button" class="filter-tab ${t === moviesType ? "active" : ""}" data-movies-filter="${escapeHTML(t)}" aria-pressed="${t === moviesType}">${escapeHTML(labels[t])}</button>`
  ).join("");

  const list = moviesType === "All"
    ? MOVIES
    : MOVIES.filter((m) => (m.type || "Movies") === moviesType);

  grid.innerHTML = list.length
    ? list.map((m) => {
        const poster = m.poster && /^https?:/i.test(m.poster)
          ? `<img class="movie-poster" src="${escapeHTML(m.poster)}" alt="" width="44" height="64" loading="lazy" referrerpolicy="no-referrer" onerror="this.outerHTML=MOVIE_FALLBACK_LOGO">`
          : MOVIE_FALLBACK_LOGO;
        const link = m.url && /^https?:/i.test(m.url)
          ? `<a href="${escapeHTML(m.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(ui("openLink"))} &nearr;</a>`
          : "";
        const stats = (m.year || m.status)
          ? `<dl class="game-stats">
              <div><dt>${escapeHTML(ui("year"))}</dt><dd>${escapeHTML(m.year || "-")}</dd></div>
              <div><dt>${escapeHTML(ui("status"))}</dt><dd>${escapeHTML(m.status || "-")}</dd></div>
            </dl>`
          : "";
        const tagLabel = [labels[m.type || "Movies"] || m.type, m.genre].filter(Boolean).join(" \u2022 ");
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
    : `<div class="empty-state">${escapeHTML(ui("emptyMovies"))}</div>`;
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-movies-filter]");
  if (!tab) return;
  moviesType = tab.getAttribute("data-movies-filter");
  renderMovies();
  document.querySelector("#movies-filter-tabs .filter-tab.active")?.focus();
});

window.CMS.ready.then(renderMovies);
