// Served only to logged-in admins. No backticks or dollar-braces inside.
module.exports = String.raw`<!DOCTYPE html>
<html lang="en" data-theme="dark"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Admin dashboard</title>
<link rel="stylesheet" href="/style.css">
<style>
.bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:16px 0}
fieldset{border:1px solid var(--border-color);border-radius:12px;margin:0 0 16px;padding:16px;display:grid;gap:8px;min-width:0}
fieldset .text-input{width:100%}
.row{display:grid;gap:8px;padding-bottom:12px;border-bottom:1px solid var(--border-color)}
iframe{width:100%;height:70vh;border:1px solid var(--border-strong);border-radius:12px}
img.thumb{max-width:120px}
.gallery{display:grid;gap:16px;grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr))}
.shot{width:100%;aspect-ratio:1;object-fit:cover;border-radius:8px}
.gallery .row{grid-template-columns:minmax(0,1fr);align-content:start;min-width:0;padding:12px;border:1px solid var(--border-color);border-radius:12px}
.gallery small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--text-muted)}
.gallery label{display:block;min-width:0}
.gallery .text-input{display:block;min-width:0;max-width:100%;margin-top:4px}
.gallery textarea{resize:vertical}
.gallery input[type=file]{display:block;width:100%;margin-top:4px}
.gallery .bar{margin:4px 0 0}
</style></head><body><main class="container">
<div class="bar"><h1 class="section-title">Dashboard</h1>
<select id="page" class="text-input" aria-label="Page"><option value="index">Home</option><option value="socials">Socials</option><option value="photos">Photos</option><option value="KKC">KKC</option></select>
<button class="btn-icon" id="preview">Preview</button><button class="btn-icon" id="save">Save draft</button>
<button class="btn-primary" id="publish">Publish</button><button class="btn-icon" id="logout">Log out</button>
<a href="/">View website</a><span id="status" role="status"></span></div>
<div class="bar"><button class="btn-icon" id="mkkc">KKC Photo Manager</button><button class="btn-icon" id="mphotos">Photos Tab Manager</button></div>
<div id="editor"></div>
<iframe id="frame" title="Page preview"></iframe>
</main>
<script>
var data, dirty = false;
function h(tag, props) {
  var n = Object.assign(document.createElement(tag), props);
  n.append.apply(n, [].slice.call(arguments, 2));
  return n;
}
function changed() { dirty = true; status.textContent = "Unsaved changes"; }
async function api(a, body, type) {
  var opt = body === undefined ? {} : { method: "POST", headers: { "x-admin": "1", "Content-Type": type ? "application/octet-stream" : "application/json" }, body: type ? body : JSON.stringify(body) };
  var r = await fetch("/api/admin?a=" + a + (type ? "&type=" + encodeURIComponent(type) : ""), opt);
  if (r.status === 401) { location.href = "/admin/login"; throw Error("Logged out"); }
  var j = await r.json();
  if (!r.ok) throw Error(j.error);
  return j;
}
function field(label, obj, key, fallback) {
  var i = h("textarea", { className: "text-input", rows: 2, value: obj[key] !== undefined ? obj[key] : (fallback || "") });
  i.oninput = function () { obj[key] = i.value; changed(); };
  return h("label", {}, label, i);
}
function button(text, fn) { return h("button", { type: "button", className: "btn-icon", textContent: text, onclick: fn }); }
function image(label, obj, key, current) {
  var url = obj[key] !== undefined ? obj[key] : current;
  var file = h("input", { type: "file", accept: "image/jpeg,image/png,image/webp,image/gif" });
  file.onchange = async function () {
    var f = file.files[0];
    if (!f) return;
    status.textContent = "Uploading…";
    try {
      if (f.size > 3500000 && f.type !== "image/gif") f = await shrink(f);
      obj[key] = (await api("upload", f, f.type)).url; changed(); draw(); }
    catch (e) { status.textContent = e.message; }
  };
  return h("div", { className: "row" }, label, url ? h("img", { className: "thumb", src: url, alt: "" }) : "No image", file,
    button("Delete image", function () { obj[key] = ""; changed(); draw(); }));
}
async function shrink(f) {
  var bmp = await createImageBitmap(f), k = Math.min(1, 2000 / Math.max(bmp.width, bmp.height));
  var c = h("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise(function (done) { c.toBlob(done, "image/jpeg", 0.85); });
}
function group(title) { var g = h("fieldset", {}, h("legend", { textContent: title })); editor.append(g); return g; }
function listEditor(title, items, keys, blank) {
  var g = group(title);
  items.forEach(function (item, i) {
    var row = h("div", { className: "row" });
    keys.forEach(function (k) { row.append(k === "image" ? image("Image", item, k, "") : field(k, item, k)); });
    row.append(h("div", {},
      button("Move up", function () { if (i) { items.splice(i - 1, 0, items.splice(i, 1)[0]); changed(); draw(); } }),
      button("Delete", function () { items.splice(i, 1); changed(); draw(); })));
    g.append(row);
  });
  g.append(button("Add", function () { items.push(Object.assign({}, blank)); changed(); draw(); }));
}
async function addFiles(files, done) {
  var failed = [];
  save.disabled = publish.disabled = true;
  for (var i = 0; i < files.length; i++) {
    var f = files[i];
    status.textContent = "Uploading " + (i + 1) + " of " + files.length + ": " + f.name;
    try {
      var body = f.size > 3500000 && f.type !== "image/gif" ? await shrink(f) : f;
      done((await api("upload", body, body.type)).url, f.name);
    } catch (e) { failed.push(f.name + " (" + e.message + ")"); }
  }
  save.disabled = publish.disabled = false;
  changed(); draw();
  status.textContent = failed.length ? "Failed: " + failed.join(", ") : "Uploaded. Click Publish to make it public.";
}
function picker(label, multiple, done) {
  var input = h("input", { type: "file", multiple: multiple, accept: "image/jpeg,image/png,image/webp,image/gif" });
  input.onchange = function () { if (input.files.length) addFiles([].slice.call(input.files), done); };
  return h("label", {}, label + " ", input);
}
function manager(key, title) {
  var items = data[key], g = group(title), grid = h("div", { className: "gallery" });
  g.append(picker("Add photos", true, function (url, name) {
    items.push({ image: url, name: name, caption: name.replace(/\.\w+$/, ""), desc: "", category: "", date: new Date().toISOString() });
  }), grid);
  if (!items.length) grid.append("No photos yet. Add some above.");
  function move(i, to) { if (to < 0 || to >= items.length) return; items.splice(to, 0, items.splice(i, 1)[0]); changed(); draw(); }
  items.forEach(function (item, i) {
    var where = h("select", { className: "text-input" }, h("option", { value: "food", textContent: "KKC" }), h("option", { value: "photos", textContent: "Photos tab" }));
    where.value = key;
    where.onchange = function () { data[where.value].push(items.splice(i, 1)[0]); changed(); draw(); };
    var video = /\.(mp4|webm)$/i.test(item.image);
    grid.append(h("div", { className: "row" },
      h(video ? "video" : "img", { className: "shot", src: item.image, alt: item.caption || "" }),
      h("small", { textContent: (item.name || decodeURIComponent(item.image.split("/").pop())) + (item.date ? " · added " + item.date.slice(0, 10) : "") }),
      field("Caption", item, "caption"), field("Description", item, "desc"), field("Album or category", item, "category"),
      h("label", {}, "Section ", where),
      picker("Replace", false, function (url, name) { item.image = url; item.name = name; }),
      h("div", { className: "bar" }, button("Move earlier", function () { move(i, i - 1); }), button("Move later", function () { move(i, i + 1); }),
        button("Delete", function () {
          if (confirm("Delete this photo? It is permanently removed when you publish.")) { items.splice(i, 1); changed(); draw(); }
        }))));
  });
}
// Start each gallery from what the site's own files list, so nothing existing is lost.
function seed(key, url, variable, folder) {
  if (data[key]) return Promise.resolve();
  return new Promise(function (done, fail) {
    var f = h("iframe", { hidden: true, src: url + "?raw=1" });
    f.onload = function () {
      try {
        data[key] = f.contentWindow.eval(variable).map(function (m) { return { caption: m.caption, name: m.file, image: "/assets/" + folder + "/" + encodeURIComponent(m.file) }; });
        done();
      } catch (e) { fail(Error("Couldn't read the photos on " + url)); }
      f.remove();
    };
    document.body.append(f);
  });
}
function path(n) {
  if (n.id) return "#" + n.id;
  var i = 1, s = n;
  while ((s = s.previousElementSibling)) if (s.tagName === n.tagName) i++;
  var tag = n.tagName.toLowerCase();
  return tag === "main" ? tag : path(n.parentElement) + " > " + tag + ":nth-of-type(" + i + ")";
}
function draw() {
  var doc = frame.original, name = page.value;
  var p = data.pages[name] = data.pages[name] || {};
  p.text = p.text || {}; p.images = p.images || {}; p.hidden = p.hidden || []; p.blocks = p.blocks || [];
  editor.replaceChildren();
  if (name === "KKC") { manager("food", "KKC Photo Manager"); group("Order button").append(field("Order link", data, "orderUrl", doc.orderUrl)); }
  if (name === "photos") manager("photos", "Photos Tab Manager");
  var g = group("Page title and description");
  g.append(field("Title", p, "title", doc.title), field("Description", p, "desc", doc.desc));
  g = group("Existing text (clear a box to remove that text)");
  doc.texts.forEach(function (t) { g.append(field(t.label, p.text, t.sel, t.value)); });
  if (doc.images.length) { g = group("Images"); doc.images.forEach(function (m) { g.append(image(m.label, p.images, m.sel, m.value)); }); }
  g = group("Show or hide sections");
  doc.sections.forEach(function (label, i) {
    var c = h("input", { type: "checkbox", checked: p.hidden.indexOf(i) < 0 });
    c.onchange = function () { p.hidden = p.hidden.filter(function (x) { return x !== i; }); if (!c.checked) p.hidden.push(i); changed(); };
    g.append(h("label", {}, c, " " + label));
  });
  listEditor("Your added sections", p.blocks, ["heading", "body", "image"], { heading: "New section", body: "", image: "" });
  listEditor("Navigation links (all pages)", data.nav, ["label", "href"], { label: "New link", href: "/" });
  data.f1 = data.f1 || { overrides: [] };
  listEditor("Formula 1 overrides and announcements (field: note, raceName, circuitName, country, locality, trackImage, FirstPractice, SecondPractice, ThirdPractice, SprintQualifying, Sprint, Qualifying, Race. Session values like 2027-03-07T12:00+08:00. Blank round = whole season)", data.f1.overrides, ["season", "round", "field", "value"], { season: "2027", round: "", field: "note", value: "" });
  listEditor("Social media links", data.socials, ["platform", "username", "url"], { platform: "Website", username: "", url: "https://" });
}
// Read the page without overrides, to list what can be edited.
function load() {
  frame.onload = function () {
    var d = frame.contentDocument, w = frame.contentWindow;
    frame.onload = null;
    var all = function (s) { return [].slice.call(d.querySelectorAll(s)); };
    frame.original = {
      title: d.title,
      desc: (d.querySelector('meta[name="description"]') || {}).content,
      texts: all("main h1, main h2, main p").filter(function (n) { return !n.closest(".embeds-grid, .food-grid, .socials-grid, .featured-list"); })
        .map(function (n) { return { sel: path(n), value: n.textContent.trim(), label: n.tagName === "P" ? "Paragraph" : "Heading" }; }),
      images: all(".avatar-frame img").map(function (n) { return { sel: path(n), value: n.getAttribute("src") && n.getAttribute("src").replace(/^(?!http|\/)/, "/"), label: "Profile picture" }; }),
      sections: all("main > section").map(function (n, i) { var t = n.querySelector("h1, h2"); return t ? t.textContent : "Section " + (i + 1); })
    };
    data.nav = data.nav || all(".nav-list a").map(function (a) { return { label: a.textContent.trim(), href: a.getAttribute("href") }; });
    data.socials = data.socials || w.eval("SITE_CONFIG.socials").map(function (s) { return { platform: s.platform, username: s.username, url: s.url }; });
    if (page.value === "KKC") frame.original.orderUrl = w.eval("ORDER_URL");
    draw();
  };
  frame.src = "/" + page.value + ".html?raw=1";
}
async function store(action, done) {
  save.disabled = publish.disabled = true; status.textContent = "Saving…";
  try { await api(action, data); dirty = false; status.textContent = done; }
  catch (e) { status.textContent = e.message; }
  save.disabled = publish.disabled = false;
}
preview.onclick = function () {
  sessionStorage.setItem("cms_preview", JSON.stringify(data));
  frame.src = "/" + page.value + ".html?preview=1&t=" + Date.now();
  frame.scrollIntoView();
};
save.onclick = function () { store("save", "Draft saved"); };
publish.onclick = function () { store("publish", "Published"); };
logout.onclick = async function () { await api("logout", {}); dirty = false; location.href = "/admin/login"; };
page.onchange = load;
mkkc.onclick = function () { page.value = "KKC"; load(); };
mphotos.onclick = function () { page.value = "photos"; load(); };
onbeforeunload = function (e) { if (dirty) e.preventDefault(); };
api("draft").then(function (d) { data = d; data.pages = data.pages || {};
  return Promise.all([seed("food", "/KKC.html", "FOOD_MEDIA", "food"), seed("photos", "/photos.html", "MY_PHOTOS", "photos")]).then(load); }).catch(function (e) { status.textContent = e.message; });
</script></body></html>`;
