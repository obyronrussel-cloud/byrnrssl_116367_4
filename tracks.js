(function () {
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
  const img = (t, k) => t[k] ? `<figure><img class="track-img" src="${esc(t[k])}" alt="${esc(t[k + "Alt"] || t.name + " " + k)}" loading="lazy"><figcaption class="muted">${esc(t[k + "Caption"])}</figcaption></figure>` : `<div class="track-img track-none">No ${k} yet</div>`;
  const place = (t) => esc([t.city, t.country].filter(Boolean).join(", "));
  const facts = (t) => [["Length", t.length && t.length + " km"], ["Turns", t.turns], ["Direction", t.direction], ["Longest straight", t.straight], ["Lap record", t.lapRecord], ["Record holder", t.lapHolder], ["Record date", t.lapDate], ["Address", t.address], ["Also known as", t.altName]].filter((f) => f[1]).map((f) => `<dt>${f[0]}</dt><dd>${esc(f[1])}</dd>`).join("");
  const link = (url, label) => url ? `<a class="btn-icon" href="${esc(url)}" target="_blank" rel="noopener">${label}</a> ` : "";
  const detail = (t) => `<h2>${esc(t.name)}</h2><p>${place(t)}</p>${img(t, "photo")}${img(t, "layout")}<dl class="track-facts">${facts(t)}</dl><p class="track-text">${esc(t.description)}</p>${[["Competitions", "competitions"], ["Other information", "otherInfo"]].map(([h, k]) => t[k] ? `<h3>${h}</h3><p class="track-text">${esc(t[k])}</p>` : "").join("")}<p>${esc((t.categories || []).join(" · "))}</p>${link(t.website, "Official website")}${link(t.reference, "Reference")}`;
  window.Tracks = { esc, detail };
  const root = document.getElementById("tracks-root");
  if (!root) return;

  const $ = (id) => document.getElementById(id), dialog = $("track-dialog");
  let data = { tracks: [], categories: [] }, favs = new Set();
  try { favs = new Set(JSON.parse(localStorage.getItem("fav_tracks")) || []); } catch (e) {}
  const flag = '<div class="movie-poster movie-logo-fallback" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 21V4h14l-3 4.5 3 4.5H5"/></svg></div>';
  let tab = location.hash === "#favorites" ? "Favorites" : "All";
  const card = (t) => `<article class="embed-card"><div class="embed-header game-header">${t.photo ? `<img class="movie-poster" src="${esc(t.photo)}" alt="${esc(t.photoAlt)}" width="44" height="64" loading="lazy">` : flag}<div><span class="embed-platform-tag">${place(t)}</span><h3 class="embed-title">${esc(t.name)}</h3></div></div><dl class="game-stats"><div><dt>Length</dt><dd>${t.length ? esc(t.length) + " km" : "-"}</dd></div><div><dt>Turns</dt><dd>${esc(t.turns || "-")}</dd></div></dl><div class="embed-footer"><button type="button" data-fav="${esc(t.id)}" aria-pressed="${favs.has(t.id)}">${favs.has(t.id) ? "★ Favorited" : "☆ Favorite"}</button><button type="button" data-open="${esc(t.id)}">View details &nearr;</button></div></article>`;

  function draw() {
    $("t-tabs").innerHTML = ["All", "Featured", "Favorites"].map((x) => `<button type="button" class="filter-tab ${x === tab ? "active" : ""}" data-tab="${x}" aria-pressed="${x === tab}">${x}</button>`).join("");
    const list = data.tracks.filter((t) => (tab !== "Favorites" || favs.has(t.id)) && (tab !== "Featured" || t.featured)).sort((a, b) => a.name.localeCompare(b.name));
    root.innerHTML = list.length ? `<div class="embeds-grid">${list.map(card).join("")}</div>` : '<div class="empty-state">No entries here yet.</div>';
  }
  function open(id) {
    const t = data.tracks.find((x) => x.id === id);
    const more = data.tracks.filter((x) => x.recommended && x.id !== id && x.categories.some((c) => t.categories.includes(c))).slice(0, 3);
    $("track-detail").innerHTML = detail(t) + (more.length ? `<h3>You might also like</h3>${more.map((x) => `<button type="button" class="btn-icon" data-open="${esc(x.id)}">${esc(x.name)}</button>`).join(" ")}` : "");
    if (!dialog.open) dialog.showModal();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open],[data-fav],[data-tab]");
    if (!b) return;
    if (b.dataset.tab) { tab = b.dataset.tab; draw(); return $("t-tabs").querySelector(".active").focus(); }
    if (b.dataset.open) return open(b.dataset.open);
    const id = b.dataset.fav;
    favs.has(id) ? favs.delete(id) : favs.add(id);
    try { localStorage.setItem("fav_tracks", JSON.stringify([...favs])); } catch (err) {}
    draw();
  });
  $("t-close").onclick = () => dialog.close();
  fetch("/api/admin?a=tracks").then((r) => { if (!r.ok) throw 0; return r.json(); }).then((d) => {
    data = d;
    draw();
  }).catch(() => (root.innerHTML = '<p role="alert">Circuits could not be loaded. Reload to try again.</p>'));
})();
