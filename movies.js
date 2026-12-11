/* Movies watched. Add one line per movie.
   genre:  category tag, e.g. "Action", "Horror", "Anime". Each new word becomes its own filter tab.
   title:  movie name.
   year:   optional release year.
   rating: optional, your score out of 10 (shows as "8/10").
   url:    optional link (trailer, review, IMDb); shows "Open link" at the bottom right.
   poster: optional image URL (https://...), shown beside the title.
   Leave year and rating out and the card stays plain. */
const MOVIES = [
  { genre: "Action", title: "Example Movie One", year: 2019, rating: 8 },
  { genre: "Horror", title: "Example Movie Two", year: 2021, rating: 7, url: "https://www.imdb.com/" },
  { genre: "Anime", title: "Example Movie Three" },
];

let moviesGenre = "All";

function renderMovies() {
  const tabs = document.getElementById("movies-filter-tabs");
  const grid = document.getElementById("movies-grid");
  if (!tabs || !grid) return;

  const genres = ["All", ...new Set(MOVIES.map((m) => m.genre))];
  tabs.innerHTML = genres.map((g) =>
    `<button type="button" class="filter-tab ${g === moviesGenre ? "active" : ""}" data-movies-filter="${escapeHTML(g)}" aria-pressed="${g === moviesGenre}">${escapeHTML(g)}</button>`
  ).join("");

  const shown = moviesGenre === "All" ? MOVIES : MOVIES.filter((m) => m.genre === moviesGenre);
  grid.innerHTML = shown.length
    ? shown.map((m) => {
        const poster = m.poster && /^https?:/i.test(m.poster)
          ? `<img class="movie-poster" src="${escapeHTML(m.poster)}" alt="" width="44" height="64" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
          : "";
        const link = m.url && /^https?:/i.test(m.url)
          ? `<a href="${escapeHTML(m.url)}" target="_blank" rel="noopener noreferrer">Open link &nearr;</a>`
          : "";
        const hasStats = m.year || m.rating != null;
        const stats = hasStats
          ? `<dl class="game-stats">
              <div><dt>Year</dt><dd>${escapeHTML(m.year || "-")}</dd></div>
              <div><dt>My rating</dt><dd>${m.rating != null ? escapeHTML(m.rating) + "/10" : "-"}</dd></div>
            </dl>`
          : "";
        return `
        <article class="embed-card">
          <div class="embed-header game-header">
            ${poster}
            <div>
              <span class="embed-platform-tag">${escapeHTML(m.genre)}</span>
              <h3 class="embed-title">${escapeHTML(m.title)}</h3>
            </div>
          </div>
          ${stats}
          ${link ? `<div class="embed-footer"><span></span>${link}</div>` : ""}
        </article>`;
      }).join("")
    : `<div class="empty-state">No movies here yet.</div>`;
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-movies-filter]");
  if (!tab) return;
  moviesGenre = tab.getAttribute("data-movies-filter");
  renderMovies();
  document.querySelector("#movies-filter-tabs .filter-tab.active")?.focus();
});

renderMovies();
