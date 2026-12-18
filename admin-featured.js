/* ==========================================================================
   admin-featured.js — "Featured Contents Manager" (Featured contents tab).
   Create / edit / delete / reorder favorite creators, favorite videos and
   social links, each with an optional photo (upload or pasted URL).

   Data:  content.pages.home.embeds.cards[]
          { id, visible, type: "creator"|"video"|"social", title, platform, url, description, imageUrl }
   Saved together with the rest of the site by "Save changes" (see admin-app.js).
   ========================================================================== */
(function () {
  "use strict";
  var A = window.AdminCMS, h = A.h, btn = A.btn, SC = A.SC;

  var TYPES = [{ v: "creator", l: "Favorite Creator" }, { v: "video", l: "Favorite Video" }, { v: "social", l: "Social Link" }];
  var TYPE_LABEL = { creator: "Creator", video: "Video", social: "Social Link" };
  var PLATFORMS = ["YouTube", "Twitch", "TikTok", "Instagram", "Facebook", "X", "Spotify", "Discord", "Reddit"];

  var blank = function () { return { type: "creator", title: "", platform: "", url: "", description: "", imageUrl: "" }; };
  // The form's working copy. It lives here (not in the site data) until "Add item" / "Save item" is pressed.
  var form = { editing: -1, draft: blank(), error: "" };
  var uid = 0;

  function field(label, control, help) {
    var id = "fm-" + (++uid);
    control.id = id;
    return h("div", { class: "field" }, h("label", { for: id, text: label }), control, help ? h("small", { class: "help", text: help }) : null);
  }
  function input(key, attrs) {
    var i = h("input", Object.assign({ type: "text", class: "input" }, attrs));
    i.value = form.draft[key] || "";
    i.oninput = function () { form.draft[key] = i.value; };
    return i;
  }
  function validate(d) {
    if (!d.title.trim()) return "Please enter a title or creator name.";
    if (!/^https?:\/\/\S+$/i.test(d.url.trim())) return "The external URL must start with http:// or https://";
    if (d.imageUrl && !/^(https?:\/\/\S+|\/[^/\s]\S*)$/i.test(d.imageUrl.trim())) return "The photo must be an uploaded image or an http(s) URL.";
    return "";
  }

  function resetForm() { form.editing = -1; form.draft = blank(); form.error = ""; }

  /* ---------- the add / edit form ---------- */
  function buildForm(cards) {
    var editing = form.editing >= 0, d = form.draft;
    var err = h("p", { class: "fm-error", role: "alert", text: form.error });

    var type = h("select", { class: "input" });
    TYPES.forEach(function (t) { type.append(h("option", { value: t.v, text: t.l })); });
    type.value = d.type; type.onchange = function () { d.type = type.value; };

    var list = h("datalist", { id: "fm-platforms" });
    PLATFORMS.forEach(function (p) { list.append(h("option", { value: p })); });
    var platform = input("platform", { placeholder: "YouTube, Twitch, TikTok…", list: "fm-platforms", maxlength: 80 });

    var note = h("textarea", { class: "input", rows: 3, maxlength: 600, placeholder: "Optional — a line about why you like it" });
    note.value = d.description || ""; note.oninput = function () { d.description = note.value; };

    // Photo: pasted URL + upload + live preview. Uses a no-op notifier so the site isn't marked "unsaved" until the item is saved.
    var photo = A.imageControl(d, "imageUrl", function () {});

    var submit = btn(editing ? "Save item" : "Add item", function () { commit(cards); }, "primary");
    var cancel = btn(editing ? "Cancel edit" : "Clear form", function () { resetForm(); A.render(); }, "ghost");

    var f = h("form", { class: "fm-form", novalidate: true, onsubmit: function (e) { e.preventDefault(); commit(cards); } },
      h("h4", { text: editing ? "Edit item" : "Add a new item" }),
      h("div", { class: "grid" },
        field("Item type", type),
        field("Title / Creator name *", input("title", { maxlength: 200, placeholder: "e.g. Chambalero" })),
        field("Platform / Label", platform, "Shown as a small badge on the card."),
        field("External URL *", input("url", { type: "url", placeholder: "https://…", inputmode: "url" }), "Opens in a new tab when a visitor clicks the card."),
        h("div", { class: "field wide" }, h("label", { text: "Short note / description (optional)" }), note),
        h("div", { class: "field wide" }, h("label", { text: "Photo / thumbnail (optional)" }), photo,
          h("small", { class: "help", text: "Upload a file or paste an image URL. Without a photo the site shows a clean icon placeholder." }))),
      list, err,
      h("div", { class: "row-btns" }, submit, cancel));
    return f;
  }

  function commit(cards) {
    var d = form.draft, msg = validate(d);
    if (msg) { form.error = msg; document.querySelector(".fm-error").textContent = msg; return; }
    var item = { type: d.type, title: d.title.trim(), platform: (d.platform || "").trim(), url: d.url.trim(), description: (d.description || "").trim(), imageUrl: (d.imageUrl || "").trim() };
    if (form.editing >= 0) cards[form.editing] = Object.assign({}, cards[form.editing], item);
    else cards.push(Object.assign({ id: SC.uid(), visible: true }, item));
    var verb = form.editing >= 0 ? "updated" : "added";
    resetForm(); SC.normalize(A.state.data); A.touch(); A.render();
    A.toast("Item " + verb + ". Press “Save changes” to publish it.");
  }

  /* ---------- the list of existing items ---------- */
  function thumb(c) {
    var box = h("div", { class: "fm-thumb" });
    if (c.imageUrl) {
      var img = h("img", { src: c.imageUrl, alt: "", referrerpolicy: "no-referrer", loading: "lazy" });
      img.onerror = function () { box.replaceChildren(h("span", { class: "bad", text: "!" })); box.title = "Photo can't be loaded"; };
      box.append(img);
    } else box.append(h("span", { class: "muted", text: "No photo" }));
    return box;
  }

  function buildList(cards) {
    var wrap = h("div", { class: "fm-list" }, h("h4", { text: "Your featured items (" + cards.length + ")" }));
    if (!cards.length) wrap.append(h("p", { class: "empty", text: "Nothing added yet. Use the form above to add your first item." }));

    function changed() { SC.normalize(A.state.data); A.touch(); A.render(); }
    function shift(i, d) {
      if (!A.move(cards, i, d)) return;
      if (form.editing === i) form.editing = i + d; else if (form.editing === i + d) form.editing = i;
      changed();
    }

    cards.forEach(function (c, i) {
      var vis = h("input", { type: "checkbox", role: "switch", "aria-label": "Show on site" });
      vis.checked = c.visible !== false;
      vis.onchange = function () { c.visible = vis.checked; row.classList.toggle("is-hidden", !vis.checked); A.touch(); };

      var meta = [TYPE_LABEL[c.type] || c.type, c.platform].filter(Boolean).join(" · ");
      var row = h("div", { class: "fm-row" + (c.visible === false ? " is-hidden" : "") + (form.editing === i ? " is-editing" : "") },
        thumb(c),
        h("div", { class: "fm-info" }, h("strong", { class: "fm-name", text: c.title }), h("span", { class: "fm-meta", text: meta }), h("span", { class: "fm-url", text: c.url })),
        h("div", { class: "fm-actions" },
          h("label", { class: "switch mini", title: "Show on site" }, vis, h("span", { class: "slider" })),
          btn("↑", function () { shift(i, -1); }, "icon", "Move up"),
          btn("↓", function () { shift(i, 1); }, "icon", "Move down"),
          btn("Edit", function () {
            form.editing = i; form.draft = SC.clone(c); form.error = ""; A.render();
            var f = document.querySelector(".fm-form"); if (f && f.scrollIntoView) f.scrollIntoView({ block: "center", behavior: "smooth" });
          }, "small"),
          (function () { var b = btn("Remove photo", function () {
            c.imageUrl = ""; if (form.editing === i) form.draft.imageUrl = ""; changed(); A.toast("Photo removed. Press “Save changes” to publish.");
          }, "small"); b.disabled = !c.imageUrl; return b; })(),
          btn("Delete", function () {
            A.confirmDialog("Delete this item?", "“" + c.title + "” will be removed from the site when you save.", "Delete", true).then(function (ok) {
              if (!ok) return;
              cards.splice(i, 1);
              if (form.editing === i) resetForm(); else if (form.editing > i) form.editing--;
              changed();
            });
          }, "small danger-text")));
      wrap.append(row);
    });
    return wrap;
  }

  A.before("featured", function (data) {
    var cards = data.pages.home.embeds.cards = data.pages.home.embeds.cards || [];
    if (form.editing >= cards.length) resetForm();
    var c = A.card("Featured Contents Manager", "Favorite creators, favorite videos and social links, shown as photo cards at the top of the Featured contents section.");
    c.append(buildForm(cards), buildList(cards));
  });
})();
