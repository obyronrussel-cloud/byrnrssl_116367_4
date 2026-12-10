/* Miscellaneous. Add one line per item (games, hobbies, anything).
   platform: category tag, e.g. "PC", "Retro", "Hobby". Each new word becomes its own filter tab.
   title:    item or game name.
   url:      optional link; shows a "Link" at the bottom right.
   rank:     competitive games only: your current rank (add rank AND role, even if empty, to show the rows).
   role:     competitive games only: your role or main (e.g. "Duelist").
             Leave rank and role out for RPG and other games and the card stays plain.
   logo:     optional image URL for the logo (https://...), shown beside the title. */
const GAMES = [
  { platform: "PC", title: "Valorant", rank: "Unranked", role: "Flex", logo: "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Valorant_logo_-_pink_color_version.svg/1280px-Valorant_logo_-_pink_color_version.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail" },
  { platform: "Retro", title: "Pokemon", logo: "https://upload.wikimedia.org/wikipedia/commons/e/e5/Pokemon_logo.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=original" },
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
          ? `<img class="game-logo" src="${escapeHTML(g.logo)}" alt="" width="44" height="44" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`
          : "";
        const link = g.url && /^https?:/i.test(g.url)
          ? `<a href="${escapeHTML(g.url)}" target="_blank" rel="noopener noreferrer">Open link &nearr;</a>`
          : "";
        const competitive = "rank" in g || "role" in g;
        const stats = competitive
          ? `<dl class="game-stats">
              <div><dt>Current rank</dt><dd>${escapeHTML(g.rank || "Unranked")}</dd></div>
              <div><dt>Role</dt><dd>${escapeHTML(g.role || "Flex")}</dd></div>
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

renderLikes();
