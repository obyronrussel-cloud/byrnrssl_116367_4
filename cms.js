/* Applies content published from /admin on top of the static pages. */
(function () {
  const q = new URLSearchParams(location.search);
  if (q.has("raw")) return;
  const page = location.pathname.split("/").pop().replace(".html", "") || "index";
  const safe = (u) => (/^(https?:|mailto:|\/|#|[\w-]+(\.html)?([#?]|$))/i.test(u || "") ? u : "#");
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text || "" });

  function apply(c) {
    const p = (c.pages || {})[page] || {};
    if (p.title) document.title = p.title;
    if (p.desc) document.querySelector('meta[name="description"]')?.setAttribute("content", p.desc);
    for (const [sel, value] of Object.entries(p.text || {})) {
      const node = document.querySelector(sel);
      if (node) { node.textContent = value; node.hidden = !value; }
    }
    for (const [sel, url] of Object.entries(p.images || {})) {
      const node = document.querySelector(sel);
      if (node) { node.src = safe(url); node.hidden = !url; }
    }
    const sections = document.querySelectorAll("main > section");
    (p.hidden || []).forEach((i) => sections[i] && (sections[i].hidden = true));
    for (const b of p.blocks || []) {
      const s = el("section", "section"), box = el("div", "container");
      if (b.heading) box.append(el("h2", "section-title", b.heading));
      if (b.body) box.append(Object.assign(el("p", "section-subtitle", b.body), { style: "white-space:pre-line" }));
      if (b.image) box.append(Object.assign(el("img"), { src: safe(b.image), alt: b.heading || "", style: "max-width:100%;margin-top:16px;border-radius:12px" }));
      s.append(box);
      document.querySelector("main").append(s);
    }
    const list = document.querySelector(".nav-list");
    if (c.nav && list) {
      if (!c.nav.some((n) => n.href === "f1.html")) c.nav = [...c.nav, { label: "F1", href: "f1.html" }];
      const items = [...list.children];
      list.replaceChildren(...c.nav.map((n, i) => {
        const li = (items.find((x) => x.querySelector("a").getAttribute("href") === n.href) || items[i] || items[0]).cloneNode(true);
        const link = li.querySelector("a");
        link.href = safe(n.href);
        link.querySelector(".nav-label").textContent = n.label;
        const active = n.href.replace(".html", "") === page;
        link.classList.toggle("active", active);
        active ? link.setAttribute("aria-current", "page") : link.removeAttribute("aria-current");
        return li;
      }));
    }
    gallery("food-grid", c.food);
    gallery("photo-grid", c.photos);
    const order = document.getElementById("order-button");
    if (order && c.orderUrl) order.href = safe(c.orderUrl);
    if (c.socials) {
      SITE_CONFIG.socials = c.socials.map((s) => ({ ...s, id: s.platform.toLowerCase(), url: safe(s.url) }));
      renderSocials();
    }
  }

  function gallery(id, items) {
    const grid = document.getElementById(id);
    if (!grid || !items) return;
    const figures = items.filter((m) => m.image).map((m) => {
      const fig = el("figure", "food-item"), text = m.caption || "";
      let media;
      if (/\.(mp4|webm)$/i.test(m.image)) {
        media = Object.assign(el("video"), { src: safe(m.image), controls: true, playsInline: true, preload: "metadata" });
      } else {
        media = Object.assign(el("button", "food-zoom"), { type: "button" });
        media.setAttribute("aria-label", "Enlarge photo: " + text);
        media.setAttribute("aria-haspopup", "dialog");
        const img = Object.assign(el("img"), { src: safe(m.image), alt: text, loading: "lazy" });
        img.dataset.desc = m.desc || "";
        media.append(img);
      }
      fig.append(media, el("figcaption", "", text));
      if (m.desc) fig.append(el("p", "section-subtitle", m.desc));
      fig.dataset.category = (m.category || "").trim();
      return fig;
    });
    grid.replaceChildren(...(figures.length ? figures : [el("div", "empty-state", "Photos are coming soon.")]));
    const names = [...new Set(figures.map((f) => f.dataset.category).filter(Boolean))];
    if (!names.length) return;
    const tabs = el("div", "filter-tabs");
    tabs.style.marginBottom = "16px";
    ["All", ...names].forEach((name, i) => {
      const tab = Object.assign(el("button", i ? "filter-tab" : "filter-tab active", name), { type: "button" });
      tab.onclick = () => {
        tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === tab));
        grid.replaceChildren(...figures.filter((f) => !i || f.dataset.category === name));
      };
      tabs.append(tab);
    });
    grid.before(tabs);
  }

  window.addEventListener("load", async () => {
    try {
      const data = q.has("preview")
        ? JSON.parse(sessionStorage.getItem("cms_preview"))
        : await (await fetch("/api/admin?a=content")).json();
      if (data) apply(data);
    } catch (e) { console.warn("Content not loaded", e); }
  });
})();
