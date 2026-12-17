/* ==========================================================================
   cms.js  —  Public-site runtime.

   1. Loads the content object (published JSON from the API, the admin's
      unsaved preview, or the built-in defaults) and merges it over DEFAULTS.
   2. Applies everything that is shared by every page: <head> metadata,
      theme colours + fonts, header / navigation, footer, custom sections,
      home-section order and visibility, and simple data-cms-* bindings.
   3. Exposes window.CMS so page scripts (script.js, likes.js …) can read
      the same content object:   CMS.ready.then(function (content) { … })

   To use a real database later, replace ONLY loadContent() below.

   Binding attributes understood in the HTML shells (value = dotted path):
     data-cms="pages.home.hero.title"        → textContent (hidden when empty)
     data-cms-src / -href / -alt / -placeholder / -label → that attribute
     data-cms-visible="pages.home.hero.visible"          → hidden when false
   ========================================================================== */
(function () {
  "use strict";

  var SC = window.SiteContent;
  var q = new URLSearchParams(location.search);
  var pageKey = (document.body && document.body.dataset.page) || "home";

  /* ---------- helpers ---------------------------------------------------- */
  function get(obj, path) {
    return String(path).split(".").reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  /* Links: block javascript:/data: URLs. */
  function safeHref(u) {
    u = String(u || "").trim();
    return /^(https?:|mailto:|tel:|\/|#|\.{0,2}\/|[\w.~%-]+(\/[\w.~%-]+)*(\.html)?([#?].*)?$)/i.test(u) ? u : "#";
  }
  /* Image / video sources: allow http(s), site-relative paths and data:image. */
  function safeSrc(u) {
    u = String(u || "").trim();
    return /^(https?:\/\/|\/|\.{1,2}\/|data:image\/|[\w.~%-]+(\/[\w.~%-]+)*(\?.*)?$)/i.test(u) ? u : "";
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function visible(x) { return x && x.visible !== false; }
  function isExternal(u) { return /^https?:/i.test(u); }

  /* ---------- the one place content is loaded --------------------------- */
  function loadContent() {
    if (q.has("raw")) return Promise.resolve({});                       // defaults only
    if (q.has("preview")) {                                             // admin live preview
      try { return Promise.resolve(JSON.parse(sessionStorage.getItem("cms_preview")) || {}); }
      catch (e) { return Promise.resolve({}); }
    }
    var timeout = new Promise(function (_, reject) { setTimeout(reject, 3500); });
    var request = fetch("/api/admin?a=content", { cache: "no-store" })    // ← swap for your DB/API
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); });
    return Promise.race([request, timeout]).catch(function (e) {
      console.warn("Content not loaded, using defaults", e);
      return {};
    });
  }

  /* ---------- <head>: title, meta, favicon ------------------------------- */
  function setMeta(attr, name, value) {
    var m = document.head.querySelector("meta[" + attr + '="' + name + '"]');
    if (!value) { if (m) m.remove(); return; }
    if (!m) { m = document.createElement("meta"); m.setAttribute(attr, name); document.head.appendChild(m); }
    m.setAttribute("content", value);
  }
  function applyHead(c) {
    var p = c.pages[pageKey] || {}, meta = p.meta || {};
    if (meta.title) document.title = meta.title;
    setMeta("name", "description", meta.description);
    setMeta("name", "author", c.site.author);
    setMeta("name", "theme-color", c.site.themeColor);
    setMeta("property", "og:title", meta.ogTitle || meta.title);
    setMeta("property", "og:description", meta.ogDescription || meta.description);
    setMeta("property", "og:image", safeSrc(meta.ogImage));
    setMeta("property", "og:type", "website");
    var icon = document.head.querySelector('link[rel="icon"]');
    if (c.site.favicon && icon) icon.setAttribute("href", safeSrc(c.site.favicon) || icon.getAttribute("href"));
  }

  /* ---------- theme: colours + fonts ------------------------------------- */
  function colorVars(v, base) {
    var css = "--bg-primary:" + v.background + ";--bg-secondary:" + v.surface + ";--text-primary:" + v.text +
      ";--accent:" + v.accent + ";--accent-contrast:" + v.accentContrast + ";--focus:" + v.focus + ";--status-online:" + v.online + ";";
    // If the background/surface/text were customised, derive the in-between shades so cards stay readable.
    if (v.background !== base.background || v.surface !== base.surface || v.text !== base.text) {
      css += "--bg-tertiary:color-mix(in srgb,var(--bg-secondary) 90%,var(--text-primary) 10%)" +
        ";--bg-hover:color-mix(in srgb,var(--bg-secondary) 82%,var(--text-primary) 18%)" +
        ";--border-color:color-mix(in srgb,var(--bg-primary) 86%,var(--text-primary) 14%)" +
        ";--border-strong:color-mix(in srgb,var(--bg-primary) 72%,var(--text-primary) 28%)" +
        ";--text-secondary:color-mix(in srgb,var(--text-primary) 72%,var(--bg-primary) 28%)" +
        ";--text-muted:color-mix(in srgb,var(--text-primary) 52%,var(--bg-primary) 48%);";
    }
    return css;
  }
  function applyTheme(c) {
    var t = c.theme, D = SC.DEFAULTS.theme, font = SC.FONT_PRESETS[t.fontSans] || SC.FONT_PRESETS.default;
    var gf = String(t.googleFont || "").trim().replace(/[^A-Za-z0-9 ]/g, "");
    if (gf) {
      font = '"' + gf + '", ' + font;
      var link = document.getElementById("cms-google-font") || document.head.appendChild(Object.assign(document.createElement("link"), { id: "cms-google-font", rel: "stylesheet" }));
      link.href = "https://fonts.googleapis.com/css2?family=" + encodeURIComponent(gf).replace(/%20/g, "+") + ":wght@400;500;600;700;800&display=swap";
    }
    var style = document.getElementById("cms-theme") || document.head.appendChild(Object.assign(document.createElement("style"), { id: "cms-theme" }));
    // Same order as style.css (:root first, then [data-theme=light]) so cascade behaves identically.
    style.textContent = ":root{" + colorVars(t.dark, D.dark) + "--font-sans:" + font + ";}" +
      '[data-theme="light"]{' + colorVars(t.light, D.light) + "}";
  }

  /* ---------- header / navigation ---------------------------------------- */
  var SVG = '<svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var NAV_ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/>',
    utensils: '<path d="M7 3v8a2 2 0 0 0 2 2v8"/><path d="M5 3v6"/><path d="M9 3v6"/><path d="M17 21V3c-2.5 1.5-4 4.5-4 8h4"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    film: '<rect x="2" y="2" width="20" height="20" rx="2.18"/><path d="M7 2v20M17 2v20M2 12h20M2 7h5M2 17h5M17 17h5M17 7h5"/>',
    gamepad: '<path d="M6 11h4M8 9v4"/><path d="M15 12h.01M18 10h.01"/><path d="M17.3 5H6.7a4 4 0 0 0-3.9 3.2l-1.3 6.4A3 3 0 0 0 6.6 17l1.6-2h7.6l1.6 2a3 3 0 0 0 5.1-2.4l-1.3-6.4A4 4 0 0 0 17.3 5Z"/>',
    flag: '<path d="M5 21V4h14l-3 4.5 3 4.5H5"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>'
  };

  function currentPageName() { return (location.pathname.split("/").pop() || "index").replace(/\.html$/i, "") || "index"; }
  function hrefPageName(href) {
    if (/^(https?:|mailto:|tel:|#)/i.test(href)) return null;
    var n = href.replace(/^\//, "").replace(/[?#].*$/, "").replace(/\.html$/i, "");
    return n || "index";
  }

  function renderHeader(c) {
    var header = document.getElementById("top");
    if (!header) return;
    var s = c.site, inner = el("div", "container header-inner");

    var brand = el("div", "brand"), name = el("a", "brand-name");
    name.href = safeHref(s.brandHref || "index.html");
    if (safeSrc(s.brandLogo)) {
      var logo = el("img", "brand-logo"); logo.src = safeSrc(s.brandLogo); logo.alt = s.brandLogoAlt || ""; logo.height = 28;
      name.append(logo);
    }
    name.append(document.createTextNode(s.brandName || ""));
    brand.append(name);
    if (s.brandHandle) brand.append(el("span", "brand-handle", s.brandHandle));
    inner.append(brand);

    var nav = el("nav", "site-nav"); nav.id = "site-nav"; nav.setAttribute("aria-label", "Primary Navigation");
    var list = el("ul", "nav-list"), here = currentPageName();
    (c.nav || []).filter(visible).forEach(function (n) {
      var li = el("li"), a = el("a", "nav-link"), target = hrefPageName(n.href || "");
      a.href = safeHref(n.href);
      if (isExternal(n.href)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      a.insertAdjacentHTML("beforeend", SVG + (NAV_ICONS[n.icon] || NAV_ICONS.link) + "</svg>");
      a.append(el("span", "nav-label", n.label));
      if (target !== null && target === here && !/#/.test(n.href)) { a.classList.add("active"); a.setAttribute("aria-current", "page"); }
      li.append(a); list.append(li);
    });
    nav.append(list); inner.append(nav);

    var actions = el("div", "header-actions");
    if (s.themeToggleEnabled !== false) {
      var btn = el("button", "btn-icon"); btn.type = "button"; btn.id = "theme-toggle";
      btn.setAttribute("aria-label", "Toggle light and dark theme"); btn.title = "Switch theme";
      var lbl = el("span", "", c.ui.themeLight); lbl.id = "theme-label"; btn.append(lbl);
      actions.append(btn);
    }
    inner.append(actions);
    header.replaceChildren(inner);
  }

  /* ---------- footer ------------------------------------------------------ */
  function renderFooter(c) {
    var old = document.querySelector("footer.site-footer"); if (old) old.remove();
    var f = c.footer; if (!f || !f.enabled) return;
    var footer = el("footer", "site-footer"), inner = el("div", "container footer-inner");
    if (f.brandText) inner.append(el("p", "footer-brand", f.brandText));
    if (f.copyright) inner.append(el("p", "footer-copy-line", f.copyright.replace(/\{year\}/g, new Date().getFullYear())));
    var contact = [];
    if (f.email) contact.push(["mailto:" + f.email, f.email]);
    if (f.phone) contact.push(["tel:" + f.phone.replace(/[^+\d]/g, ""), f.phone]);
    if (f.location) contact.push([null, f.location]);
    (f.links || []).filter(visible).forEach(function (l) { contact.push([l.url, l.label]); });
    if (f.showSocials) (c.pages.socials.items || []).filter(visible).forEach(function (s) { contact.push([s.url, s.platform]); });
    if (contact.length) {
      var ul = el("ul", "footer-links");
      contact.forEach(function (x) {
        var li = el("li");
        if (x[0]) { var a = el("a", "", x[1]); a.href = safeHref(x[0]); if (isExternal(x[0])) { a.target = "_blank"; a.rel = "noopener noreferrer"; } li.append(a); }
        else li.textContent = x[1];
        ul.append(li);
      });
      inner.append(ul);
    }
    footer.append(inner);
    var main = document.querySelector("main"); main.after(footer);
  }

  /* ---------- sections: visibility, custom blocks, order ----------------- */
  function customSection(b) {
    var s = el("section", "section cms-custom"), box = el("div", "container");
    s.id = "custom-" + b.id;
    if (b.heading) box.append(el("h2", "section-title", b.heading));
    if (b.body) box.append(el("p", "section-subtitle cms-pre", b.body));
    if (safeSrc(b.image)) {
      var img = el("img", "cms-custom-img"); img.src = safeSrc(b.image); img.alt = b.imageAlt || b.heading || ""; img.loading = "lazy";
      box.append(img);
    }
    if (b.buttonLabel && b.buttonUrl) {
      var a = el("a", "btn-primary cms-custom-btn", b.buttonLabel); a.href = safeHref(b.buttonUrl);
      if (isExternal(b.buttonUrl)) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      box.append(a);
    }
    s.append(box);
    return s;
  }
  function renderSections(c) {
    var main = document.querySelector("main"), page = c.pages[pageKey];
    if (!main || !page) return;
    main.querySelectorAll("[data-cms-visible]").forEach(function (n) { n.hidden = get(c, n.getAttribute("data-cms-visible")) === false; });
    main.querySelectorAll(".cms-custom").forEach(function (n) { n.remove(); });
    (page.custom || []).filter(visible).forEach(function (b) { main.append(customSection(b)); });
    if (page.order) {
      page.order.forEach(function (id) {
        var n = main.querySelector('[id="' + id + '"]') || main.querySelector('[id="custom-' + id + '"]');
        if (n) main.append(n);
      });
    }
  }

  /* ---------- simple bindings -------------------------------------------- */
  function bindAll(c) {
    document.querySelectorAll("[data-cms]").forEach(function (n) {
      var v = get(c, n.getAttribute("data-cms"));
      n.textContent = v == null ? "" : v; n.hidden = !v;
    });
    [["src", safeSrc], ["href", safeHref], ["alt", String], ["placeholder", String], ["label", String]].forEach(function (pair) {
      document.querySelectorAll("[data-cms-" + pair[0] + "]").forEach(function (n) {
        var v = get(c, n.getAttribute("data-cms-" + pair[0]));
        var attr = pair[0] === "label" ? "aria-label" : pair[0];
        n.setAttribute(attr, v ? pair[1](v) : "");
        if (pair[0] === "src") n.hidden = !v;
      });
    });
  }

  /* ---------- boot -------------------------------------------------------- */
  var CMS = window.CMS = {
    page: pageKey,
    content: SC.resolve({}),
    get: function (path) { return get(CMS.content, path); },
    ui: function (key) { return (CMS.content.ui || {})[key] || ""; },
    safeHref: safeHref, safeSrc: safeSrc, visible: visible
  };

  applyHead(CMS.content); applyTheme(CMS.content);                       // instant, from defaults (no flash of wrong colours)

  CMS.ready = loadContent().then(function (raw) {
    var c = CMS.content = SC.resolve(raw);
    try {
      applyHead(c); applyTheme(c); renderHeader(c); bindAll(c); renderSections(c); renderFooter(c);
    } catch (e) { console.error("CMS render error", e); }
    return c;
  });

  /* Reveal the page once the page scripts (registered after this file) have rendered. */
  CMS.ready.then(function () { return Promise.resolve(); }).then(function () {
    requestAnimationFrame(function () { document.documentElement.classList.remove("cms-loading"); });
  });
  setTimeout(function () { document.documentElement.classList.remove("cms-loading"); }, 4500);   // failsafe
})();
