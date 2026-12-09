/* Put your pictures in assets/photos/ and list them here, one per line. Example:
   { file: "sunset.jpg", caption: "Sunset" },
   The file name must match exactly, including capital letters. */
const MY_PHOTOS = [

];

document.getElementById("photo-grid").innerHTML = MY_PHOTOS.length
  ? MY_PHOTOS.map(({ file, caption }) => {
      const src = `assets/photos/${encodeURIComponent(file)}`;
      const text = escapeHTML(caption);
      return `<figure class="food-item"><button type="button" class="food-zoom" aria-label="Enlarge photo: ${text}" aria-haspopup="dialog"><img src="${src}" alt="${text}" loading="lazy"></button><figcaption>${text}</figcaption></figure>`;
    }).join("")
  : `<div class="empty-state">Photos are coming soon.</div>`;
