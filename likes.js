/* Miscellaneous. Add one line per item (games, hobbies, anything).
   platform: category tag, e.g. "PC", "Retro", "Hobby"... each new word becomes its own filter tab.
   title:    item / game name.
   url:      optional link; shows a "Link" at the bottom right.
   rank:     competitive games only: your current rank (add rank AND role, even if empty, to show the rows).
   role:     competitive games only: your role / main (e.g. "Duelist").
             Leave rank and role out for RPG / other games and the card stays plain.
   logo:     optional image URL for the game's logo (https://...), shown beside the title. */
const GAMES = [
  { platform: "PC", title: "Valorant", rank: "", role: "", logo: "" },
  { platform: "Retro", title: "Pokemon", logo: "" },
];

let gamesPlatform = "All";

function renderLikes() {
  const tabs = document.getElementById("likes-filter-tabs");
  const grid = document.getElementById("likes-grid");
  if (!tabs || !grid) return;

  const platforms = ["All", ...new Set(GAMES.map((g) => g.platform))];
  tabs.innerHTML = platforms.map((p) =>
    `<button type="button" class="filter-tab ${p === gamesPlatform ? "active" : ""}" data-likes-filter="${escapeHTML(p)}" aria-pressed="${p === gamesPlatform}">${escapeHTML(p)}</button>`
  ).join("");

  const shown = gamesPlatform === "All" ? GAMES : GAMES.filter((g) => g.platform === gamesPlatform);
  grid.innerHTML = shown.length
    ? shown.map((g) => {
        const logo = g.logo && /^https?:/i.test(g.logo)
          ? `<img class="game-logo" src="${escapeHTML(g.logo)}" alt="${escapeHTML(g.title)} logo" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
          : "";
        const link = g.url && /^https?:/i.test(g.url)
          ? `<a href="${escapeHTML(g.url)}" target="_blank" rel="noopener noreferrer">Link &nearr;</a>`
          : "";
        const competitive = "rank" in g || "role" in g;
        const stats = competitive
          ? `<dl class="game-stats">
              <div><dt>Current Rank</dt><dd>${escapeHTML(g.rank || "—")}</dd></div>
              <div><dt>Role</dt><dd>${escapeHTML(g.role || "—")}</dd></div>
            </dl>`
          : "";
        return `
        <article class="embed-card">
          <div class="embed-header game-header">
            ${logo}
            <div>
              <span class="embed-platform-tag">${escapeHTML(g.platform)}</span>
              <h3 class="embed-title">${escapeHTML(g.title)}</h3>
            </div>
          </div>
          ${stats}
          ${link ? `<div class="embed-footer"><span></span>${link}</div>` : ""}
        </article>`;
      }).join("")
    : `<div class="empty-state">Nothing here yet.</div>`;
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-likes-filter]");
  if (!tab) return;
  gamesPlatform = tab.getAttribute("data-likes-filter");
  renderLikes();
  document.querySelector("#likes-filter-tabs .filter-tab.active")?.focus();
});

renderLikes();/* Miscellaneous. Add one line per item (games, hobbies, anything).
   platform: category tag, e.g. "PC", "Retro", "Hobby"... each new word becomes its own filter tab.
   title:    item / game name.
   url:      optional link; shows a "Link" at the bottom right.
   rank:     competitive games only: your current rank (add rank AND role, even if empty, to show the rows).
   role:     competitive games only: your role / main (e.g. "Duelist").
             Leave rank and role out for RPG / other games and the card stays plain.
   logo:     optional image URL for the game's logo (https://...), shown beside the title. */
const GAMES = [
  { platform: "PC", title: "Valorant", rank: "", role: "", logo: "" },
  { platform: "Retro", title: "Pokemon", logo: "" },
];

let gamesPlatform = "All";

function renderLikes() {
  const tabs = document.getElementById("likes-filter-tabs");
  const grid = document.getElementById("likes-grid");
  if (!tabs || !grid) return;

  const platforms = ["All", ...new Set(GAMES.map((g) => g.platform))];
  tabs.innerHTML = platforms.map((p) =>
    `<button type="button" class="filter-tab ${p === gamesPlatform ? "active" : ""}" data-likes-filter="${escapeHTML(p)}" aria-pressed="${p === gamesPlatform}">${escapeHTML(p)}</button>`
  ).join("");

  const shown = gamesPlatform === "All" ? GAMES : GAMES.filter((g) => g.platform === gamesPlatform);
  grid.innerHTML = shown.length
    ? shown.map((g) => {
        const logo = g.logo && /^https?:/i.test(g.logo)
          ? `<img class="game-logo" src="${escapeHTML(g.logo)}" alt="${escapeHTML(g.title)} logo" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
          : "";
        const link = g.url && /^https?:/i.test(g.url)
          ? `<a href="${escapeHTML(g.url)}" target="_blank" rel="noopener noreferrer">Link &nearr;</a>`
          : "";
        const competitive = "rank" in g || "role" in g;
        const stats = competitive
          ? `<dl class="game-stats">
              <div><dt>Current Rank</dt><dd>${escapeHTML(g.rank || "—")}</dd></div>
              <div><dt>Role</dt><dd>${escapeHTML(g.role || "—")}</dd></div>
            </dl>`
          : "";
        return `
        <article class="embed-card">
          <div class="embed-header game-header">
            ${logo}
            <div>
              <span class="embed-platform-tag">${escapeHTML(g.platform)}</span>
              <h3 class="embed-title">${escapeHTML(g.title)}</h3>
            </div>
          </div>
          ${stats}
          ${link ? `<div class="embed-footer"><span></span>${link}</div>` : ""}
        </article>`;
      }).join("")
    : `<div class="empty-state">Nothing here yet.</div>`;
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-likes-filter]");
  if (!tab) return;
  gamesPlatform = tab.getAttribute("data-likes-filter");
  renderLikes();
  document.querySelector("#likes-filter-tabs .filter-tab.active")?.focus();
});

renderLikes();/* Games I've played. Add one line per game.
   platform: "PC", "Retro", "Mobile"... each new word becomes its own filter tab.
   title:    game name.
   note:     short comment shown in the card body.
   status:   optional small label in the footer (e.g. "Finished", "Still playing").
   url:      optional link; shows a "Link" at the bottom right.
   image:    optional file name inside assets/likes/ (shown at the top of the card). */
const GAMES = [
  { platform: "PC", title: "Valorant"},
  { platform: "Retro", title: "Pokemon" },
];
   
   let gamesPlatform = "All";

function renderLikes() {
  const tabs = document.getElementById("likes-filter-tabs");
  const grid = document.getElementById("likes-grid");
  if (!tabs || !grid) return;

  const platforms = ["All", ...new Set(GAMES.map((g) => g.platform))];
  tabs.innerHTML = platforms.map((p) =>
    `<button type="button" class="filter-tab ${p === gamesPlatform ? "active" : ""}" data-likes-filter="${escapeHTML(p)}" aria-pressed="${p === gamesPlatform}">${escapeHTML(p)}</button>`
  ).join("");

  const shown = gamesPlatform === "All" ? GAMES : GAMES.filter((g) => g.platform === gamesPlatform);
  grid.innerHTML = shown.length
    ? shown.map((g) => {
        const img = g.image
          ? `<div class="embed-frame-wrapper aspect-video"><img class="game-img" src="assets/likes/${encodeURIComponent(g.image)}" alt="" loading="lazy"></div>`
          : "";
        const link = g.url && /^https?:/i.test(g.url)
          ? `<a href="${escapeHTML(g.url)}" target="_blank" rel="noopener noreferrer">Link &nearr;</a>`
          : "";
        return `
        <article class="embed-card">
          <div class="embed-header">
            <div>
              <span class="embed-platform-tag">${escapeHTML(g.platform)}</span>
              <h3 class="embed-title">${escapeHTML(g.title)}</h3>
            </div>
          </div>
          ${img}
          <div class="game-body"><p class="embed-fallback-desc">${escapeHTML(g.note || "")}</p></div>
          <div class="embed-footer">
            <span>${escapeHTML(g.status || "")}</span>
            ${link}
          </div>
        </article>`;
      }).join("")
    : `<div class="empty-state">Nothing here yet.</div>`;
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-likes-filter]");
  if (!tab) return;
  gamesPlatform = tab.getAttribute("data-likes-filter");
  renderLikes();
  document.querySelector("#likes-filter-tabs .filter-tab.active")?.focus();
});

renderLikes();
