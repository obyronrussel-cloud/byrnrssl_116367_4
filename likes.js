/* Games I've played. Add one line per game.
   platform: "PC", "Retro", "Mobile"... each new word becomes its own filter tab.
   title:    game name.
   note:     short comment shown in the card body.
   status:   optional small label in the footer (e.g. "Finished", "Still playing").
   url:      optional link; shows a "Link" at the bottom right.
   image:    optional file name inside assets/likes/ (shown at the top of the card). */
const GAMES = [
{ platform: "PC", title: "Game name", Current Rank: "Unranked", url: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Valorant_logo_-_pink_color_version.svg/960px-Valorant_logo_-_pink_color_version.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail&_=20200516191842", image: "Valorant_logo_-_pink_color_version.svg" }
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
