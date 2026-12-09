/* 1. Paste the ordering link between the quotes
      (Messenger, e.g. "https://m.me/PageName", or an order form). */
const ORDER_URL = "https://m.me/KrazyKrunchyChicken";

/* 2. Put files in assets/food/ and list them here. Example:
   { file: "adobo.jpg", caption: "Chicken adobo" },
   { file: "cooking.mp4", caption: "Fresh from the kitchen" },   */
const FOOD_MEDIA = [
  { link: "https://scontent.fmnl11-1.fna.fbcdn.net/v/t39.30808-6/939818045_1154391863843764_210969250695390422_n.jpg?stp=dst-jpg_tt6&cstp=mx1124x1055&ctp=s1124x1055&_nc_cat=107&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeEfKkZ7g3OvG0WbREoUnZk4xR28ZUohtcvFHbxlSiG1y-wR_8zPJW5DfoEfMRS2RWkTHzhL7WBzEkoqOVw4zrR0&_nc_ohc=XmsfxNBn3xkQ7kNvwHQ-x6g&_nc_oc=AdpI6W-DnEBHyy9y5UMhFydf3gFJtsRKExXQ2bBGNWYhXa-KOp4asIqO9FzNDfV4MEo&_nc_zt=23&_nc_ht=scontent.fmnl11-1.fna&_nc_gid=6-u1qIUZytEzsTpPWlRA6A&_nc_ss=7b3a8&oh=00_AQVfasAh-o728wo2ip9yOAYAwpIBQEG4dTW9onIgZ8mcZQ&oe=6B1E828C", caption: "Chicken adobo", width: 1200, height: 800 },
  { link: "https://scontent.fmnl43-1.fna.fbcdn.net/v/t39.30808-6/936183796_1154391857177098_4317785726269470460_n.jpg?stp=dst-jpg_tt6&cstp=mx1080x1080&ctp=s1080x1080&_nc_cat=101&_nc_map=urlgen_bucketless&ccb=1-7&_nc_sid=833d8c&_nc_eui2=AeHbxqgMkg6l8-oETcLHKPLnZxyAnztzB2FnHICfO3MHYWWHtbYpA39Ipjegs8UjTREfvANR_tZu6q3ReaJr4wsS&_nc_ohc=k0diqUKpN-MQ7kNvwFCt0nu&_nc_oc=AdoRJXGLHNe4U_WB2bQtSdJCDY8ZmnHTNkox00DOFMT34hoVxIgKy9nQXkpEPKumFK0&_nc_zt=23&_nc_ht=scontent.fmnl43-1.fna&_nc_gid=l0rgt_UeCAh9tCnhB9Wj3A&_nc_ss=7b3a8&oh=00_AQWF5kf-EpPDQszUBuhgyfQdkqpilFhtfWBUYYUzxrlquw&oe=6B1E8FB7", caption: "Chicken adobo", width: 1200, height: 800 },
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
        : `<img src="${src}" alt="${escapeHTML(caption)}" loading="lazy">`;
      return `<figure class="food-item">${media}<figcaption>${escapeHTML(caption)}</figcaption></figure>`;
    }).join("")
  : `<div class="empty-state">Photos and videos are coming soon.</div>`;
