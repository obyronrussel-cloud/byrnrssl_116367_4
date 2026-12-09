/* Things you like. Add one line per item.
   category: any word; each new word becomes its own filter tab.
   note:     optional short sentence.
   url:      optional link; the card opens it in a new tab.
   image:    optional file name inside assets/likes/ (shown at the top of the card). */
const LIKES = [
  { title: "PC Gaming", category: "Games", note: "Edit this note in likes.js." },
  { title: "Retro Gaming", category: "Games", note: "Edit this note in likes.js." },
  { title: "Personal Archiving", category: "Random", note: "Edit this note in likes.js." },
  { title: "Makwento", category: "Videos", note: "On my Featured tab.", url: "https://www.facebook.com/MakwentoPH" },
  { title: "Chambalero", category: "Videos", note: "On my Featured tab.", url: "https://youtu.be/P0LRpN38_fg" },
  { title: "Top Podcast", category: "Music", note: "My 2026 Spotify Wrapped pick.", url: "https://open.spotify.com/show/0ZJRL9GoGYZIwRVa7Fd2KA" },
  { title: "Krazy Krunchy Chicken", category: "Food", note: "Crispy wings. See the KKC tab.", url: "food.html" }
];

let likesCategory = "All";

function renderLikes() {
  const tabs = document.getElementById("likes-filter-tabs");
  const grid = document.getElementById("likes-grid");
  if (!tabs || !grid) return;

  const categories = ["All", ...new Set(LIKES.map((l) => l.category))];
  tabs.innerHTML = categories.map((c) =>
    `<button type="button" class="filter-tab ${c === likesCategory ? "active" : ""}" data-likes-filter="${escapeHTML(c)}" aria-pressed="${c === likesCategory}">${escapeHTML(c)}</button>`
  ).join("");

  const shown = likesCategory === "All" ? LIKES : LIKES.filter((l) => l.category === likesCategory);
  grid.innerHTML = shown.length
    ? shown.map((l) => {
        const external = l.url && /^https?:/i.test(l.url);
        const img = l.image
          ? `<div class="like-thumb"><img src="assets/likes/${encodeURIComponent(l.image)}" alt="" loading="lazy"></div>`
          : "";
        const body = `${img}<div class="like-body"><span class="like-cat">${escapeHTML(l.category)}</span><h3 class="like-title">${escapeHTML(l.title)}</h3>${l.note ? `<p class="like-note">${escapeHTML(l.note)}</p>` : ""}</div>`;
        return l.url
          ? `<a class="like-card" href="${escapeHTML(l.url)}"${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${body}</a>`
          : `<article class="like-card">${body}</article>`;
      }).join("")
    : `<div class="empty-state">Nothing here yet.</div>`;
}

document.addEventListener("click", (e) => {
  const tab = e.target.closest("[data-likes-filter]");
  if (!tab) return;
  likesCategory = tab.getAttribute("data-likes-filter");
  renderLikes();
  document.querySelector("#likes-filter-tabs .filter-tab.active")?.focus();
});

renderLikes();
