/* Photos page gallery. Content: pages.photos.items (see content-defaults.js) */
window.CMS.ready.then((c) => renderGallery("photo-grid", c.pages.photos.items, c.pages.photos.emptyText));
