/* ==========================================================================
   content-defaults.js  —  THE single source of truth for all site content.

   • DEFAULTS      : every editable string, image, link, list and setting.
   • resolve(raw)  : migrate old data → deep-merge over DEFAULTS → normalise.
   • Works in the browser (window.SiteContent) and in Node (require()).

   Both the public pages (cms.js) and the admin dashboard (admin-app.js) call
   SiteContent.resolve(). When you move to a real database, only the
   "load/save" calls need to change; the data shape stays exactly this.
   ========================================================================== */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SiteContent = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DEFAULTS = {
    "version": 2,
    "site": {
      "brandName": "Byron Russel",
      "brandHandle": "@byrnrssl_116367_4",
      "brandHref": "index.html",
      "brandLogo": "",
      "brandLogoAlt": "",
      "favicon": "assets/icons/favicon.svg",
      "author": "Byron Russel",
      "themeColor": "#111113",
      "skipLinkText": "Skip to main content",
      "themeToggleEnabled": true
    },
    "theme": {
      "fontSans": "default",
      "googleFont": "",
      "dark": {
        "background": "#0f0f11",
        "surface": "#17171a",
        "text": "#f4f4f5",
        "accent": "#f4f4f5",
        "accentContrast": "#0f0f11",
        "focus": "#8aa4ff",
        "online": "#34d399"
      },
      "light": {
        "background": "#fafafa",
        "surface": "#ffffff",
        "text": "#131316",
        "accent": "#18181b",
        "accentContrast": "#fafafa",
        "focus": "#3b5bdb",
        "online": "#059669"
      }
    },
    "nav": [
      {
        "id": "nav-home",
        "label": "Home",
        "href": "index.html",
        "icon": "home",
        "visible": true
      },
      {
        "id": "nav-socials",
        "label": "Socials",
        "href": "socials.html",
        "icon": "link",
        "visible": true
      },
      {
        "id": "nav-photos",
        "label": "Photos",
        "href": "photos.html",
        "icon": "image",
        "visible": true
      },
      {
        "id": "nav-kkc",
        "label": "KKC",
        "href": "KKC.html",
        "icon": "utensils",
        "visible": true
      }
    ],
    "footer": {
      "enabled": false,
      "brandText": "Byron Russel",
      "copyright": "© {year} Byron Russel. All rights reserved.",
      "email": "",
      "phone": "",
      "location": "",
      "showSocials": true,
      "links": []
    },
    "ui": {
      "all": "All",
      "themeLight": "Light",
      "themeDark": "Dark",
      "emptyFeatured": "Nothing featured yet.",
      "emptyGames": "Nothing here yet.",
      "emptyMovies": "No entries here yet.",
      "openOriginal": "Direct URL",
      "openLink": "Open link",
      "openProfile": "Open profile",
      "openOn": "Open on",
      "copyLink": "Copy link",
      "copiedPrefix": "Copied",
      "copyFailed": "Couldn't copy the link",
      "noSocialMatch": "No social platforms match",
      "currentRank": "Current rank",
      "role": "Role",
      "unranked": "Unranked",
      "flex": "Flex",
      "year": "Year",
      "status": "Status",
      "movies": "Movies",
      "series": "Series",
      "orderNotSet": "Online ordering isn't set up yet",
      "loadingCircuits": "Loading circuits…",
      "close": "Close",
      "featuredCreator": "Creator",
      "featuredVideo": "Video",
      "featuredSocial": "Social Link",
      "newTab": "opens in a new tab"
    },
    "pages": {
      "home": {
        "meta": {
          "title": "Home • Byron Russel (@byrnrssl_116367_4)",
          "description": "Byron Russel's profile, featured videos and music, and the games he plays.",
          "ogTitle": "Byron Russel (@byrnrssl_116367_4)",
          "ogDescription": "Profile details, social channels, and featured contents by Byron Russel (@byrnrssl_116367_4).",
          "ogImage": ""
        },
        "order": [
          "home",
          "embeds",
          "likes",
          "movies",
          "tracks"
        ],
        "hero": {
          "visible": true,
          "avatar": "",
          "avatarAlt": "Byron Russel profile avatar",
          "statusVisible": true,
          "status": "Chronically online",
          "title": "Byron Russel",
          "username": "byrnrssl_116367_4",
          "bio": "di ko alam ilalagay dito.",
          "focusLabel": "Current focus",
          "interests": [
            "PC Gaming",
            "Retro Gaming"
          ]
        },
        "embeds": {
          "visible": true,
          "title": "Featured contents",
          "subtitle": "Videos, playlists and podcasts worth a watch or a listen. Open one to preview it.",
          "layout": "list",
          "cards": [],
          "items": [
            {
              "visible": true,
              "platform": "Facebook",
              "title": "Featured Makwento Reel",
              "type": "iframe",
              "aspect": "video",
              "embedUrl": "https://www.facebook.com/plugins/video.php?height=1080&href=https%3A%2F%2Fwww.facebook.com%2Freel%2F1361680915891301%2F&show_text=false&width=1080&t=0",
              "fallbackUrl": "https://www.facebook.com/reel/1361680915891301",
              "note": "",
              "description": "",
              "meta": "",
              "secondaryUrl": "",
              "secondaryLabel": ""
            },
            {
              "visible": true,
              "platform": "YouTube",
              "title": "Featured Chambalero Content",
              "type": "iframe",
              "aspect": "video",
              "embedUrl": "https://www.youtube.com/embed/P0LRpN38_fg?si=RSFrvSeqvxmjkzR-",
              "fallbackUrl": "https://youtu.be/P0LRpN38_fg?si=4e7pDs8E-VJopApI",
              "note": "",
              "description": "",
              "meta": "",
              "secondaryUrl": "",
              "secondaryLabel": ""
            },
            {
              "visible": true,
              "platform": "Youtube Music",
              "title": "Featured YT Music Playlist",
              "type": "iframe",
              "aspect": "standard",
              "embedUrl": "https://www.youtube.com/embed/videoseries?list=PLf36Kj2eVO1c",
              "fallbackUrl": "https://music.youtube.com/playlist?list=PLf36Kj2eVO1c",
              "note": "",
              "description": "",
              "meta": "",
              "secondaryUrl": "",
              "secondaryLabel": ""
            },
            {
              "visible": true,
              "platform": "Spotify",
              "title": "Top Podcast // 2026 Spotify Wrapped",
              "type": "iframe",
              "aspect": "standard",
              "embedUrl": "https://open.spotify.com/embed/show/0ZJRL9GoGYZIwRVa7Fd2KA?utm_source=generator&si=5960eec797d541ad",
              "fallbackUrl": "https://open.spotify.com/show/0ZJRL9GoGYZIwRVa7Fd2KA",
              "note": "",
              "description": "",
              "meta": "",
              "secondaryUrl": "",
              "secondaryLabel": ""
            }
          ]
        },
        "games": {
          "visible": true,
          "title": "Games",
          "subtitle": "Games I've played and other things I'm into.",
          "items": [
            {
              "visible": true,
              "platform": "PC",
              "title": "Valorant",
              "competitive": true,
              "rank": "Unranked",
              "role": "Flex",
              "logo": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fc/Valorant_logo_-_pink_color_version.svg/1280px-Valorant_logo_-_pink_color_version.svg.png?utm_source=commons.wikimedia.org&utm_campaign=index&utm_content=thumbnail",
              "url": ""
            },
            {
              "visible": true,
              "platform": "Retro",
              "title": "Pokemon FireRed",
              "competitive": false,
              "rank": "",
              "role": "",
              "logo": "https://images-wixmp-ed30a86b8c4ca887773594c2.wixmp.com/f/4c020e26-b4ca-49cd-8174-5c2cb89c8780/dcxohjw-c4d8da4b-b183-4b73-b120-99aded2070b7.png?token=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1cm46YXBwOjdlMGQxODg5ODIyNjQzNzNhNWYwZDQxNWVhMGQyNmUwIiwiaXNzIjoidXJuOmFwcDo3ZTBkMTg4OTgyMjY0MzczYTVmMGQ0MTVlYTBkMjZlMCIsIm9iaiI6W1t7InBhdGgiOiIvZi80YzAyMGUyNi1iNGNhLTQ5Y2QtODE3NC01YzJjYjg5Yzg3ODAvZGN4b2hqdy1jNGQ4ZGE0Yi1iMTgzLTRiNzMtYjEyMC05OWFkZWQyMDcwYjcucG5nIn1dXSwiYXVkIjpbInVybjpzZXJ2aWNlOmZpbGUuZG93bmxvYWQiXX0.Be34hUdWF52BWtYU_kJ6UNGTB98-fBYnRHyVNpgLiso",
              "url": ""
            }
          ]
        },
        "movies": {
          "visible": true,
          "title": "Movies & series watched",
          "subtitle": "Movies and shows I've watched and my current watch status.",
          "items": [
            {
              "visible": true,
              "type": "Series",
              "genre": "Action",
              "title": "Arcane: League of Legends",
              "year": "2021",
              "status": "Watched",
              "url": "",
              "poster": ""
            }
          ]
        },
        "tracks": {
          "visible": true,
          "title": "My Favorite Tracks",
          "subtitle": "Famous circuits from around the world. Open one for the details."
        },
        "custom": []
      },
      "socials": {
        "meta": {
          "title": "Social Media • Byron Russel (@byrnrssl_116367_4)",
          "description": "Byron Russel's profile, social links and featured videos and music.",
          "ogTitle": "Byron Russel | Personal Digital Hub",
          "ogDescription": "Centralized digital hub for profile details, social channels, and embedded feeds by Byron Russel (@byrnrssl_116367_4).",
          "ogImage": ""
        },
        "title": "Social Media",
        "subtitle": "Find me across these platforms.",
        "searchLabel": "Filter social platforms",
        "searchPlaceholder": "Search platforms",
        "searchVisible": true,
        "items": [
          {
            "visible": true,
            "platform": "Facebook",
            "username": "Makwento",
            "url": "https://www.facebook.com/MakwentoPH",
            "description": "",
            "icon": ""
          },
          {
            "visible": true,
            "platform": "Instagram",
            "username": "@byrnrssl_116367_4",
            "url": "https://www.instagram.com/byrnrssl_116367_4",
            "description": "",
            "icon": ""
          },
          {
            "visible": true,
            "platform": "Twitch",
            "username": "@byrnrssl_116367_4",
            "url": "https://www.twitch.tv/byrnrssl_116367_4",
            "description": "",
            "icon": ""
          },
          {
            "visible": true,
            "platform": "Spotify",
            "username": "@byrnrssl__",
            "url": "https://open.spotify.com/user/byrnrssl__",
            "description": "",
            "icon": ""
          },
          {
            "visible": true,
            "platform": "TikTok",
            "username": "@byrnrssl_116367_4",
            "url": "https://www.tiktok.com/@byrnrssl_116367_4",
            "description": "",
            "icon": ""
          }
        ],
        "custom": []
      },
      "photos": {
        "meta": {
          "title": "Photos • Byron Russel (@byrnrssl_116367_4)",
          "description": "Photos taken by Byron Russel.",
          "ogTitle": "",
          "ogDescription": "",
          "ogImage": ""
        },
        "title": "Photos",
        "subtitle": "Pictures I took.",
        "emptyText": "Photos are coming soon.",
        "items": [],
        "custom": []
      },
      "kkc": {
        "meta": {
          "title": "Krazy Krunchy Chicken • Byron Russel (@byrnrssl_116367_4)",
          "description": "Photos, videos and food orders from my sister's business.",
          "ogTitle": "",
          "ogDescription": "",
          "ogImage": ""
        },
        "title": "Krazy Krunchy Chicken",
        "subtitle": "Craving something crispy, juicy, and flavorful? KKC is ready to satisfy your chicken wing cravings!",
        "orderVisible": true,
        "orderLabel": "Order Now",
        "orderUrl": "https://m.me/KrazyKrunchyChicken",
        "emptyText": "Photos and videos are coming soon.",
        "items": [],
        "custom": []
      }
    }
  };

  /* Font presets selectable in the admin (Theme tab). */
  var FONT_PRESETS = {
    default: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    system: 'system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    serif: 'Georgia, "Times New Roman", Times, serif',
    rounded: 'ui-rounded, "SF Pro Rounded", "Hiragino Maru Gothic ProN", Quicksand, "Segoe UI", sans-serif',
    mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace'
  };

  /* Icon keys offered in the admin. The SVG artwork lives in cms.js / script.js. */
  var NAV_ICON_KEYS = ["home", "link", "image", "utensils", "user", "film", "gamepad", "flag", "mail", "star"];
  var PLATFORM_ICON_KEYS = ["github", "x", "youtube", "twitch", "discord", "linkedin", "instagram", "facebook", "tiktok", "reddit", "spotify", "link"];

  /* The built-in home sections, in their default order. Key = element id. */
  var HOME_SECTIONS = { home: "hero", embeds: "embeds", likes: "games", movies: "movies", tracks: "tracks" };

  function uid() { return "id" + Math.random().toString(36).slice(2, 9); }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }

  /* Objects merge recursively; arrays and primitives from `over` replace the default. */
  function merge(base, over) {
    if (!isObj(base) || !isObj(over)) return over === undefined ? base : over;
    var out = {};
    Object.keys(base).forEach(function (k) { out[k] = k in over ? merge(base[k], over[k]) : clone(base[k]); });
    Object.keys(over).forEach(function (k) { if (!(k in base)) out[k] = over[k]; });
    return out;
  }

  /* ---- Migration: the previous CMS (selector based) → this schema -------- */
  function iconForHref(href) {
    var h = String(href || "").toLowerCase();
    if (/^(\/)?(index(\.html)?)?$/.test(h)) return "home";
    if (h.indexOf("photos") === 0) return "image";
    if (h.indexOf("kkc") === 0) return "utensils";
    return "link";
  }
  function galleryItem(m) {
    return { visible: true, image: m.image || "", alt: "", caption: m.caption || "", desc: m.desc || "", category: m.category || "", name: m.name || "", date: m.date || "" };
  }
  function migrate(raw) {
    if (!isObj(raw) || !Object.keys(raw).length) return {};
    if (raw.version === 2) return raw;
    var out = { version: 2, pages: { home: {}, socials: {}, photos: {}, kkc: {} } };
    var P = raw.pages || {}, names = { index: "home", socials: "socials", photos: "photos", KKC: "kkc" };
    var textMap = {
      "#hero-heading": ["home", "hero", "title"], "#hero-bio": ["home", "hero", "bio"],
      "#embeds-heading": ["home", "embeds", "title"], "#likes-heading": ["home", "games", "title"],
      "#movies-heading": ["home", "movies", "title"], "#socials-heading": ["socials", "title"],
      "#photos-heading": ["photos", "title"], "#food-heading": ["kkc", "title"]
    };
    Object.keys(names).forEach(function (old) {
      var p = P[old] || {}, page = out.pages[names[old]];
      if (p.title || p.desc) page.meta = {};
      if (p.title) page.meta.title = p.title;
      if (p.desc) page.meta.description = p.desc;
      page.custom = (p.blocks || []).map(function (b) {
        return { id: uid(), visible: true, heading: b.heading || "", body: b.body || "", image: b.image || "", imageAlt: b.heading || "", buttonLabel: "", buttonUrl: "" };
      });
      Object.keys(p.text || {}).forEach(function (sel) {
        var t = textMap[sel]; if (!t || t[0] !== names[old]) return;
        var o = page; for (var i = 1; i < t.length - 1; i++) o = o[t[i]] = o[t[i]] || {};
        o[t[t.length - 1]] = p.text[sel];
      });
    });
    var hidden = (P.index && P.index.hidden) || [], order = ["hero", "embeds", "games", "movies", "tracks"];
    hidden.forEach(function (i) { if (order[i]) (out.pages.home[order[i]] = out.pages.home[order[i]] || {}).visible = false; });
    if (raw.nav) out.nav = raw.nav.map(function (n) { return { id: uid(), label: n.label || "", href: n.href || "", icon: iconForHref(n.href), visible: true }; });
    if (raw.socials) out.pages.socials.items = raw.socials.map(function (s) { return { visible: true, platform: s.platform || "", username: s.username || "", url: s.url || "", description: "", icon: "" }; });
    if (raw.food) out.pages.kkc.items = raw.food.map(galleryItem);
    if (raw.photos) out.pages.photos.items = raw.photos.map(galleryItem);
    if (raw.orderUrl) out.pages.kkc.orderUrl = raw.orderUrl;
    return out;
  }

  /* ---- Normalise: keep ids and the home section order consistent --------- */
  function normalize(c) {
    (c.nav || []).forEach(function (n) { if (!n.id) n.id = uid(); });
    Object.keys(c.pages).forEach(function (k) { (c.pages[k].custom || []).forEach(function (b) { if (!b.id) b.id = uid(); }); });
    ((c.pages.home.embeds || {}).cards || []).forEach(function (x) { if (!x.id) x.id = uid(); });
    var home = c.pages.home, valid = Object.keys(HOME_SECTIONS).concat((home.custom || []).map(function (b) { return b.id; }));
    var seen = {}, order = (home.order || []).filter(function (id) { if (seen[id] || valid.indexOf(id) < 0) return false; return (seen[id] = true); });
    valid.forEach(function (id) { if (!seen[id]) order.push(id); });
    home.order = order;
    // One-time rename: the old default label "Open original" becomes "Direct URL" (edit it in Small labels any time).
    if (c.ui && c.ui.openOriginal === "Open original") c.ui.openOriginal = "Direct URL";
    c.version = 2;
    return c;
  }

  /* Raw stored JSON (any version, even {}) → complete, ready-to-render content. */
  function resolve(raw) { return normalize(merge(clone(DEFAULTS), migrate(raw))); }

  return { DEFAULTS: DEFAULTS, FONT_PRESETS: FONT_PRESETS, NAV_ICON_KEYS: NAV_ICON_KEYS, PLATFORM_ICON_KEYS: PLATFORM_ICON_KEYS, HOME_SECTIONS: HOME_SECTIONS, uid: uid, clone: clone, merge: merge, migrate: migrate, normalize: normalize, resolve: resolve };
});
