/* ==========================================================================
   admin-app.js  —  The CMS dashboard.

   • Edits the SAME content object the public site reads (content-defaults.js).
   • Every tab is built from small field helpers (text, textarea, image, color,
     toggle, select, strings) and a generic list editor (add / duplicate /
     delete / move up / move down / show-hide) — so adding a new editable
     field later is one line in the tab's builder function.
   • Persistence is isolated in api() + save()/load() near the bottom.
     Swap those for your own database endpoints if you move off Vercel Blob.
   ========================================================================== */
(function () {
  "use strict";

  var SC = window.SiteContent;
  var $ = function (id) { return document.getElementById(id); };
  var PAGE_FILES = { home: "index.html", socials: "socials.html", photos: "photos.html", kkc: "KKC.html" };
  var PAGE_NAMES = { home: "Home", socials: "Socials", photos: "Photos", kkc: "KKC" };
  var state = { data: null, saved: null, tab: "site", dirty: false, busy: false, preview: false, previewPage: "home", online: true };
  var openItems = new WeakMap();            // remembers which list items are expanded
  var previewTimer = null;
  var panelHooks = {};                      // tabId -> [fn(data)] registered through window.AdminCMS.before()

  /* ------------------------------------------------------------------ DOM */
  function h(tag, attrs) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      var v = attrs[k];
      if (k === "class") n.className = v;
      else if (k === "text") n.textContent = v;
      else if (k.slice(0, 2) === "on") n[k] = v;
      else if (v !== false && v != null) n.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c == null || c === false) continue;
      n.append(c.nodeType ? c : document.createTextNode(c));
    }
    return n;
  }
  function btn(label, onclick, cls, title) {
    return h("button", { type: "button", class: "btn " + (cls || ""), text: label, onclick: onclick, title: title || false, "aria-label": title || false });
  }

  /* ---------------------------------------------------------------- toast */
  var toastTimer;
  function toast(msg, kind) {
    var t = $("toast");
    t.textContent = msg; t.className = "toast show " + (kind || "ok"); t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); t.hidden = true; }, kind === "error" ? 6000 : 3200);
  }

  /* -------------------------------------------------------------- confirm */
  function confirmDialog(title, message, okLabel, danger) {
    return new Promise(function (resolve) {
      var d = $("confirm");
      $("confirm-title").textContent = title;
      $("confirm-msg").textContent = message;
      var ok = $("confirm-ok");
      ok.textContent = okLabel || "Confirm";
      ok.className = "btn " + (danger ? "danger" : "primary");
      d.returnValue = "";
      d.onclose = function () { resolve(d.returnValue === "ok"); };
      d.showModal();
    });
  }

  /* ----------------------------------------------------- dirty / preview */
  function touch() {
    state.dirty = true;
    paintStatus();
    if (state.preview) { clearTimeout(previewTimer); previewTimer = setTimeout(refreshPreview, 700); }
  }
  function paintStatus() {
    var s = $("status");
    s.textContent = !state.online ? "Server unreachable" : state.dirty ? "Unsaved changes" : "All changes saved";
    s.className = "chip " + (!state.online ? "bad" : state.dirty ? "warn" : "good");
    $("discard").disabled = $("save-draft").disabled = $("publish").disabled = state.busy;
    $("discard").classList.toggle("dim", !state.dirty);
  }
  function refreshPreview() {
    var frame = $("frame"), y = 0;
    try { y = frame.contentWindow.scrollY; } catch (e) {}
    try { sessionStorage.setItem("cms_preview", JSON.stringify(state.data)); } catch (e) { toast("Preview unavailable: " + e.message, "error"); return; }
    frame.onload = function () { setTimeout(function () { try { frame.contentWindow.scrollTo(0, y); } catch (e) {} }, 120); };
    frame.src = "/" + PAGE_FILES[state.previewPage] + "?preview=1&t=" + Date.now();
  }
  function setPreview(on) {
    state.preview = on;
    document.body.classList.toggle("with-preview", on);
    $("preview-toggle").setAttribute("aria-pressed", on);
    if (on) refreshPreview(); else $("frame").removeAttribute("src");
  }

  /* ------------------------------------------------------- field helpers */
  var F = {
    text: function (k, l, o) { return Object.assign({ k: k, l: l, t: "text" }, o); },
    url: function (k, l, o) { return Object.assign({ k: k, l: l, t: "text", ph: "https://…" }, o); },
    area: function (k, l, o) { return Object.assign({ k: k, l: l, t: "area" }, o); },
    img: function (k, l, o) { return Object.assign({ k: k, l: l, t: "img" }, o); },
    color: function (k, l, o) { return Object.assign({ k: k, l: l, t: "color" }, o); },
    tog: function (k, l, o) { return Object.assign({ k: k, l: l, t: "tog" }, o); },
    sel: function (k, l, opts, o) { return Object.assign({ k: k, l: l, t: "sel", opts: opts }, o); },
    strs: function (k, l, o) { return Object.assign({ k: k, l: l, t: "strs" }, o); }
  };

  function wrapField(f, control, extra) {
    return h("div", { class: "field" + (f.t === "tog" ? " field-tog" : "") + (f.wide ? " wide" : "") },
      f.t === "tog" ? null : h("label", { text: f.l }), control, f.help ? h("small", { class: "help", text: f.help }) : null, extra);
  }

  function buildField(obj, f) {
    var k = f.k, v = obj[k];
    if (f.t === "text" || f.t === "area") {
      var i = h(f.t === "area" ? "textarea" : "input", { class: "input", rows: f.rows || 3, placeholder: f.ph || false });
      if (f.t === "text") i.type = "text";
      i.value = v == null ? "" : v;
      i.oninput = function () { obj[k] = i.value; touch(); };
      return wrapField(f, i);
    }
    if (f.t === "tog") {
      var c = h("input", { type: "checkbox", role: "switch" });
      c.checked = v !== false && !!v;
      c.onchange = function () { obj[k] = c.checked; touch(); };
      return wrapField(f, h("label", { class: "switch" }, c, h("span", { class: "slider" }), h("span", { class: "switch-text", text: f.l })));
    }
    if (f.t === "sel") {
      var s = h("select", { class: "input" });
      f.opts.forEach(function (o) {
        var val = typeof o === "string" ? o : o.v, lab = typeof o === "string" ? (o || "(none / auto)") : o.l;
        s.append(h("option", { value: val, text: lab }));
      });
      s.value = v == null ? "" : v;
      s.onchange = function () { obj[k] = s.value; touch(); };
      return wrapField(f, s);
    }
    if (f.t === "color") return wrapField(f, colorControl(obj, k));
    if (f.t === "img") return wrapField(f, imageControl(obj, k));
    if (f.t === "strs") return wrapField(f, stringsControl(obj, k));
    return h("div");
  }

  function colorControl(obj, k) {
    var pick = h("input", { type: "color", class: "swatch" }), hex = h("input", { type: "text", class: "input hex", maxlength: 7, spellcheck: "false" });
    pick.value = /^#[0-9a-f]{6}$/i.test(obj[k]) ? obj[k] : "#000000";
    hex.value = obj[k] || "";
    pick.oninput = function () { obj[k] = hex.value = pick.value; touch(); };
    hex.oninput = function () {
      var x = hex.value.trim(); if (x && x[0] !== "#") x = "#" + x;
      if (/^#[0-9a-f]{6}$/i.test(x)) { obj[k] = x; pick.value = x; hex.classList.remove("invalid"); touch(); } else hex.classList.add("invalid");
    };
    return h("div", { class: "color-row" }, pick, hex);
  }

  /* ---- images: URL input + upload + clear + live preview ---------------- */
  function imageControl(obj, k, notify) {
    notify = notify || touch;
    var url = h("input", { type: "text", class: "input", placeholder: "https://… or /assets/…" });
    var prev = h("div", { class: "img-prev" });
    var file = h("input", { type: "file", accept: ".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/jpg,image/png,image/webp,image/gif", hidden: true });
    var up = btn("Upload", function () { file.click(); }, "small");
    var clear = btn("Clear", function () { obj[k] = ""; url.value = ""; paint(); notify(); }, "small ghost");
    function paint() {
      prev.replaceChildren();
      var u = (obj[k] || "").trim();
      if (!u) { prev.append(h("span", { class: "muted", text: "No image" })); return; }
      var video = /\.(mp4|webm)(\?.*)?$/i.test(u);
      var m = h(video ? "video" : "img", { src: u, alt: "Preview", muted: video, controls: video, preload: video ? "metadata" : false, referrerpolicy: "no-referrer" });
      m.onerror = function () { prev.replaceChildren(h("span", { class: "bad", text: "Can't load this URL" })); };
      prev.append(m);
    }
    url.value = obj[k] || "";
    url.oninput = function () { obj[k] = url.value.trim(); paint(); notify(); };
    file.onchange = function () {
      var f = file.files[0]; if (!f) return;
      up.disabled = true; up.textContent = "Uploading…";
      uploadFile(f).then(function (u) { obj[k] = url.value = u; paint(); notify(); toast("Image uploaded"); })
        .catch(function (e) { toast(e.message, "error"); })
        .then(function () { up.disabled = false; up.textContent = "Upload"; file.value = ""; });
    };
    paint();
    return h("div", { class: "image-field" }, prev, h("div", { class: "image-ctl" }, url, h("div", { class: "row-btns" }, up, clear, file)));
  }

  /* ---- list of plain strings (interests …) ------------------------------ */
  function stringsControl(obj, k) {
    var box = h("div", { class: "strs" });
    obj[k] = obj[k] || [];
    function draw() {
      box.replaceChildren();
      obj[k].forEach(function (val, i) {
        var inp = h("input", { type: "text", class: "input" }); inp.value = val;
        inp.oninput = function () { obj[k][i] = inp.value; touch(); };
        box.append(h("div", { class: "str-row" }, inp,
          btn("↑", function () { move(obj[k], i, -1); draw(); touch(); }, "icon", "Move up"),
          btn("↓", function () { move(obj[k], i, 1); draw(); touch(); }, "icon", "Move down"),
          btn("✕", function () { obj[k].splice(i, 1); draw(); touch(); }, "icon danger-text", "Delete")));
      });
      box.append(btn("+ Add", function () { obj[k].push(""); draw(); touch(); box.querySelectorAll("input")[obj[k].length - 1].focus(); }, "small"));
    }
    draw();
    return box;
  }

  function move(arr, i, d) {
    var j = i + d; if (j < 0 || j >= arr.length) return false;
    arr.splice(j, 0, arr.splice(i, 1)[0]); return true;
  }

  /* ---- a card (group) of fields bound to one object ---------------------- */
  function card(title, desc) {
    var c = h("section", { class: "card" }, h("h3", { text: title }), desc ? h("p", { class: "card-desc", text: desc }) : null);
    $("panel").append(c);
    return c;
  }
  function fields(c, obj, list) {
    var grid = h("div", { class: "grid" });
    list.forEach(function (f) { grid.append(buildField(obj, f)); });
    c.append(grid);
    return grid;
  }

  /* ---- generic repeating-item editor (add / delete / duplicate / reorder) - */
  function listEditor(c, arr, spec) {
    var wrap = h("div", { class: "list" });
    function redraw() { var y = window.scrollY; render(); window.scrollTo(0, y); }
    function structural() { SC.normalize(state.data); touch(); redraw(); }

    var bar = h("div", { class: "list-bar" }, h("strong", { text: arr.length + " " + (arr.length === 1 ? spec.noun : spec.noun + "s") }));
    var actions = h("div", { class: "row-btns" });
    actions.append(btn("+ Add " + spec.noun, function () {
      var item = spec.blank(); openItems.set(item, true); arr.push(item); structural();
    }, "primary small"));
    if (spec.bulk) {
      var bf = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/gif", multiple: true, hidden: true });
      bf.onchange = function () { bulkUpload([].slice.call(bf.files), arr, spec.bulk, structural); bf.value = ""; };
      actions.append(btn("Upload multiple…", function () { bf.click(); }, "small"), bf);
    }
    bar.append(actions);
    wrap.append(bar);

    if (!arr.length) wrap.append(h("p", { class: "empty", text: spec.empty || "Nothing here yet. Use the Add button." }));

    arr.forEach(function (item, i) {
      var title = h("span", { class: "item-title", text: spec.title(item, i) });
      var eye = null;
      if ("visible" in item) {
        var vis = h("input", { type: "checkbox", role: "switch", "aria-label": "Show on site" });
        vis.checked = item.visible !== false;
        vis.onclick = function (e) { e.stopPropagation(); };
        vis.onchange = function () { item.visible = vis.checked; row.classList.toggle("is-hidden", !vis.checked); touch(); };
        eye = h("label", { class: "switch mini", title: "Show on site", onclick: function (e) { e.stopPropagation(); } }, vis, h("span", { class: "slider" }));
      }
      var tools = h("span", { class: "row-btns", onclick: function (e) { e.preventDefault(); e.stopPropagation(); } },
        btn("↑", function () { if (move(arr, i, -1)) structural(); }, "icon", "Move up"),
        btn("↓", function () { if (move(arr, i, 1)) structural(); }, "icon", "Move down"),
        btn("⧉", function () {
          var copy = SC.clone(item); if ("id" in copy) copy.id = SC.uid();
          arr.splice(i + 1, 0, copy); openItems.set(copy, true); structural();
        }, "icon", "Duplicate"),
        btn("✕", function () {
          confirmDialog("Delete this " + spec.noun + "?", "“" + spec.title(item, i) + "” will be removed from the site when you save.", "Delete", true)
            .then(function (ok) { if (ok) { arr.splice(i, 1); structural(); } });
        }, "icon danger-text", "Delete"));
      var summary = h("summary", {}, h("span", { class: "item-num", text: String(i + 1) }), title, eye, tools);
      var body = h("div", { class: "item-body" });
      var row = h("details", { class: "item" + (item.visible === false ? " is-hidden" : "") }, summary, body);
      row.open = !!openItems.get(item);
      row.ontoggle = function () { openItems.set(item, row.open); };
      // Fields are built lazily the first time the item is opened (keeps big lists fast).
      var built = false;
      function build() {
        if (built) return; built = true;
        var visibleless = spec.fields.filter(function (f) { return f.k !== "visible"; });
        var g = h("div", { class: "grid" });
        var entries = visibleless.map(function (f) {
          var node = buildField(item, f);
          g.append(node);
          return { f: f, node: node };
        });
        function syncVisibility() {
          entries.forEach(function (e) {
            if (typeof e.f.showWhen === "function") e.node.hidden = !e.f.showWhen(item);
          });
        }
        syncVisibility();
        body.append(g);
        body.addEventListener("input", function () { title.textContent = spec.title(item, i); syncVisibility(); });
        body.addEventListener("change", function () { title.textContent = spec.title(item, i); syncVisibility(); });
      }
      if (row.open) build();
      row.addEventListener("toggle", function () { if (row.open) build(); });
      wrap.append(row);
    });
    c.append(wrap);
  }

  /* ---- upload many images at once (galleries) --------------------------- */
  function bulkUpload(files, arr, make, done) {
    if (!files.length) return;
    var failed = [], n = 0;
    state.busy = true; paintStatus();
    files.reduce(function (p, f) {
      return p.then(function () {
        toast("Uploading " + (++n) + " of " + files.length + ": " + f.name);
        return uploadFile(f).then(function (u) { arr.push(make(u, f.name)); }).catch(function (e) { failed.push(f.name + " (" + e.message + ")"); });
      });
    }, Promise.resolve()).then(function () {
      state.busy = false; paintStatus(); done();
      toast(failed.length ? "Failed: " + failed.join(", ") : "Uploaded " + files.length + " file(s). Remember to save.", failed.length ? "error" : "ok");
    });
  }
  function shrink(f) {
    return createImageBitmap(f).then(function (bmp) {
      var k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
      var c = h("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return new Promise(function (done) { c.toBlob(done, "image/jpeg", 0.85); });
    });
  }
  function uploadFile(f) {
    var extMap = { jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };
    var mime = f.type === "image/jpg" ? "image/jpeg" : (f.type || extMap[(String(f.name || "").split(".").pop() || "").toLowerCase()] || "");
    var prep = f.size > 3500000 && mime !== "image/gif" ? shrink(f) : Promise.resolve(f);
    return prep.then(function (body) { return api("upload", body, body.type === "image/jpg" ? "image/jpeg" : (body.type || mime)); }).then(function (r) { return r.url; });
  }

  /* ---------------------------------------------------------- item specs */
  var NAV_ICONS = SC.NAV_ICON_KEYS, SOCIAL_ICONS = [""].concat(SC.PLATFORM_ICON_KEYS);
  var specs = {
    nav: { noun: "link", title: function (n) { return n.label || "(unnamed link)"; }, empty: "No navigation links.",
      blank: function () { return { id: SC.uid(), label: "New link", href: "index.html", icon: "link", visible: true }; },
      fields: [F.text("label", "Label"), F.text("href", "Link (page like socials.html, or full https:// URL)", { ph: "socials.html" }), F.sel("icon", "Icon (shown in the mobile tab bar)", NAV_ICONS)] },
    embeds: { noun: "featured item", title: function (e) { return (e.platform || "?") + " — " + (e.title || "Untitled"); },
      blank: function () { return { visible: true, platform: "YouTube", title: "New item", type: "iframe", aspect: "video", embedUrl: "", fallbackUrl: "", note: "", description: "", meta: "", secondaryUrl: "", secondaryLabel: "", imageUrl: "", caption: "", imageAlt: "" }; },
      fields: [F.text("platform", "Platform / Category (also the filter tab name)"), F.text("title", "Title"),
        F.sel("type", "Media type", [{ v: "iframe", l: "Video / Embedded player" }, { v: "photo", l: "Photo" }, { v: "link", l: "Link card (no embed)" }]),
        F.sel("aspect", "Player shape", [{ v: "video", l: "Video (16:9)" }, { v: "standard", l: "Standard (playlist / audio)" }], { showWhen: function (e) { return e.type !== "photo" && e.type !== "link"; } }),
        F.url("embedUrl", "Video / Embed URL (the provider’s /embed address, https only)", { wide: true, showWhen: function (e) { return e.type !== "photo" && e.type !== "link"; } }),
        F.img("imageUrl", "Photo (JPG, JPEG, PNG, WebP)", { wide: true, help: "Upload a photo or paste an image URL. Shown when Photo is selected (or when no video URL is provided). Use Upload to replace or Clear to remove.", showWhen: function (e) { return e.type !== "link"; } }),
        F.text("caption", "Photo caption (optional)", { wide: true, showWhen: function (e) { return e.type !== "link"; } }),
        F.text("imageAlt", "Photo alt text (optional)", { showWhen: function (e) { return e.type !== "link"; } }),
        F.url("fallbackUrl", "Direct URL link (optional, button label is editable in Small labels)", { wide: true }),
        F.text("note", "Footer note (optional)"),
        F.text("meta", "Link-card label (link cards only)", { showWhen: function (e) { return e.type === "link"; } }),
        F.area("description", "Description (optional)", { rows: 2, wide: true }),
        F.url("secondaryUrl", "Second link URL (link cards only)", { showWhen: function (e) { return e.type === "link"; } }),
        F.text("secondaryLabel", "Second link label", { showWhen: function (e) { return e.type === "link"; } })] },
    games: { noun: "game", title: function (g) { return g.title || "Untitled"; },
      blank: function () { return { visible: true, platform: "PC", title: "New game", competitive: false, rank: "", role: "", logo: "", url: "" }; },
      fields: [F.text("platform", "Category (also the filter tab)"), F.text("title", "Title"),
        F.tog("competitive", "Show rank & role (competitive games)"), F.text("rank", "Current rank"), F.text("role", "Role / main"),
        F.img("logo", "Logo image"), F.url("url", "Link (optional)")] },
    movies: { noun: "title", title: function (m) { return (m.title || "Untitled") + (m.year ? " (" + m.year + ")" : ""); },
      blank: function () { return { visible: true, type: "Movies", genre: "", title: "New title", year: "", status: "Watched", url: "", poster: "" }; },
      fields: [F.sel("type", "Type", ["Movies", "Series"]), F.text("genre", "Genre tag"), F.text("title", "Title"), F.text("year", "Year"),
        F.text("status", "Watch status (Watched, Watching, Plan to Watch…)"), F.url("url", "Link (optional)"), F.img("poster", "Poster image")] },
    socials: { noun: "social link", title: function (s) { return s.platform || "Untitled"; },
      blank: function () { return { visible: true, platform: "Website", username: "", url: "https://", description: "", icon: "" }; },
      fields: [F.text("platform", "Platform name"), F.text("username", "Username / handle"), F.url("url", "Profile URL", { wide: true }),
        F.text("description", "Short description (optional)", { wide: true }), F.sel("icon", "Icon (blank = match platform name)", SOCIAL_ICONS)] },
    gallery: { noun: "photo", title: function (g, i) { return g.caption || g.name || "Photo " + (i + 1); }, empty: "No photos yet. Use “Upload multiple…” or Add photo.",
      blank: function () { return { visible: true, image: "", alt: "", caption: "New photo", desc: "", category: "", name: "", date: new Date().toISOString() }; },
      bulk: function (url, name) { return { visible: true, image: url, alt: "", caption: name.replace(/\.\w+$/, ""), desc: "", category: "", name: name, date: new Date().toISOString() }; },
      fields: [F.img("image", "Image or video (.mp4/.webm URL)"), F.text("caption", "Caption"), F.text("alt", "Alt text (describes the image for screen readers)"),
        F.area("desc", "Description (optional)", { rows: 2 }), F.text("category", "Album / category (creates filter tabs)")] },
    custom: { noun: "section", title: function (b) { return b.heading || "(untitled section)"; }, empty: "No extra sections.",
      blank: function () { return { id: SC.uid(), visible: true, heading: "New section", body: "", image: "", imageAlt: "", buttonLabel: "", buttonUrl: "" }; },
      fields: [F.text("heading", "Heading"), F.area("body", "Text (line breaks are kept)", { rows: 5, wide: true }), F.img("image", "Image"),
        F.text("imageAlt", "Image alt text"), F.text("buttonLabel", "Button label (optional)"), F.url("buttonUrl", "Button link")] },
    footerLinks: { noun: "footer link", title: function (l) { return l.label || "(unnamed)"; }, empty: "No extra footer links.",
      blank: function () { return { visible: true, label: "New link", url: "https://" }; },
      fields: [F.text("label", "Label"), F.url("url", "URL")] }
  };

  /* -------------------------------------------------------------- tabs */
  var TABS = [
    { id: "site", label: "Brand & Navigation", group: "Site", build: function (d) {
      var c = card("Brand", "The name, handle and logo shown at the top-left of every page.");
      fields(c, d.site, [F.text("brandName", "Brand name"), F.text("brandHandle", "Handle (small text next to the name)"), F.url("brandHref", "Brand link", { ph: "index.html" }),
        F.img("brandLogo", "Logo image (optional)"), F.text("brandLogoAlt", "Logo alt text"), F.img("favicon", "Browser-tab icon (favicon)")]);
      c = card("Header options");
      fields(c, d.site, [F.tog("themeToggleEnabled", "Show the light/dark toggle button"), F.text("skipLinkText", "“Skip to content” text (accessibility)")]);
      fields(c, d.ui, [F.text("themeLight", "Toggle label when site is dark"), F.text("themeDark", "Toggle label when site is light")]);
      c = card("Navigation links", "Order here = order in the header and the mobile tab bar. Use the switch to hide a link without deleting it.");
      listEditor(c, d.nav, specs.nav);
    } },
    { id: "theme", label: "Colors & Fonts", group: "Site", build: function (d) {
      var colors = function (obj, label) {
        var c = card(label);
        fields(c, obj, [F.color("background", "Page background"), F.color("surface", "Cards & surfaces"), F.color("text", "Text"),
          F.color("accent", "Accent (buttons, active tabs)"), F.color("accentContrast", "Text on accent"), F.color("focus", "Focus ring"), F.color("online", "Status dot")]);
      };
      colors(d.theme.dark, "Dark mode colors"); colors(d.theme.light, "Light mode colors");
      var c = card("Fonts", "Pick a preset, or type any Google Fonts family name (it loads automatically and takes priority).");
      fields(c, d.theme, [F.sel("fontSans", "Font style", [{ v: "default", l: "Default (Inter / system)" }, { v: "system", l: "System UI" }, { v: "serif", l: "Serif (Georgia)" }, { v: "rounded", l: "Rounded" }, { v: "mono", l: "Monospace" }]),
        F.text("googleFont", "Google Font name (optional)", { ph: "e.g. Poppins, Lora, DM Sans" })]);
      c = card("Browser UI colour"); fields(c, d.site, [F.color("themeColor", "Mobile browser bar colour")]);
    } },
    { id: "layout", label: "Home layout", group: "Home page", build: function (d) {
      var home = d.pages.home;
      var c = card("Section order & visibility", "Reorder or hide the sections of the home page.");
      var names = { home: "Hero / profile", embeds: "Featured contents", likes: "Games", movies: "Movies & series", tracks: "Favorite tracks" };
      home.order.forEach(function (id, i) {
        var builtin = SC.HOME_SECTIONS[id], target = builtin ? home[builtin] : home.custom.filter(function (b) { return b.id === id; })[0];
        if (!target) return;
        var vis = h("input", { type: "checkbox", role: "switch" }); vis.checked = target.visible !== false;
        vis.onchange = function () { target.visible = vis.checked; touch(); };
        c.append(h("div", { class: "order-row" }, h("span", { class: "item-num", text: String(i + 1) }),
          h("span", { class: "item-title", text: builtin ? names[id] : (target.heading || "(custom section)") + "  · custom" }),
          h("label", { class: "switch mini", title: "Show on site" }, vis, h("span", { class: "slider" })),
          h("span", { class: "row-btns" }, btn("↑", function () { if (move(home.order, i, -1)) { touch(); render(); } }, "icon", "Move up"),
            btn("↓", function () { if (move(home.order, i, 1)) { touch(); render(); } }, "icon", "Move down"))));
      });
      c = card("Custom sections", "Add your own text / image / button blocks to the home page. They appear in the order list above.");
      listEditor(c, home.custom, specs.custom);
    } },
    { id: "hero", label: "Hero / profile", group: "Home page", build: function (d) {
      var c = card("Profile");
      fields(c, d.pages.home.hero, [F.tog("visible", "Show this section"), F.img("avatar", "Profile picture"), F.text("avatarAlt", "Picture alt text"),
        F.text("title", "Name (main heading)"), F.text("username", "Username line"), F.area("bio", "Bio", { rows: 3, wide: true })]);
      c = card("Status badge");
      fields(c, d.pages.home.hero, [F.tog("statusVisible", "Show status badge"), F.text("status", "Status text")]);
      c = card("Current focus tags");
      fields(c, d.pages.home.hero, [F.text("focusLabel", "Label"), F.strs("interests", "Tags", { wide: true })]);
    } },
    { id: "featured", label: "Featured contents", group: "Home page", build: function (d) {
      var s = d.pages.home.embeds, c = card("Section text");
      fields(c, s, [F.tog("visible", "Show this section"), F.sel("layout", "Default layout", [{ v: "list", l: "List (accordion rows)" }, { v: "grid", l: "Grid (cards)" }]), F.text("title", "Title"), F.area("subtitle", "Subtitle", { rows: 2, wide: true })]);
      c = card("Videos, photos, playlists & podcasts", "Platform names become the filter tabs. Switch any item between Video, Photo, and Link card without creating a new entry.");
      listEditor(c, s.items, specs.embeds);
    } },
    { id: "games", label: "Games", group: "Home page", build: function (d) {
      var s = d.pages.home.games, c = card("Section text");
      fields(c, s, [F.tog("visible", "Show this section"), F.text("title", "Title"), F.area("subtitle", "Subtitle", { rows: 2, wide: true })]);
      c = card("Games"); listEditor(c, s.items, specs.games);
    } },
    { id: "movies", label: "Movies & series", group: "Home page", build: function (d) {
      var s = d.pages.home.movies, c = card("Section text");
      fields(c, s, [F.tog("visible", "Show this section"), F.text("title", "Title"), F.area("subtitle", "Subtitle", { rows: 2, wide: true })]);
      c = card("Movies & series"); listEditor(c, s.items, specs.movies);
    } },
    { id: "tracks", label: "Favorite tracks", group: "Home page", build: function (d) {
      var s = d.pages.home.tracks, c = card("Section text");
      fields(c, s, [F.tog("visible", "Show this section"), F.text("title", "Title"), F.area("subtitle", "Subtitle", { rows: 2, wide: true })]);
      c = card("Circuits", "The circuits themselves (photos, facts, categories) have their own manager.");
      c.append(h("a", { class: "btn primary", href: "/admin/tracks", text: "Open the Tracks manager →" }));
    } },
    { id: "socials", label: "Socials page", group: "Other pages", build: function (d) {
      var p = d.pages.socials, c = card("Page text");
      fields(c, p, [F.text("title", "Title"), F.area("subtitle", "Subtitle", { rows: 2, wide: true }),
        F.tog("searchVisible", "Show the search box"), F.text("searchPlaceholder", "Search placeholder"), F.text("searchLabel", "Search label (screen readers)")]);
      c = card("Social links"); listEditor(c, p.items, specs.socials);
      c = card("Extra sections"); listEditor(c, p.custom, specs.custom);
    } },
    { id: "photos", label: "Photos page", group: "Other pages", build: function (d) {
      var p = d.pages.photos, c = card("Page text");
      fields(c, p, [F.text("title", "Title"), F.area("subtitle", "Subtitle", { rows: 2, wide: true }), F.text("emptyText", "Text when there are no photos")]);
      c = card("Photos & videos", "Give photos an Album / category to get filter tabs on the page.");
      listEditor(c, p.items, specs.gallery);
      c = card("Extra sections"); listEditor(c, p.custom, specs.custom);
    } },
    { id: "kkc", label: "KKC page", group: "Other pages", build: function (d) {
      var p = d.pages.kkc, c = card("Page text");
      fields(c, p, [F.text("title", "Title"), F.area("subtitle", "Subtitle", { rows: 2, wide: true }), F.text("emptyText", "Text when there are no photos")]);
      c = card("Order button");
      fields(c, p, [F.tog("orderVisible", "Show the order button"), F.text("orderLabel", "Button label"), F.url("orderUrl", "Order link (Messenger, form …)", { wide: true })]);
      c = card("Photos & videos"); listEditor(c, p.items, specs.gallery);
      c = card("Extra sections"); listEditor(c, p.custom, specs.custom);
    } },
    { id: "footer", label: "Footer", group: "Site", build: function (d) {
      var f = d.footer, c = card("Footer", "Hidden by default so the site looks exactly as before. Turn it on to show a footer on every page.");
      fields(c, f, [F.tog("enabled", "Show footer"), F.text("brandText", "Brand text"), F.text("copyright", "Copyright text", { help: "{year} becomes the current year automatically.", wide: true }),
        F.text("email", "Contact email"), F.text("phone", "Phone"), F.text("location", "Location"), F.tog("showSocials", "List my social links in the footer")]);
      c = card("Extra footer links"); listEditor(c, f.links, specs.footerLinks);
    } },
    { id: "seo", label: "SEO & metadata", group: "Site", build: function (d) {
      Object.keys(PAGE_NAMES).forEach(function (k) {
        var c = card(PAGE_NAMES[k] + " page", "Browser tab title, search-engine description and social-share preview.");
        fields(c, d.pages[k].meta, [F.text("title", "Browser tab title", { wide: true }), F.area("description", "Meta description", { rows: 2, wide: true }),
          F.text("ogTitle", "Share title (Open Graph)"), F.area("ogDescription", "Share description", { rows: 2 }), F.img("ogImage", "Share image")]);
      });
      var c = card("Author"); fields(c, d.site, [F.text("author", "Author (meta tag)")]);
    } },
    { id: "labels", label: "Small labels", group: "Site", build: function (d) {
      var c = card("Button & message text", "Little pieces of text used across the site.");
      var nice = { all: "“All” filter tab", emptyFeatured: "Empty featured list", emptyGames: "Empty games list", emptyMovies: "Empty movies list", openOriginal: "Featured player: direct link button",
        openLink: "“Open link” link", openProfile: "“Open profile” button", openOn: "“Open on …” prefix", copyLink: "“Copy link” button", copiedPrefix: "Toast: “Copied …”", copyFailed: "Toast: copy failed",
        noSocialMatch: "No search match message", currentRank: "Rank label", role: "Role label", unranked: "Default rank", flex: "Default role", year: "Year label", status: "Status label",
        movies: "“Movies” tab", series: "“Series” tab", orderNotSet: "Toast: ordering not set up", loadingCircuits: "Tracks loading text", close: "Tracks dialog close button",
        featuredCreator: "Featured badge: creator", featuredVideo: "Featured badge: video", featuredSocial: "Featured badge: social link", newTab: "Featured card: “opens in a new tab” (screen readers)" };
      fields(c, d.ui, Object.keys(nice).map(function (k) { return F.text(k, nice[k]); }));
    } }
  ];

  // Keep tabs of the same sidebar group together (stable sort), in this group order.
  var GROUP_ORDER = ["Site", "Home page", "Other pages"];
  TABS = TABS.map(function (t, i) { return { t: t, i: i }; })
    .sort(function (a, b) { return GROUP_ORDER.indexOf(a.t.group) - GROUP_ORDER.indexOf(b.t.group) || a.i - b.i; })
    .map(function (x) { return x.t; });

  /* ------------------------------------------------------------- render */
  function renderNav() {
    var nav = $("tabs"), last = "";
    nav.replaceChildren();
    TABS.forEach(function (t) {
      if (t.group !== last) { nav.append(h("div", { class: "tab-group", text: t.group })); last = t.group; }
      nav.append(h("button", { type: "button", class: "tab" + (t.id === state.tab ? " active" : ""), text: t.label, "aria-current": t.id === state.tab ? "page" : false,
        onclick: function () { state.tab = t.id; location.hash = t.id; render(); window.scrollTo(0, 0); } }));
    });
  }
  function render() {
    var tab = TABS.filter(function (t) { return t.id === state.tab; })[0] || TABS[0];
    $("panel").replaceChildren();
    $("panel-title").textContent = tab.label;
    renderNav();
    (panelHooks[tab.id] || []).forEach(function (fn) { fn(state.data); });
    tab.build(state.data);
    // the live preview jumps to the page you're editing
    var map = { socials: "socials", photos: "photos", kkc: "kkc" }, target = map[tab.id] || "home";
    if (target !== state.previewPage) { state.previewPage = target; $("preview-page").value = target; if (state.preview) refreshPreview(); }
  }

  /* -------------------------------------------- persistence (swap me) ---- */
  function api(a, body, type) {
    var opt = body === undefined ? {} : { method: "POST", headers: { "x-admin": "1", "Content-Type": type ? "application/octet-stream" : "application/json" }, body: type ? body : JSON.stringify(body) };
    return fetch("/api/admin?a=" + a + (type ? "&type=" + encodeURIComponent(type) : ""), opt).then(function (r) {
      if (r.status === 401) { location.href = "/admin/login"; throw new Error("Logged out"); }
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || "Request failed"); return j; });
    });
  }
  function load() {
    return api("draft").then(function (raw) { return SC.resolve(raw); })
      .catch(function (e) { state.online = false; toast("Couldn't load saved content (" + e.message + "). Showing defaults.", "error"); return SC.resolve({}); });
  }
  function save(kind) {
    if (state.busy) return;
    state.busy = true; paintStatus();
    SC.normalize(state.data);
    api(kind, state.data).then(function () {
      state.saved = SC.clone(state.data); state.dirty = false; state.online = true;
      toast(kind === "publish" ? "Changes saved and published ✓" : "Draft saved (not live yet) ✓");
    }).catch(function (e) { toast("Not saved: " + e.message, "error"); })
      .then(function () { state.busy = false; paintStatus(); });
  }

  /* ------------------------------------------------------------ actions */
  function setData(d) { state.data = d; render(); if (state.preview) refreshPreview(); paintStatus(); }

  $("publish").onclick = function () { save("publish"); };
  $("save-draft").onclick = function () { save("save"); };
  $("discard").onclick = function () {
    if (!state.dirty) { toast("Nothing to discard"); return; }
    confirmDialog("Discard changes?", "Everything you changed since the last save will be lost.", "Discard", true).then(function (ok) {
      if (!ok) return;
      state.dirty = false; setData(SC.clone(state.saved)); toast("Changes discarded");
    });
  };
  $("reset").onclick = function () {
    confirmDialog("Reset everything to the original defaults?",
      "All text, images, links and settings in the editor are replaced by the original site content. Nothing goes live until you press “Save changes”; you can still use “Discard changes” to undo.", "Reset to defaults", true).then(function (ok) {
      if (!ok) return;
      state.dirty = true; setData(SC.resolve({})); touch(); toast("Reset to defaults. Press Save changes to apply.");
    });
  };
  $("preview-toggle").onclick = function () { setPreview(!state.preview); };
  $("preview-refresh").onclick = refreshPreview;
  $("preview-page").onchange = function (e) { state.previewPage = e.target.value; refreshPreview(); };
  $("logout").onclick = function () { api("logout", {}).then(function () { state.dirty = false; location.href = "/admin/login"; }); };
  window.addEventListener("beforeunload", function (e) { if (state.dirty) { e.preventDefault(); e.returnValue = ""; } });
  window.addEventListener("keydown", function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); save("publish"); } });
  window.addEventListener("hashchange", function () { var t = location.hash.slice(1); if (t !== state.tab && TABS.some(function (x) { return x.id === t; })) { state.tab = t; render(); } });
  $("menu-toggle").onclick = function () { document.body.classList.toggle("menu-open"); };
  $("tabs").addEventListener("click", function () { document.body.classList.remove("menu-open"); });

  /* Small API for add-on admin scripts (e.g. admin-featured.js). */
  window.AdminCMS = {
    SC: SC, state: state, h: h, btn: btn, card: card, imageControl: imageControl, move: move,
    touch: touch, render: function () { var y = window.scrollY; render(); window.scrollTo(0, y); },
    toast: toast, confirmDialog: confirmDialog,
    before: function (tabId, fn) { (panelHooks[tabId] = panelHooks[tabId] || []).push(fn); }
  };

  /* ---------------------------------------------------------------- boot */
  var wanted = location.hash.slice(1);
  if (TABS.some(function (t) { return t.id === wanted; })) state.tab = wanted;
  load().then(function (d) {
    state.saved = SC.clone(d); state.data = d;
    document.body.classList.remove("loading");
    render(); paintStatus();
  });
})();
