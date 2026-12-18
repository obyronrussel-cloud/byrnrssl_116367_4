# Site manager (CMS) — how it works

**Everything visible on the public pages is edited at `/admin`.** No code changes needed.

## Files
| File | Role |
|---|---|
| `content-defaults.js` | **The single content object** (`DEFAULTS`) + `resolve()` (migrate → merge → normalise). Shared by site, admin and server. |
| `cms.js` | Public runtime: loads content, applies head/meta, theme colours + fonts, header/nav, footer, custom sections, section order. **Only `loadContent()` talks to storage.** |
| `script.js`, `likes.js`, `movies.js`, `food.js`, `photos.js` | Page renderers. They contain no content, only `CMS.content` reads. |
| `index.html`, `socials.html`, `photos.html`, `KKC.html` | Empty shells with `data-cms="path.to.value"` bindings. |
| `api/_dashboard.html`, `admin-app.js`, `admin.css` | The admin UI (HTML is served only to logged-in admins). |
| `api/admin.js` | Auth, draft/publish storage (Vercel Blob), image upload. Unchanged API. |

## Buttons
* **Save changes** → publishes live (Ctrl/Cmd+S).  **Save draft** → stored, not live.
* **Discard changes** → back to the last saved state.  **Reset to default** → original content (unsaved until you Save).
* **Live preview** shows your unsaved edits in an iframe.

## Moving to a database
Only two places touch storage:
1. `cms.js → loadContent()` (public read). Return the JSON document.
2. `api/admin.js → read(kind)/write(kind, data)` (admin read/write).
The document shape is `DEFAULTS` in `content-defaults.js` (`version: 2`).

## Adding a new editable field
1. Add the default to `content-defaults.js` (regenerate or edit `DEFAULTS`).
2. Show it on the page (`data-cms="…"` for simple text, or read it in a renderer).
3. Add one `F.text("key","Label")` line to the right tab in `admin-app.js`.

## Featured Contents Manager
* Admin: **Featured contents** tab → *Featured Contents Manager* (`admin-featured.js`, styles in `admin.css`).
* Public: cards render in `#featured-cards` (`featured.js`, styles `.fc-*` in `style.css`).
* Data: `pages.home.embeds.cards[]` = `{ id, visible, type: creator|video|social, title, platform, url, description, imageUrl }`.
* Server: `api/_featured.js` validates cards on every save (type, http(s) URL, lengths). Photos use the existing `?a=upload` endpoint;
  photos no longer referenced are deleted from Blob storage on the next publish.
