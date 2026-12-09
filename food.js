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
        { file: "805923557_1074170101865941_2902554120024128080_n.jpg", caption: "Current Menu", width: 1080, height: 1080 },
]

const orderButton = document.getElementById("order-button");
if (ORDER_URL) {
  orderButton.href = ORDER_URL;
} else {
  orderButton.addEventListener("click", (e) => {
    e.preventDefault();
    showToast("Online ordering isn't set up yet");
  });
}

document.getElementById("food-grid").innerHTML = FOOD_MEDIA.length
  ? FOOD_MEDIA.map(({ file, caption }) => {
      const src = `assets/food/${encodeURIComponent(file)}`;
      const media = /\.(mp4|webm)$/i.test(file)
        ? `<video src="${src}" controls playsinline preload="metadata" aria-label="${escapeHTML(caption)}"></video>`
        : `<button type="button" class="food-zoom" aria-label="Enlarge photo: ${escapeHTML(caption)}" aria-haspopup="dialog"><img src="${src}" alt="${escapeHTML(caption)}" loading="lazy"></button>`;
      return `<figure class="food-item">${media}<figcaption>${escapeHTML(caption)}</figcaption></figure>`;
    }).join("")
  : `<div class="empty-state">Photos and videos are coming soon.</div>`;

/* 3. Photo lightbox */
(function initFoodLightbox() {
  const grid = document.getElementById("food-grid");
  const thumbs = [...grid.querySelectorAll(".food-zoom")];
  if (!thumbs.length) return;

  const box = document.createElement("dialog");
  box.className = "food-lightbox";
  box.setAttribute("aria-label", "Food photo viewer");
  box.innerHTML = `
    <button type="button" class="lb-btn lb-close" aria-label="Close photo">&#10005;</button>
    <button type="button" class="lb-btn lb-prev" aria-label="Previous photo">&#8249;</button>
    <figure class="lb-figure"><img class="lb-image" alt=""><figcaption aria-live="polite"></figcaption></figure>
    <button type="button" class="lb-btn lb-next" aria-label="Next photo">&#8250;</button>`;
  document.body.appendChild(box);

  const image = box.querySelector(".lb-image");
  const caption = box.querySelector("figcaption");
  let current = 0;
  let closeTimer = null;
  let touchStart = null;

  function show(index) {
    current = (index + thumbs.length) % thumbs.length;
    const thumb = thumbs[current].querySelector("img");
    image.src = thumb.getAttribute("src");
    image.alt = thumb.alt;
    caption.textContent = `${thumb.alt} (${current + 1} of ${thumbs.length})`;
  }

  function open(index) {
    show(index);
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = `${scrollbar}px`;
    document.documentElement.classList.add("lightbox-open");
    box.showModal();
    box.offsetWidth; // apply the starting style so the fade runs
    box.classList.add("is-open");
  }

  function close() {
    if (closeTimer) return;
    box.classList.remove("is-open");
    closeTimer = setTimeout(() => box.close(), 200); // matches the CSS transition
  }

  box.addEventListener("close", () => {
    clearTimeout(closeTimer);
    closeTimer = null;
    box.classList.remove("is-open");
    document.documentElement.classList.remove("lightbox-open");
    document.body.style.paddingRight = "";
  });

  thumbs.forEach((thumb, i) => thumb.addEventListener("click", () => open(i)));

  box.addEventListener("click", (e) => {
    if (e.target.closest(".lb-prev")) show(current - 1);
    else if (e.target.closest(".lb-next")) show(current + 1);
    else if (e.target.closest(".lb-close") || !e.target.closest(".lb-image, figcaption")) close();
  });

  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    else if (e.key === "ArrowRight") show(current + 1);
    else if (e.key === "Escape") close();
    else return;
    e.preventDefault();
  });

  // Back gesture / system cancel: use the same fade-out
  box.addEventListener("cancel", (e) => {
    e.preventDefault();
    close();
  });

  // Swipe left or right to browse
  box.addEventListener("touchstart", (e) => {
    touchStart = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });

  box.addEventListener("touchend", (e) => {
    if (!touchStart || (window.visualViewport?.scale ?? 1) > 1.01) return;
    const dx = e.changedTouches[0].clientX - touchStart.clientX;
    const dy = e.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) show(current + (dx < 0 ? 1 : -1));
  });
})();
