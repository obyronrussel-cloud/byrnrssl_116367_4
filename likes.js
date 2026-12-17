/* Games / miscellaneous cards. Content comes from CMS: pages.home.games.items */
let gamesPlatform = "All";

function renderLikes() {
  const tabs = document.getElementById("likes-filter-tabs");
  const grid = document.getElementById("likes-grid");
  if (!tabs || !grid) return;

  const GAMES = shown(content().pages.home.games.items);
  const platforms = ["All", ...new Set(GAMES.map((g) => g.platform))];
  tabs.innerHTML = platforms.map((p) =>
    `<button type="button" class="filter-tab ${p === gamesPlatform ? "active" : ""}" data-likes-filter="${escapeHTML(p)}" aria-pressed="${p === gamesPlatform}">${escapeHTML(p === "All" ? ui("all") : p)}</button>`
  ).join("");

  const list = gamesPlatform === "All" ? GAMES : GAMES.filter((g) => g.platform === gamesPlatform);
  grid.innerHTML = list.length
    ? list.map((g) => {
        const logo = g.logo && /^https?:/i.test(g.logo)
          ? `<img class="game-logo" src="${escapeHTML(g.logo)}" alt="" width="44" height="44" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
          : "";
        const link = g.url && /^https?:/i.test(g.url)
          ? `<a href="${escapeHTML(g.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(ui("openLink"))} &nearr;</a>`
          : "";
        const stats = g.competitive
          ? `<dl class="game-stats">
              <div><dt>${escapeHTML(ui("currentRank"))}</dt><dd>${escapeHTML(g.rank || ui("unranked"))}</dd></div>
              <div><dt>${escapeHTML(ui("role"))}</dt><dd>${escapeHTML(g.role || ui("flex"))}</dd></div>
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
    : `<div class="empty-state">${escapeHTML(ui("emptyGames"))}</div>`;
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-likes-filter]");
  if (!tab) return;
  gamesPlatform = tab.getAttribute("data-likes-filter");
  renderLikes();
  document.querySelector("#likes-filter-tabs .filter-tab.active")?.focus();
});

window.CMS.ready.then(renderLikes);
