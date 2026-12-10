/* 1. Paste the ordering link between the quotes
      (Messenger, e.g. "https://m.me/PageName", or an order form). */
const ORDER_URL = "https://m.me/KrazyKrunchyChicken";

/* 2. Put files in assets/food/ and list them here. Example:
  { file: "adobo.jpg", caption: "Chicken adobo" },
  { file: "cooking.mp4", caption: "Fresh from the kitchen" },   */
const FOOD_MEDIA = [
  { file: "939685845_1154391823843768_3708091317344864440_n.jpg", caption: "Classic Cajun", width: 1080, height: 1080 },
  { file: "942314297_1154391817177102_4565553511033898537_n.jpg", caption: "Buffalo", width: 1080, height: 1080 },
  { file: "936183796_1154391857177098_4317785726269470460_n.jpg", caption: "Korean BBQ", width: 1080, height: 1080 },
  { file: "939818045_1154391863843764_210969250695390422_n.jpg", caption: "Salted Egg", width: 1080, height: 1080 },
]

const orderButton = document.getElementById("order-button");
if (orderButton && ORDER_URL) {
  orderButton.href = ORDER_URL;
} else if (orderButton) {
  orderButton.addEventListener("click", (e) => {
    e.preventDefault();
    showToast("Online ordering isn't set up yet");
  });
}

document.getElementById("food-grid").innerHTML = FOOD_MEDIA.length
  ? FOOD_MEDIA.map(({ file, caption, width = 1080, height = 1080 }) => {
      const src = `assets/food/${encodeURIComponent(file)}`;
      const media = /\.(mp4|webm)$/i.test(file)
        ? `<video src="${src}" controls playsinline preload="metadata" aria-label="${escapeHTML(caption)}"></video>`
        : `<button type="button" class="food-zoom" aria-label="Enlarge photo: ${escapeHTML(caption)}" aria-haspopup="dialog"><img src="${src}" alt="${escapeHTML(caption)}" width="${width}" height="${height}" loading="lazy"></button>`;
      return `<figure class="food-item">${media}<figcaption>${escapeHTML(caption)}</figcaption></figure>`;
    }).join("")
  : `<div class="empty-state">Photos and videos are coming soon.</div>`;
