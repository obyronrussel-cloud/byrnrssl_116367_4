/* ==========================================================================
   script.js  —  Shared page logic (theme toggle, toasts, renderers).
   NO site content lives here any more: every string, link and image is read
   from the central content object through window.CMS (see cms.js and
   content-defaults.js).
   ========================================================================== */

/* Crisp Inline SVG Icons for Recognized Platforms */
const PLATFORM_ICONS = {
  github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.58.24 2.75.12 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>`,
  x: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
  youtube: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14c1.88.55 9.38.55 9.38.55s7.5 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z"/></svg>`,
  twitch: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.27 2 2 6.29v14.57h5.14V24l3.43-3.14h4.57L22 14V2H4.27Zm16 11.14-3.43 3.43h-5.14l-3.43 3.14v-3.14H4.86V3.71h15.41v9.43ZM16.86 7.43v5.14h-1.72V7.43h1.72Zm-4.57 0v5.14h-1.72V7.43h1.72Z"/></svg>`,
  discord: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.45.87-.61 1.25a18.27 18.27 0 0 0-5.48 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.89 1.52.07.07 0 0 0-.03.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.06 19.9 19.9 0 0 0 5.99 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.22-2a.08.08 0 0 0-.04-.11 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.13c.13-.09.25-.19.37-.29a.08.08 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.07 0a.08.08 0 0 1 .08.01c.12.1.25.2.37.29a.08.08 0 0 1-.01.13c-.6.35-1.22.65-1.87.9a.08.08 0 0 0-.04.11c.36.7.77 1.37 1.22 2a.08.08 0 0 0 .08.03 19.83 19.83 0 0 0 6-3.03.08.08 0 0 0 .03-.06c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.16-1.08-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.34-.95 2.42-2.16 2.42Z"/></svg>`,
  linkedin: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>`,
  instagram: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.43.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.43.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.43-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.43-.16 1.06-.36 2.23-.41 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.8.72 1.47 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56 1.28.06 1.69.07 4.95.07s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.85-10.41a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z"/></svg>`,
  facebook: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M24 12.07C24 5.41 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.04V9.41c0-3.02 1.8-4.7 4.54-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.5c-1.5 0-1.96.93-1.96 1.89v2.26h3.32l-.53 3.5h-2.8V24C19.62 23.1 24 18.1 24 12.07Z"/></svg>`,
  tiktok: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1Z"/></svg>`,
  reddit: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0Zm5.01 4.74c.69 0 1.25.56 1.25 1.25a1.25 1.25 0 0 1-2.49.05l-2.59-.55-.8 3.74c1.83.07 3.48.63 4.68 1.49.3-.32.73-.52 1.2-.52.97 0 1.75.79 1.75 1.75 0 .72-.43 1.33-1.05 1.6.04.22.06.45.06.68 0 3.04-3.54 5.51-7.9 5.51-4.36 0-7.9-2.47-7.9-5.51 0-.23.02-.46.06-.68a1.75 1.75 0 0 1-1.05-1.6c0-.96.78-1.75 1.75-1.75.47 0 .9.2 1.2.52 1.2-.86 2.85-1.42 4.68-1.49l.96-4.48a.36.36 0 0 1 .43-.28l3.18.67c.21-.41.63-.69 1.12-.69ZM9.08 13c-.69 0-1.25.56-1.25 1.25s.56 1.25 1.25 1.25 1.25-.56 1.25-1.25S9.77 13 9.08 13Zm5.84 0c-.69 0-1.25.56-1.25 1.25s.56 1.25 1.25 1.25 1.25-.56 1.25-1.25S15.61 13 14.92 13Zm-5.46 4.24a.37.37 0 0 0-.02.52c.79.82 1.98 1.21 3.56 1.21s2.77-.39 3.56-1.21a.37.37 0 0 0-.53-.51c-.64.66-1.63.98-3.03.98s-2.39-.32-3.03-.98a.37.37 0 0 0-.51-.01Z"/></svg>`,
  spotify: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0Zm5.52 17.34c-.24.36-.66.48-1.02.24-2.82-1.74-6.36-2.1-10.56-1.14-.42.12-.78-.18-.9-.54-.12-.42.18-.78.54-.9 4.56-1.02 8.52-.6 11.64 1.32.42.18.48.66.3 1.02Zm1.44-3.3c-.3.42-.84.6-1.26.3-3.24-1.98-8.16-2.58-11.94-1.38-.48.12-.99-.12-1.11-.6-.12-.48.12-.99.6-1.11 4.38-1.32 9.78-.66 13.5 1.62.36.18.54.78.21 1.17Zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.3c-.6.18-1.2-.18-1.38-.72-.18-.6.18-1.2.72-1.38 4.26-1.26 11.28-1.02 15.72 1.62.54.3.72 1.02.42 1.56-.3.42-.96.6-1.56.3Z"/></svg>`,
  link: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>`
};

/* Application State (UI only, not content) */
const state = {
  socialQuery: "",
  embedCategory: "All",
  embedLayout: null
};

/* Shortcuts into the central content object */
const content = () => window.CMS.content;
const ui = (key) => window.CMS.ui(key);
const shown = (list) => (list || []).filter(window.CMS.visible);

/* Utility: Escape text to prevent injection */
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = String(str ?? "");
  return div.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/* Utility: only allow http(s) URLs where an absolute external link is expected */
const safeUrl = (u) => (window.CMS.safeHref(u));

/* Utility: Show temporary toast feedback */
let toastTimer = null;
function showToast(message) {
  const toastEl = document.getElementById("toast");
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2400);
}

/* Utility: Copy text to clipboard */
async function copyToClipboard(text, label = "Copied to clipboard") {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    const tempInput = document.createElement("input");
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(tempInput);
    showToast(ok ? label : ui("copyFailed"));
  }
}

/* Theme Handling (visitor's light/dark choice; colours themselves come from the CMS) */
function readTheme() {
  try { return localStorage.getItem("byrnrssl_theme"); } catch { return null; }
}

function initTheme() {
  const savedTheme = readTheme();
  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  applyTheme(savedTheme || (prefersLight ? "light" : "dark"));

  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem("byrnrssl_theme", next); } catch {}
    });
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  const label = document.getElementById("theme-label");
  if (label) label.textContent = theme === "dark" ? ui("themeLight") : ui("themeDark");
}

/* Render 1: Hero (text/avatar/status are bound by data-cms attributes; lists are drawn here) */
function renderHome() {
  const hero = content().pages.home.hero;
  const interestsEl = document.getElementById("current-interests-list");
  if (interestsEl) {
    const tags = (hero.interests || []).filter(Boolean);
    interestsEl.innerHTML = tags.map((item) => `<li>${escapeHTML(item)}</li>`).join("");
    const block = interestsEl.closest(".hero-meta-grid");
    if (block) block.hidden = !tags.length;
  }
}

/* Render 2: Social Media Directory */
function renderSocials() {
  const grid = document.getElementById("socials-grid");
  if (!grid) return;

  const q = state.socialQuery.trim().toLowerCase();
  const filtered = shown(content().pages.socials.items).filter(
    (s) =>
      (s.platform || "").toLowerCase().includes(q) ||
      (s.username || "").toLowerCase().includes(q) ||
      (s.description || "").toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-state">${escapeHTML(ui("noSocialMatch"))} "${escapeHTML(state.socialQuery)}".</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((s) => {
      const url = safeUrl(s.url);
      const icon = PLATFORM_ICONS[s.icon || String(s.platform).toLowerCase()] || PLATFORM_ICONS.link;
      return `
      <article class="social-card">
        <div>
          <div class="social-card-top">
            <div class="social-identity">
              <div class="social-icon-box">
                ${icon}
              </div>
              <div>
                <h3 class="social-platform">${escapeHTML(s.platform)}</h3>
                <span class="social-handle">${escapeHTML(s.username)}</span>
              </div>
            </div>
          </div>
          ${s.description ? `<p class="social-desc">${escapeHTML(s.description)}</p>` : ""}
        </div>
        <div class="social-actions">
          <a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer" class="btn-link">${escapeHTML(ui("openProfile"))} &nearr;</a>
          <button type="button" class="btn-copy" data-copy-url="${escapeHTML(url)}" data-platform="${escapeHTML(s.platform)}">${escapeHTML(ui("copyLink"))}</button>
        </div>
      </article>
    `;
    })
    .join("");
}

/* Render 3: Featured contents (dropdown rows, the embed loads when a row is opened) */
const PHOTO_ICON = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="m21 16-5-5-9 9"/></svg>`;

function embedHasVideo(item) {
  return item.type !== "photo" && item.type !== "link" && /^https:\/\//i.test((item.embedUrl || "").trim());
}

function embedPhotoSrc(item) {
  return window.CMS.safeSrc((item.imageUrl || item.photo || "").trim());
}

function embedIsPhoto(item) {
  return item.type === "photo" || (!embedHasVideo(item) && item.type !== "link" && !!embedPhotoSrc(item));
}

function embedIconHTML(platform, item) {
  const p = String(platform || "").toLowerCase();
  if (p.includes("youtube")) return PLATFORM_ICONS.youtube;
  if (p in PLATFORM_ICONS) return PLATFORM_ICONS[p];
  return embedIsPhoto(item) ? PHOTO_ICON : PLATFORM_ICONS.link;
}

function embedFrameHTML(item) {
  const hasVideo = embedHasVideo(item);
  const photoSrc = embedPhotoSrc(item);
  if (hasVideo) {
    return `
      <div class="embed-frame-wrapper ${item.aspect === "video" ? "aspect-video" : ""}">
        <iframe
          src="${escapeHTML(item.embedUrl)}"
          title="${escapeHTML(item.title)}"
          referrerpolicy="strict-origin-when-cross-origin"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          allowfullscreen>
        </iframe>
      </div>`;
  }
  if (item.type !== "link" && photoSrc) {
    const caption = (item.caption || "").trim();
    const desc = (item.description || "").trim();
    const alt = (item.imageAlt || caption || item.title || "").trim();
    return `
      <figure class="featured-photo-figure">
        <button type="button" class="featured-photo-zoom" aria-label="${escapeHTML("Enlarge photo: " + (caption || item.title || ""))}" aria-haspopup="dialog">
          <img
            class="featured-photo-img"
            src="${escapeHTML(photoSrc)}"
            alt="${escapeHTML(alt)}"
            data-desc="${escapeHTML(desc)}"
            loading="lazy"
            referrerpolicy="no-referrer"
          />
        </button>
        ${caption ? `<figcaption class="featured-photo-caption">${escapeHTML(caption)}</figcaption>` : ""}
        ${desc ? `<p class="featured-photo-desc">${escapeHTML(desc)}</p>` : ""}
      </figure>`;
  }
  const hasFallbackUrl = /^https?:\/\//i.test((item.fallbackUrl || "").trim()) || (item.fallbackUrl || "").trim().startsWith("/");
  return `
    <div class="embed-fallback-card">
      <div>
        <span class="embed-fallback-meta">${escapeHTML(item.meta || item.platform)}</span>
        ${item.caption ? `<p class="featured-photo-caption">${escapeHTML(item.caption)}</p>` : ""}
        ${item.description ? `<p class="embed-fallback-desc">${escapeHTML(item.description)}</p>` : ""}
      </div>
      ${(hasFallbackUrl || item.secondaryUrl) ? `<div class="project-links">
        ${hasFallbackUrl ? `<a href="${escapeHTML(safeUrl(item.fallbackUrl))}" target="_blank" rel="noopener noreferrer" class="btn-link">${escapeHTML(ui("openOn"))} ${escapeHTML(item.platform)} &nearr;</a>` : ""}
        ${item.secondaryUrl ? `<a href="${escapeHTML(safeUrl(item.secondaryUrl))}" target="_blank" rel="noopener noreferrer" class="btn-link">${escapeHTML(item.secondaryLabel || item.secondaryUrl)} &nearr;</a>` : ""}
      </div>` : ""}
    </div>`;
}

function populateEmbedPanel(panel, item) {
  const hasDirectUrl = !!String(item.fallbackUrl || "").trim() && safeUrl(item.fallbackUrl) !== "#";
  const footerNote = item.note || item.platform || "";
  const showFooter = footerNote || hasDirectUrl;
  panel.innerHTML = `
    ${embedFrameHTML(item)}
    ${showFooter ? `<div class="embed-footer">
      <span>${escapeHTML(footerNote)}</span>
      ${hasDirectUrl ? `<a href="${escapeHTML(safeUrl(item.fallbackUrl))}" target="_blank" rel="noopener noreferrer">${escapeHTML(ui("openOriginal"))} &nearr;</a>` : ""}
    </div>` : ""}`;
  const photoImg = panel.querySelector(".featured-photo-img");
  if (photoImg) {
    photoImg.addEventListener("error", () => {
      const fig = photoImg.closest(".featured-photo-figure");
      if (fig) {
        const box = document.createElement("div");
        box.className = "embed-fallback-card";
        const msg = document.createElement("p");
        msg.className = "embed-fallback-desc";
        msg.textContent = "This photo couldn't be loaded.";
        box.append(msg);
        fig.replaceWith(box);
      }
    });
  }
}

function renderEmbeds() {
  const tabsEl = document.getElementById("embed-filter-tabs");
  const layoutEl = document.getElementById("embed-layout-toggle");
  const gridEl = document.getElementById("embeds-grid");
  if (!tabsEl || !gridEl) return;

  const embedsSection = content().pages.home.embeds;
  const embeds = shown(embedsSection.items);
  if (!embeds.length && shown(embedsSection.cards).length) {
    tabsEl.innerHTML = "";
    gridEl.innerHTML = "";
    if (layoutEl) layoutEl.hidden = true;
    return;
  } // cards only

  if (!state.embedLayout) {
    state.embedLayout = embedsSection.layout === "grid" ? "grid" : "list";
  }
  const isGrid = state.embedLayout === "grid";

  if (layoutEl) {
    layoutEl.hidden = !embeds.length;
    layoutEl.querySelectorAll("[data-embed-layout]").forEach((btn) => {
      const active = btn.getAttribute("data-embed-layout") === state.embedLayout;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
  }

  const allLabel = ui("all");
  const platforms = ["All", ...new Set(embeds.map((e) => e.platform))];
  tabsEl.innerHTML = platforms
    .map(
      (p) => `
      <button type="button" class="filter-tab ${state.embedCategory === p ? "active" : ""}" data-embed-filter="${escapeHTML(p)}" aria-pressed="${state.embedCategory === p}">
        ${escapeHTML(p === "All" ? allLabel : p)}
      </button>
    `
    )
    .join("");

  const filtered =
    state.embedCategory === "All"
      ? embeds
      : embeds.filter((e) => e.platform === state.embedCategory);

  if (isGrid) {
    gridEl.className = "embeds-grid featured-grid";
    gridEl.innerHTML = filtered.length
      ? filtered
          .map(
            (item, i) => `
          <article class="embed-card featured-card" data-embed-index="${i}">
            <div class="embed-header">
              <span class="featured-icon">${embedIconHTML(item.platform, item)}</span>
              <div class="featured-text">
                <span class="embed-platform-tag">${escapeHTML(item.platform)}</span>
                <h3 class="embed-title">${escapeHTML(item.title)}</h3>
              </div>
            </div>
            <div class="featured-card-body"></div>
          </article>`
          )
          .join("")
      : `<div class="empty-state">${escapeHTML(ui("emptyFeatured"))}</div>`;

    gridEl.querySelectorAll(".featured-card").forEach((card) => {
      const item = filtered[Number(card.dataset.embedIndex)];
      populateEmbedPanel(card.querySelector(".featured-card-body"), item);
    });
    return;
  }

  gridEl.className = "featured-list";
  gridEl.innerHTML = filtered.length
    ? filtered
        .map(
          (item, i) => `
        <details class="featured-item" data-embed-index="${i}">
          <summary class="featured-summary">
            <span class="featured-icon">${embedIconHTML(item.platform, item)}</span>
            <span class="featured-text">
              <span class="embed-platform-tag">${escapeHTML(item.platform)}</span>
              <span class="featured-title">${escapeHTML(item.title)}</span>
            </span>
            <span class="featured-toggle" aria-hidden="true">
              <span class="featured-toggle-label"></span>
              <svg class="featured-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
            </span>
          </summary>
          <div class="featured-panel"></div>
        </details>`
        )
        .join("")
    : `<div class="empty-state">${escapeHTML(ui("emptyFeatured"))}</div>`;

  gridEl.querySelectorAll(".featured-item").forEach((details) => {
    const item = filtered[Number(details.dataset.embedIndex)];
    const panel = details.querySelector(".featured-panel");

    details.addEventListener("toggle", () => {
      if (details.open) {
        // Only one preview at a time, so audio from another row stops
        gridEl.querySelectorAll(".featured-item[open]").forEach((other) => {
          if (other !== details) other.open = false;
        });
        populateEmbedPanel(panel, item);
      } else {
        panel.innerHTML = ""; // unloads the embed and stops playback
      }
    });
  });
}

/* Shared gallery renderer (KKC + Photos pages). Items: {image, alt, caption, desc, category, visible} */
function renderGallery(gridId, items, emptyText) {
  const grid = document.getElementById(gridId);
  if (!grid) return;
  const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text || "" });

  const figures = shown(items).filter((m) => window.CMS.safeSrc(m.image)).map((m) => {
    const fig = el("figure", "food-item"), text = m.caption || "", src = window.CMS.safeSrc(m.image);
    let media;
    if (/\.(mp4|webm)(\?.*)?$/i.test(src)) {
      media = Object.assign(el("video"), { src, controls: true, playsInline: true, preload: "metadata" });
    } else {
      media = Object.assign(el("button", "food-zoom"), { type: "button" });
      media.setAttribute("aria-label", "Enlarge photo: " + text);
      media.setAttribute("aria-haspopup", "dialog");
      const img = Object.assign(el("img"), { src, alt: m.alt || text, loading: "lazy" });
      img.dataset.desc = m.desc || "";
      media.append(img);
    }
    fig.append(media, el("figcaption", "", text));
    if (m.desc) fig.append(el("p", "section-subtitle", m.desc));
    fig.dataset.category = (m.category || "").trim();
    return fig;
  });

  grid.previousElementSibling?.classList.contains("filter-tabs") && grid.previousElementSibling.remove();
  grid.replaceChildren(...(figures.length ? figures : [el("div", "empty-state", emptyText || "")]));

  const names = [...new Set(figures.map((f) => f.dataset.category).filter(Boolean))];
  if (!names.length) return;
  const tabs = el("div", "filter-tabs");
  tabs.style.marginBottom = "16px";
  [ui("all"), ...names].forEach((name, i) => {
    const tab = Object.assign(el("button", i ? "filter-tab" : "filter-tab active", name), { type: "button" });
    tab.onclick = () => {
      tabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b === tab));
      grid.replaceChildren(...figures.filter((f) => !i || f.dataset.category === name));
    };
    tabs.append(tab);
  });
  grid.before(tabs);
}

/* Interactive Event Listeners */
function bindEvents() {
  const socialSearch = document.getElementById("social-search");
  if (socialSearch) {
    socialSearch.addEventListener("input", (e) => {
      state.socialQuery = e.target.value;
      renderSocials();
    });
  }

  document.addEventListener("click", (e) => {
    const copySocialBtn = e.target.closest("[data-copy-url]");
    if (copySocialBtn) {
      const url = copySocialBtn.getAttribute("data-copy-url");
      const platform = copySocialBtn.getAttribute("data-platform");
      copyToClipboard(url, `${ui("copiedPrefix")} ${platform}`);
      return;
    }

    const embedTab = e.target.closest("[data-embed-filter]");
    if (embedTab) {
      state.embedCategory = embedTab.getAttribute("data-embed-filter");
      renderEmbeds();
      document.querySelector('#embed-filter-tabs .filter-tab.active')?.focus();
      return;
    }

    const layoutTab = e.target.closest("[data-embed-layout]");
    if (layoutTab) {
      state.embedLayout = layoutTab.getAttribute("data-embed-layout") === "grid" ? "grid" : "list";
      renderEmbeds();
      document.querySelector('#embed-layout-toggle .filter-tab.active')?.focus();
    }
  });
}

/* Initialize once the central content is ready */
window.CMS.ready.then(() => {
  initTheme();
  renderHome();
  renderSocials();
  renderEmbeds();
  const search = document.getElementById("social-search");
  if (search) search.hidden = content().pages.socials.searchVisible === false;
  bindEvents();
});
