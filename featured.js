/* ==========================================================================
   featured.js — Featured cards (favorite creators, favorite videos, social links)
   Data:   content.pages.home.embeds.cards  → { id, visible, type, title, platform, url, description, imageUrl }
   Markup: #featured-cards (index.html)     Styles: .fc-* in style.css
   ========================================================================== */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var TYPE_LABEL = { creator: "featuredCreator", video: "featuredVideo", social: "featuredSocial" };
  /* Fallback artwork shown when a card has no photo (or the photo fails to load). */
  var TYPE_ICON = {
    creator: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    video: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9.5 5 2.5-5 2.5z"/>',
    social: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>'
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function fallback(card) {
    var box = el("div", "fc-fallback"), key = String(card.platform || "").toLowerCase().replace(/\s+/g, "");
    box.setAttribute("aria-hidden", "true");
    // A recognised platform (youtube, twitch, tiktok…) shows its logo; otherwise an icon for the item type.
    var platformIcon = typeof PLATFORM_ICONS === "object" && PLATFORM_ICONS[key.indexOf("youtube") === 0 ? "youtube" : key];
    if (platformIcon) box.innerHTML = platformIcon;
    else box.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (TYPE_ICON[card.type] || TYPE_ICON.social) + "</svg>";
    return box;
  }

  function buildCard(card) {
    var a = el("a", "fc-card");
    a.href = window.CMS.safeHref(card.url);
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.setAttribute("aria-label", card.title + " (" + window.CMS.ui("newTab") + ")");

    var media = el("div", "fc-media"), src = window.CMS.safeSrc(card.imageUrl);
    if (src) {
      var img = el("img", "fc-img");
      img.src = src; img.alt = ""; img.loading = "lazy"; img.referrerPolicy = "no-referrer";
      img.addEventListener("error", function () { img.replaceWith(fallback(card)); });   // broken URL → clean placeholder
      media.append(img);
    } else {
      media.append(fallback(card));
    }

    var body = el("div", "fc-body"), badges = el("div", "fc-badges");
    badges.append(el("span", "fc-badge fc-badge-type", window.CMS.ui(TYPE_LABEL[card.type] || "featuredSocial")));
    if (card.platform) badges.append(el("span", "fc-badge", card.platform));
    body.append(badges, el("h3", "fc-title", card.title));
    if (card.description) body.append(el("p", "fc-desc", card.description));

    a.append(media, body);
    return a;
  }

  window.CMS.ready.then(function (c) {
    var grid = document.getElementById("featured-cards");
    if (!grid) return;
    var cards = (c.pages.home.embeds.cards || []).filter(window.CMS.visible);
    grid.replaceChildren.apply(grid, cards.map(buildCard));
    grid.hidden = !cards.length;
  });
})();
