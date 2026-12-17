/* KKC page: order button + photo/video gallery. Content: pages.kkc (see content-defaults.js) */
window.CMS.ready.then((c) => {
  const page = c.pages.kkc;
  const orderButton = document.getElementById("order-button");
  if (orderButton) {
    orderButton.hidden = page.orderVisible === false;
    if (page.orderUrl) {
      orderButton.href = window.CMS.safeHref(page.orderUrl);
    } else {
      orderButton.addEventListener("click", (e) => {
        e.preventDefault();
        showToast(ui("orderNotSet"));
      });
    }
  }
  renderGallery("food-grid", page.items, page.emptyText);
});
