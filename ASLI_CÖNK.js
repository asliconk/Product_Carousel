(() => {
  const PRODUCTS_URL =
    "https://gist.githubusercontent.com/sevindi/8bcbde9f02c1d4abe112809c974e1f49/raw/9bf93b58df623a9b16f1db721cd0a7a539296cf0/products.json";
  const LS_KEY = "ins_case_carousel_products_cache_v1";
  const LS_FAV_KEY = "ins_case_carousel_favorites_v1";
  const TITLE = "Beğenebileceğinizi düşündüklerimiz";

  const isHomepage =
    location.hostname.includes("ebebek.com") &&
    (location.pathname === "/" || location.pathname === "");

  if (!isHomepage) {
    console.log("wrong page");
    return;
  }

  const injectStyle = () => {
    const style = document.createElement("style");
    style.textContent = `
      .carousel-wrapper {
        max-width: 1200px;
        margin: 24px auto;
        padding: 0 16px;
        font-family: sans-serif;
      }
      .carousel-title {
        font-size: 22px;
        font-weight: bold;
        margin-bottom: 12px;
      }
      .carousel-track {
        display: flex;
        gap: 16px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        padding-bottom: 12px;
      }
      .carousel-track::-webkit-scrollbar {
        height: 6px;
      }
      .carousel-track::-webkit-scrollbar-thumb {
        background: rgba(0,0,0,0.2);
        border-radius: 10px;
      }
      .product-card {
        min-width: 200px;
        border: 1px solid #ddd;
        border-radius: 10px;
        overflow: hidden;
        background: #fff;
        flex-shrink: 0;
        scroll-snap-align: start;
      }
      .product-card img {
        width: 100%;
        height: 180px;
        object-fit: contain;
        background: #f9f9f9;
      }
      .product-info {
        padding: 10px;
        font-size: 14px;
      }
      .product-name {
        height: 38px;
        overflow: hidden;
        font-weight: 500;
      }
      .price {
        font-weight: bold;
        margin-top: 6px;
      }
      .old-price {
        text-decoration: line-through;
        font-size: 12px;
        color: gray;
        margin-left: 6px;
      }
      .discount {
        color: orange;
        font-weight: bold;
        font-size: 12px;
        margin-top: 4px;
      }
      .heart {
        position: absolute;
        top: 8px;
        right: 8px;
        background: white;
        border-radius: 50%;
        padding: 5px;
        cursor: pointer;
      }
      .heart svg {
        fill: none;
        stroke: #666;
      }
      .heart.filled svg {
        fill: orange;
        stroke: orange;
      }
      .goto {
        margin-top: 8px;
        display: inline-block;
        width: 100%;
        text-align: center;
        padding: 6px 0;
        border: 1px solid orange;
        color: orange;
        border-radius: 6px;
        font-size: 13px;
        cursor: pointer;
      }
      .goto:hover {
        background: orange;
        color: white;
      }
    `;
    document.head.appendChild(style);
  };

  const formatPrice = (n) =>
    Number(n)
      .toFixed(2)
      .replace(".", ",")
      .replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  const calcDiscount = (original, current) =>
    Math.round(((original - current) / original) * 100);

  const getFavs = () =>
    JSON.parse(localStorage.getItem(LS_FAV_KEY) || "[]");
  const saveFavs = (arr) =>
    localStorage.setItem(LS_FAV_KEY, JSON.stringify(arr));

  const renderCarousel = (products) => {
    injectStyle();
    const favs = getFavs();
    const section = document.createElement("section");
    section.className = "carousel-wrapper";
    section.innerHTML = `<div class="carousel-title">${TITLE}</div>`;
    const track = document.createElement("div");
    track.className = "carousel-track";

    products.forEach((p) => {
      const isFav = favs.includes(p.id);
      const card = document.createElement("div");
      card.className = "product-card";
      card.innerHTML = `
        <div style="position:relative">
          <img src="${p.image}" alt="${p.name}" />
          <div class="heart ${isFav ? "filled" : ""}" data-id="${p.id}">
            <svg width="20" height="20" viewBox="0 0 24 24">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5
              5.5 0 1 0-7.78 7.78l1.06 1.06L12
              21.23l7.78-7.78 1.06-1.06a5.5
              5.5 0 0 0 0-7.78Z" />
            </svg>
          </div>
        </div>
        <div class="product-info">
          <div class="product-name">${p.name}</div>
          <div>
            <span class="price">${formatPrice(p.price)} TL</span>
            ${
              p.original_price && p.original_price > p.price
                ? `<span class="old-price">${formatPrice(p.original_price)} TL</span>`
                : ""
            }
          </div>
          ${
            p.original_price && p.original_price > p.price
              ? `<div class="discount">-%${calcDiscount(
                  p.original_price,
                  p.price
                )}</div>`
              : ""
          }
          <div class="goto" data-url="${p.url}">Ürüne Git</div>
        </div>
      `;
      track.appendChild(card);
    });

    section.appendChild(track);
    document.body.prepend(section);

    document.querySelectorAll(".heart").forEach((el) =>
      el.addEventListener("click", () => {
        const id = el.dataset.id;
        const favs = getFavs();
        if (favs.includes(id)) {
          const updated = favs.filter((x) => x !== id);
          saveFavs(updated);
          el.classList.remove("filled");
        } else {
          favs.push(id);
          saveFavs(favs);
          el.classList.add("filled");
        }
      })
    );

    document.querySelectorAll(".goto").forEach((el) =>
      el.addEventListener("click", () => {
        const url = el.dataset.url;
        if (url) window.open(url, "_blank");
      })
    );
  };

  const loadData = async () => {
    const cached = localStorage.getItem(LS_KEY);
    if (cached) return JSON.parse(cached);
    const res = await fetch(PRODUCTS_URL);
    const data = await res.json();
    const products = Array.isArray(data) ? data : data.products;
    localStorage.setItem(LS_KEY, JSON.stringify(products));
    return products;
  };

  loadData()
    .then(renderCarousel)
    .catch((err) => console.error("Yükleme hatası", err));
})();
