/* Photo lightbox, shared by the KKC and Photos pages */
(function initLightbox() {
  const grid = document.querySelector(".food-grid");
  if (!grid) return;
  let thumbs = [];

  const box = document.createElement("dialog");
  box.className = "food-lightbox";
  box.setAttribute("aria-label", "Photo viewer");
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
    thumbs = [...grid.querySelectorAll(".food-zoom")];
    current = (index + thumbs.length) % thumbs.length;
    const thumb = thumbs[current].querySelector("img");
    image.src = thumb.getAttribute("src");
    image.alt = thumb.alt;
    caption.textContent = `${[thumb.alt, thumb.dataset.desc].filter(Boolean).join(": ")} (${current + 1} of ${thumbs.length})`;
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

  grid.addEventListener("click", (e) => {
    const thumb = e.target.closest(".food-zoom");
    if (thumb) open([...grid.querySelectorAll(".food-zoom")].indexOf(thumb));
  });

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
