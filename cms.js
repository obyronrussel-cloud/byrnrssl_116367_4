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
    if (c.socials) {
      SITE_CONFIG.socials = c.socials.map((s) => ({ ...s, id: s.platform.toLowerCase(), url: safe(s.url) }));
      renderSocials();
    }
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
