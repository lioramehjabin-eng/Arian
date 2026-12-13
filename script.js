/* ==========================================================================
   LIORA — Interactive Application Logic
   (Bilingual EN/BN, Search/Filter/Sort, Multi-Photo Detail, COD & WhatsApp)
   ========================================================================== */

function getLang() {
  const saved = localStorage.getItem("liora-lang");
  return saved === "bn" ? "bn" : "en";
}

function t(key) {
  const lang = getLang();
  return (LIORA_I18N[lang] && LIORA_I18N[lang][key]) || LIORA_I18N.en[key] || key;
}

function getProductField(product, field) {
  const lang = getLang();
  if (lang === "bn" && product[field + "Bn"]) {
    return product[field + "Bn"];
  }
  return product[field] || "";
}

function formatPrice(amount) {
  return "৳ " + Number(amount || 0).toLocaleString("en-US");
}

function setLanguage(lang) {
  localStorage.setItem("liora-lang", lang === "bn" ? "bn" : "en");
  applyTranslations();
  if (typeof renderFeatured === "function" && document.getElementById("featured-products")) {
    renderFeatured();
  }
  if (typeof renderCategory === "function" && document.getElementById("products")) {
    renderCategory();
  }
  if (typeof renderProductDetail === "function" && document.getElementById("product-detail-root")) {
    renderProductDetail();
  }
  if (typeof renderCart === "function" && document.getElementById("cart-items")) {
    renderCart();
  }
}

function applyTranslations() {
  const lang = getLang();
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (el.getAttribute("data-i18n-html") === "true") {
      el.innerHTML = val;
    } else {
      el.textContent = val;
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const key = el.getAttribute("data-i18n-placeholder");
    el.setAttribute("placeholder", t(key));
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-lang") === lang);
  });
}

/* ==========================================================================
   Cart State Management
   ========================================================================== */
function getCart() {
  try {
    return JSON.parse(localStorage.getItem("liora-cart") || "[]");
  } catch (e) {
    return [];
  }
}

function saveCart(cart, skipCountUpdate = false) {
  localStorage.setItem("liora-cart", JSON.stringify(cart));
  if (!skipCountUpdate) {
    updateCartCount();
  }
}

function ensureFloatingCart() {
  if (document.getElementById("cart-items")) return null;
  let widget = document.getElementById("floating-cart-widget");
  if (!widget) {
    widget = document.createElement("a");
    widget.id = "floating-cart-widget";
    widget.className = "floating-cart-widget";
    widget.href = "cart.html";
    widget.setAttribute("aria-label", "View cart");
    widget.innerHTML = `
      <span class="floating-cart-icon" id="floating-cart-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="M6 7h12l-1.2 12.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3L6 7z"/>
          <path d="M9 7V5.5a3 3 0 0 1 6 0V7"/>
        </svg>
      </span>
      <span class="floating-cart-label" data-i18n="nav_cart">${t("nav_cart")}</span>
      <b class="floating-cart-badge" id="floating-cart-count">0</b>
    `;
    document.body.appendChild(widget);
  }
  return widget;
}

function getFloatingCartIconTarget() {
  const widget = ensureFloatingCart();
  if (!widget) return null;
  widget.classList.add("is-visible");
  const icon = document.getElementById("floating-cart-icon") || widget;
  const cs = window.getComputedStyle(widget);
  const right = parseFloat(cs.right) || 24;
  const bottom = parseFloat(cs.bottom) || 24;
  const restLeft = window.innerWidth - right - widget.offsetWidth;
  const restTop = window.innerHeight - bottom - widget.offsetHeight;
  return {
    x: restLeft + icon.offsetLeft + icon.offsetWidth / 2,
    y: restTop + icon.offsetTop + icon.offsetHeight / 2
  };
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  document.querySelectorAll("#cart-count, #floating-cart-count, .cart-count-badge").forEach((el) => {
    el.textContent = count;
  });
  const floatingWidget = document.getElementById("floating-cart-widget") || ensureFloatingCart();
  if (floatingWidget) {
    floatingWidget.classList.toggle("is-visible", count > 0);
  }
}

function triggerCartBump() {
  const targets = [
    document.querySelector(".cart-link"),
    document.getElementById("floating-cart-widget")
  ].filter(Boolean);
  if (!targets.length) return;

  targets.forEach((el) => {
    el.classList.remove("cart-bump");
    void el.offsetWidth;
    el.classList.add("cart-bump");
  });

  clearTimeout(window.__lioraCartBumpTimer);
  window.__lioraCartBumpTimer = setTimeout(() => {
    targets.forEach((el) => el.classList.remove("cart-bump"));
  }, 620);
}

function findSourceImageForTrigger(triggerEl) {
  if (!triggerEl || typeof triggerEl.closest !== "function") return null;
  const card = triggerEl.closest(".product-card");
  if (card) {
    return card.querySelector(".product-media img");
  }
  const detailLayout = triggerEl.closest(".product-detail-layout");
  if (detailLayout) {
    return detailLayout.querySelector("#detail-main-img");
  }
  return null;
}

function animateFlyToCart(sourceImgEl, onLand) {
  const finish = () => {
    if (typeof onLand === "function") onLand();
  };

  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const floatingTarget = getFloatingCartIconTarget();
  const fallbackEl = document.getElementById("cart-count") || document.querySelector(".cart-link");

  if (!sourceImgEl || (!floatingTarget && !fallbackEl) || prefersReduced || typeof HTMLElement.prototype.animate !== "function") {
    finish();
    return;
  }

  const startRect = sourceImgEl.getBoundingClientRect();
  if (!startRect.width || !startRect.height) {
    finish();
    return;
  }

  let endX;
  let endY;
  if (floatingTarget) {
    endX = floatingTarget.x;
    endY = floatingTarget.y;
  } else {
    const targetRect = fallbackEl.getBoundingClientRect();
    if (!targetRect.width || !targetRect.height) {
      finish();
      return;
    }
    endX = targetRect.left + targetRect.width / 2;
    endY = targetRect.top + targetRect.height / 2;
  }

  const clone = document.createElement("img");
  clone.src = sourceImgEl.currentSrc || sourceImgEl.src;
  clone.alt = "";
  clone.className = "fly-cart-clone";
  clone.style.width = `${startRect.width}px`;
  clone.style.height = `${startRect.height}px`;
  document.body.appendChild(clone);

  const halfW = startRect.width / 2;
  const halfH = startRect.height / 2;
  const startX = startRect.left + halfW;
  const startY = startRect.top + halfH;
  const endScale = Math.max(0.1, Math.min(0.28, 28 / Math.max(startRect.width, startRect.height)));

  const ctrlX = (startX + endX) / 2;
  const ctrlY = Math.min(startY, endY) - Math.max(85, Math.min(200, Math.abs(endX - startX) * 0.25));

  const steps = 30;
  const keyframes = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
    const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
    const scale = 1 - (1 - endScale) * t;
    const opacity = t < 0.78 ? 1 : Math.max(0.2, 1 - ((t - 0.78) / 0.22) * 0.8);
    const radius = `${Math.round(14 + 36 * t)}%`;
    keyframes.push({
      transform: `translate3d(${x - halfW}px, ${y - halfH}px, 0) scale(${scale})`,
      borderRadius: radius,
      opacity
    });
  }

  let completed = false;
  const done = () => {
    if (completed) return;
    completed = true;
    clone.remove();
    finish();
  };

  const anim = clone.animate(keyframes, {
    duration: 720,
    easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
    fill: "forwards"
  });
  anim.onfinish = done;
  anim.oncancel = done;
}

function findProductById(id) {
  return LIORA_PRODUCTS.find((p) => p.id === id) || LIORA_PRODUCTS[0];
}

function addToCartById(productId, selectedSize, qty, triggerEl) {
  const product = findProductById(productId);
  if (!product) return;

  const size = selectedSize || (product.sizes && product.sizes[0]) || "Standard";
  const quantity = Math.max(1, Number(qty || 1));
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id && item.size === size);

  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      nameBn: product.nameBn || product.name,
      price: product.price,
      image: product.images[0],
      size: size,
      qty: quantity
    });
  }

  const sourceImg = findSourceImageForTrigger(triggerEl);
  saveCart(cart, Boolean(sourceImg));

  animateFlyToCart(sourceImg, () => {
    updateCartCount();
    triggerCartBump();
  });

  showToast(`${getProductField(product, "name")} (${size}) ${t("toast_added")}`);
}

function showToast(message) {
  let toast = document.getElementById("liora-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "liora-toast";
    toast.className = "liora-toast";
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span>${message}</span><a href="cart.html">${t("toast_view_cart")}</a>`;
  toast.classList.add("show");
  clearTimeout(window.__lioraToastTimer);
  window.__lioraToastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3200);
}

/* ==========================================================================
   Shared UI: Snowflakes, Sticky Header, Scroll Reveal, Mobile Menu
   ========================================================================== */
function initOfferSnow() {
  const containers = document.querySelectorAll(".offer-snow");
  containers.forEach((box) => {
    if (box.childElementCount > 0) return;
    const flakes = ["❄", "✦", "❅", "·"];
    for (let i = 0; i < 16; i++) {
      const span = document.createElement("span");
      span.className = "snowflake";
      span.textContent = flakes[i % flakes.length];
      span.style.left = `${(i * 6.4) % 98}%`;
      span.style.animationDuration = `${3.2 + (i % 5) * 0.9}s`;
      span.style.animationDelay = `${(i % 6) * -0.7}s`;
      span.style.fontSize = `${8 + (i % 4) * 2}px`;
      box.appendChild(span);
    }
  });
}

function initScrollEffects() {
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  const revealTargets = document.querySelectorAll("[data-reveal]");
  if (!revealTargets.length) return;

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add("revealed"));
  }
}

function toggleMobileMenu() {
  document.body.classList.toggle("menu-open");
}

function closeMobileMenuOnNav() {
  document.querySelectorAll(".main-nav a").forEach((link) => {
    link.addEventListener("click", () => {
      document.body.classList.remove("menu-open");
    });
  });
}

/* ==========================================================================
   Reusable Product Card HTML
   ========================================================================== */
function buildProductCardHTML(p, immediateReveal = false) {
  const name = getProductField(p, "name");
  const desc = getProductField(p, "description");
  const badge = getProductField(p, "badge");
  const catLabel = p.category === "Churi" ? t("nav_churi") : t("nav_accessories");
  const defaultSize = (p.sizes && p.sizes[0]) || "Standard";
  const detailUrl = `product.html?id=${encodeURIComponent(p.id)}`;

  return `
    <article class="product-card ${immediateReveal ? "revealed" : ""}" data-reveal>
      <a class="product-media" href="${detailUrl}" aria-label="${name}">
        <img src="${p.images[0]}" alt="${name}" loading="lazy">
        ${badge ? `<span class="product-badge">${badge}</span>` : ""}
      </a>
      <div class="product-info">
        <div class="product-meta-row">
          <span>${catLabel}</span>
          <span>${p.images.length > 1 ? `${p.images.length} Photos` : p.sizes.join(" · ")}</span>
        </div>
        <h3><a href="${detailUrl}">${name}</a></h3>
        <p class="product-description">${desc}</p>
        <div class="product-price-row">
          <span class="product-price">${formatPrice(p.price)}</span>
          ${p.originalPrice ? `<span class="product-price-old">${formatPrice(p.originalPrice)}</span>` : ""}
        </div>
        <div class="product-card-actions">
          <button class="btn-card" type="button" onclick="addToCartById('${p.id}', '${defaultSize}', 1, this)">
            ${t("add_to_cart")}
          </button>
          <a class="btn-card-ghost" href="${detailUrl}">${t("view_details")}</a>
        </div>
      </div>
    </article>
  `;
}

/* ==========================================================================
   Home Page: Featured Creations
   ========================================================================== */
function renderFeatured() {
  const container = document.getElementById("featured-products");
  if (!container) return;
  const featured = LIORA_PRODUCTS.filter((p) => p.featured).slice(0, 6);
  container.innerHTML = featured.map((p) => buildProductCardHTML(p, false)).join("");
  initScrollEffects();
}

/* ==========================================================================
   Category / Shop Page: Search, Category Tabs, Price/Size Filters & Sort
   ========================================================================== */
const shopState = {
  category: "All",
  search: "",
  priceRange: "all",
  size: "all",
  sort: "featured"
};

function initShopControls() {
  const params = new URLSearchParams(location.search);
  const typeParam = params.get("type");
  if (typeParam === "Churi" || typeParam === "Accessories" || typeParam === "All") {
    shopState.category = typeParam;
  }

  const searchInput = document.getElementById("shop-search");
  const priceSelect = document.getElementById("filter-price");
  const sizeSelect = document.getElementById("filter-size");
  const sortSelect = document.getElementById("sort-by");

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      shopState.search = e.target.value.trim().toLowerCase();
      renderCategory();
    });
  }
  if (priceSelect) {
    priceSelect.addEventListener("change", (e) => {
      shopState.priceRange = e.target.value;
      renderCategory();
    });
  }
  if (sizeSelect) {
    sizeSelect.addEventListener("change", (e) => {
      shopState.size = e.target.value;
      renderCategory();
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      shopState.sort = e.target.value;
      renderCategory();
    });
  }
}

function setShopCategory(cat) {
  shopState.category = cat;
  const url = new URL(window.location.href);
  if (cat === "All") {
    url.searchParams.delete("type");
  } else {
    url.searchParams.set("type", cat);
  }
  window.history.replaceState({}, "", url);
  renderCategory();
}

function resetShopFilters() {
  shopState.category = "All";
  shopState.search = "";
  shopState.priceRange = "all";
  shopState.size = "all";
  shopState.sort = "featured";

  const searchInput = document.getElementById("shop-search");
  const priceSelect = document.getElementById("filter-price");
  const sizeSelect = document.getElementById("filter-size");
  const sortSelect = document.getElementById("sort-by");

  if (searchInput) searchInput.value = "";
  if (priceSelect) priceSelect.value = "all";
  if (sizeSelect) sizeSelect.value = "all";
  if (sortSelect) sortSelect.value = "featured";

  setShopCategory("All");
}

function renderCategory() {
  const grid = document.getElementById("products");
  if (!grid) return;

  const titleEl = document.getElementById("category-title");
  if (titleEl) {
    if (shopState.category === "Churi") titleEl.textContent = t("nav_churi");
    else if (shopState.category === "Accessories") titleEl.textContent = t("nav_accessories");
    else titleEl.textContent = t("shop_title_all");
  }
  document.title = `${shopState.category === "All" ? t("shop_title_all") : shopState.category} — LIORA`;

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-cat") === shopState.category);
  });

  let filtered = LIORA_PRODUCTS.filter((p) => {
    if (shopState.category !== "All" && p.category !== shopState.category) return false;

    if (shopState.search) {
      const hay = [
        p.name,
        p.nameBn,
        p.description,
        p.descriptionBn,
        p.color,
        p.colorBn,
        p.material,
        p.category
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(shopState.search)) return false;
    }

    if (shopState.priceRange === "under500" && p.price > 500) return false;
    if (shopState.priceRange === "500plus" && p.price <= 500) return false;

    if (shopState.size !== "all" && (!p.sizes || !p.sizes.includes(shopState.size))) {
      return false;
    }
    return true;
  });

  if (shopState.sort === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (shopState.sort === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  } else if (shopState.sort === "name-asc") {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    filtered.sort((a, b) => Number(b.featured) - Number(a.featured));
  }

  const countEl = document.getElementById("results-count");
  if (countEl) {
    countEl.textContent = t("showing_items").replace("{count}", filtered.length);
  }

  if (!filtered.length) {
    grid.innerHTML = `<p class="empty">${t("no_results")}</p>`;
    return;
  }

  grid.innerHTML = filtered.map((p) => buildProductCardHTML(p, true)).join("");
}

/* ==========================================================================
   Product Detail Page (Multiple Photos, Size Selector, Size Guide, WhatsApp)
   ========================================================================== */
let detailState = {
  product: null,
  selectedSize: "",
  qty: 1,
  activeImageIndex: 0
};

function renderProductDetail() {
  const root = document.getElementById("product-detail-root");
  if (!root) return;

  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const product = LIORA_PRODUCTS.find((p) => p.id === id) || LIORA_PRODUCTS[0];
  detailState.product = product;
  if (!detailState.selectedSize || !product.sizes.includes(detailState.selectedSize)) {
    detailState.selectedSize = product.sizes[0] || "Standard";
  }
  if (detailState.activeImageIndex >= product.images.length) {
    detailState.activeImageIndex = 0;
  }

  const name = getProductField(product, "name");
  const desc = getProductField(product, "description");
  const color = getProductField(product, "color");
  const material = getProductField(product, "material");
  const care = getProductField(product, "care");
  const badge = getProductField(product, "badge");

  document.title = `${name} — LIORA`;

  const thumbsHTML = product.images
    .map(
      (img, idx) => `
      <button type="button" class="thumb-btn ${idx === detailState.activeImageIndex ? "active" : ""}" onclick="selectDetailImage(${idx})">
        <img src="${img}" alt="${name} view ${idx + 1}">
      </button>
    `
    )
    .join("");

  const sizesHTML = product.sizes
    .map(
      (s) => `
      <button type="button" class="size-pill ${s === detailState.selectedSize ? "active" : ""}" onclick="selectDetailSize('${s}')">
        ${s}
      </button>
    `
    )
    .join("");

  const catLabel = product.category === "Churi" ? t("nav_churi") : t("nav_accessories");

  root.innerHTML = `
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="index.html">${t("crumb_home")}</a>
      <span>/</span>
      <a href="category.html?type=${encodeURIComponent(product.category)}">${catLabel}</a>
      <span>/</span>
      <strong>${name}</strong>
    </nav>

    <div class="product-detail-layout">
      <div class="gallery-wrap">
        <div class="gallery-main" onclick="openLightbox('${product.images[detailState.activeImageIndex]}', '${name}')">
          <img id="detail-main-img" src="${product.images[detailState.activeImageIndex]}" alt="${name}">
          ${badge ? `<span class="product-badge">${badge}</span>` : ""}
        </div>
        <div class="gallery-thumbs">${thumbsHTML}</div>
      </div>

      <div class="detail-panel">
        <p class="eyebrow">${catLabel}</p>
        <h1>${name}</h1>
        <div class="detail-price-wrap">
          <span class="detail-price">${formatPrice(product.price)}</span>
          ${product.originalPrice ? `<span class="product-price-old">${formatPrice(product.originalPrice)}</span>` : ""}
          <span class="detail-promo-note">❄ WINTER20 · 20% OFF</span>
        </div>
        <p class="detail-desc">${desc}</p>

        <div class="option-label-row">
          <span>${t("detail_size")}: <strong id="selected-size-label">${detailState.selectedSize}</strong></span>
          ${product.category === "Churi" ? `<button type="button" class="size-guide-trigger" onclick="openSizeGuide()">${t("detail_size_guide")}</button>` : ""}
        </div>
        <div class="size-pills">${sizesHTML}</div>

        <div class="option-label-row">
          <span>${t("detail_qty")}</span>
        </div>
        <div class="qty-action-row">
          <div class="qty-stepper">
            <button type="button" onclick="changeDetailQty(-1)">−</button>
            <span id="detail-qty-val">${detailState.qty}</span>
            <button type="button" onclick="changeDetailQty(1)">+</button>
          </div>
          <div class="detail-buy-buttons">
            <button type="button" class="button button-dark" onclick="addDetailToCart(this)">
              ${t("add_to_cart")}
            </button>
            <button type="button" class="btn-whatsapp" onclick="orderSingleOnWhatsApp()">
              ${t("detail_buy_wp")}
            </button>
          </div>
        </div>

        <div class="detail-specs">
          <div class="detail-spec-row"><span>${t("detail_color")}</span><strong>${color}</strong></div>
          <div class="detail-spec-row"><span>${t("detail_material")}</span><strong>${material}</strong></div>
          <div class="detail-spec-row"><span>${t("detail_availability")}</span><strong>${t("detail_in_stock")}</strong></div>
          <div class="detail-spec-row"><span>${t("detail_care")}</span><span>${care}</span></div>
        </div>
      </div>
    </div>
  `;

  const relatedGrid = document.getElementById("related-products");
  if (relatedGrid) {
    const related = LIORA_PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);
    relatedGrid.innerHTML = related.map((p) => buildProductCardHTML(p, true)).join("");
  }
}

function selectDetailImage(idx) {
  detailState.activeImageIndex = idx;
  const imgEl = document.getElementById("detail-main-img");
  if (imgEl && detailState.product) {
    imgEl.src = detailState.product.images[idx];
  }
  document.querySelectorAll(".thumb-btn").forEach((btn, i) => {
    btn.classList.toggle("active", i === idx);
  });
}

function selectDetailSize(size) {
  detailState.selectedSize = size;
  const label = document.getElementById("selected-size-label");
  if (label) label.textContent = size;
  document.querySelectorAll(".size-pill").forEach((btn) => {
    btn.classList.toggle("active", btn.textContent.trim() === size);
  });
}

function changeDetailQty(delta) {
  detailState.qty = Math.max(1, detailState.qty + delta);
  const el = document.getElementById("detail-qty-val");
  if (el) el.textContent = detailState.qty;
}

function addDetailToCart(triggerEl) {
  if (!detailState.product) return;
  addToCartById(detailState.product.id, detailState.selectedSize, detailState.qty, triggerEl);
}

function orderSingleOnWhatsApp() {
  if (!detailState.product) return;
  const p = detailState.product;
  const subtotal = p.price * detailState.qty;
  const msg =
    `Hello LIORA! I would like to order (Cash on Delivery):\n\n` +
    `• Product: ${p.name}\n` +
    `• Size: ${detailState.selectedSize}\n` +
    `• Quantity: ${detailState.qty}\n` +
    `• Price: ${formatPrice(subtotal)}\n\n` +
    `Please share delivery confirmation.`;
  const url = `https://wa.me/${LIORA_CONFIG.whatsappNumber}?text=${encodeURIComponent(msg)}`;
  window.open(url, "_blank", "noopener");
}

function openSizeGuide() {
  const modal = document.getElementById("size-guide-modal");
  if (modal) modal.classList.add("open");
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove("open");
}

function openLightbox(src, alt) {
  const modal = document.getElementById("lightbox-modal");
  const img = document.getElementById("lightbox-img");
  if (modal && img) {
    img.src = src;
    img.alt = alt || "Product image";
    modal.classList.add("open");
  }
}

/* ==========================================================================
   Cart & COD + WhatsApp Checkout Page (cart.html)
   ========================================================================== */
const cartState = {
  promoApplied: localStorage.getItem("liora-promo") === LIORA_CONFIG.winterPromoCode,
  freeDhakaApplied: localStorage.getItem("liora-free-dhaka") === LIORA_CONFIG.freeDhakaPromoCode,
  zone: "insideDhaka",
  paymentMethod: "COD"
};

function updateCartItemQty(index, delta) {
  const cart = getCart();
  if (!cart[index]) return;
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart(cart);
  renderCart();
}

function removeCartItem(index) {
  const cart = getCart();
  cart.splice(index, 1);
  saveCart(cart);
  renderCart();
}

function clearCart() {
  saveCart([]);
  localStorage.removeItem("liora-promo");
  localStorage.removeItem("liora-free-dhaka");
  cartState.promoApplied = false;
  cartState.freeDhakaApplied = false;
  const input = document.getElementById("promo-input");
  const msgEl = document.getElementById("promo-feedback");
  if (input) {
    input.value = "";
    input.disabled = false;
  }
  if (msgEl) msgEl.textContent = t("promo_hint");
  renderCart();
}

function applyPromoCode() {
  const input = document.getElementById("promo-input");
  const msgEl = document.getElementById("promo-feedback");
  if (!input) return;
  input.disabled = false;
  const code = input.value.trim().toUpperCase().replace(/\s+/g, " ");
  if (!code) return;

  if (code === LIORA_CONFIG.winterPromoCode) {
    if (cartState.promoApplied) {
      if (msgEl) msgEl.textContent = t("promo_already_applied");
    } else {
      cartState.promoApplied = true;
      localStorage.setItem("liora-promo", LIORA_CONFIG.winterPromoCode);
      if (msgEl) msgEl.textContent = t("promo_applied");
    }
    input.value = "";
  } else if (code === LIORA_CONFIG.freeDhakaPromoCode) {
    if (cartState.freeDhakaApplied) {
      if (msgEl) msgEl.textContent = t("promo_already_applied");
    } else {
      cartState.freeDhakaApplied = true;
      localStorage.setItem("liora-free-dhaka", LIORA_CONFIG.freeDhakaPromoCode);
      if (msgEl) {
        msgEl.textContent =
          cartState.zone === "insideDhaka" ? t("promo_dhaka_applied") : t("promo_dhaka_outside");
      }
    }
    input.value = "";
  } else {
    if (msgEl) msgEl.textContent = t("promo_invalid");
  }
  renderCart();
}

function removePromoCode(code) {
  const normalized = String(code || "").trim().toUpperCase().replace(/\s+/g, " ");
  if (normalized === LIORA_CONFIG.winterPromoCode) {
    cartState.promoApplied = false;
    localStorage.removeItem("liora-promo");
  } else if (normalized === LIORA_CONFIG.freeDhakaPromoCode) {
    cartState.freeDhakaApplied = false;
    localStorage.removeItem("liora-free-dhaka");
  }
  const msgEl = document.getElementById("promo-feedback");
  if (msgEl) {
    msgEl.textContent =
      cartState.promoApplied || cartState.freeDhakaApplied ? t("promo_removed") : t("promo_hint");
  }
  renderCart();
}

function renderAppliedCoupons() {
  const container = document.getElementById("applied-coupons");
  if (!container) return;

  const tags = [];
  if (cartState.promoApplied) {
    tags.push({
      code: LIORA_CONFIG.winterPromoCode,
      display: LIORA_CONFIG.winterPromoCode,
      label: t("promo_tag_winter")
    });
  }
  if (cartState.freeDhakaApplied) {
    tags.push({
      code: LIORA_CONFIG.freeDhakaPromoCode,
      display: "Kacher Manush",
      label: t("promo_tag_dhaka")
    });
  }

  container.innerHTML = tags
    .map(
      (tag) => `
      <span class="coupon-tag">
        <span>${tag.display}</span>
        <span class="coupon-tag-label">· ${tag.label}</span>
        <button
          type="button"
          class="coupon-tag-remove"
          aria-label="Remove ${tag.display}"
          onclick="removePromoCode('${tag.code}')"
        >×</button>
      </span>
    `
    )
    .join("");
}

function setDeliveryZone(zone) {
  cartState.zone = zone === "outsideDhaka" ? "outsideDhaka" : "insideDhaka";
  renderCart();
}

function setPaymentMethod(method) {
  cartState.paymentMethod = method;
  document.querySelectorAll(".payment-pill").forEach((pill) => {
    pill.classList.toggle("active", pill.getAttribute("data-pay") === method);
  });
}

function calculateCartTotals() {
  const cart = getCart();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discount = cartState.promoApplied ? Math.round(subtotal * LIORA_CONFIG.winterDiscountRate) : 0;
  let delivery = cart.length ? LIORA_CONFIG.deliveryCharges[cartState.zone] : 0;
  const freeDhaka = Boolean(cart.length && cartState.freeDhakaApplied && cartState.zone === "insideDhaka");
  if (freeDhaka) {
    delivery = 0;
  }
  const total = Math.max(0, subtotal - discount + delivery);
  return { subtotal, discount, delivery, total, freeDhaka };
}

function renderCart() {
  const listEl = document.getElementById("cart-items");
  if (!listEl) return;

  const cart = getCart();
  if (!cart.length) {
    listEl.innerHTML = `
      <div class="empty" style="padding:28px 0;">
        <p>${t("cart_empty")}</p>
        <a class="button button-dark" href="category.html">${t("cart_continue")} <span>↗</span></a>
      </div>
    `;
  } else {
    const lang = getLang();
    listEl.innerHTML = cart
      .map((item, index) => {
        const displayName = lang === "bn" && item.nameBn ? item.nameBn : item.name;
        return `
          <div class="cart-item-row">
            <img src="${item.image || "assets/hero-lifestyle.png"}" alt="${displayName}">
            <div class="cart-item-meta">
              <h3>${displayName}</h3>
              <p>Size: ${item.size || "Standard"} · ${formatPrice(item.price)} each</p>
              <strong>${formatPrice(item.price * item.qty)}</strong>
            </div>
            <div class="cart-item-controls">
              <div class="cart-mini-qty">
                <button type="button" onclick="updateCartItemQty(${index}, -1)">−</button>
                <span>${item.qty}</span>
                <button type="button" onclick="updateCartItemQty(${index}, 1)">+</button>
              </div>
              <button type="button" class="remove-item-btn" onclick="removeCartItem(${index})">${t("cart_remove")}</button>
            </div>
          </div>
        `;
      })
      .join("");
  }

  const { subtotal, discount, delivery, total, freeDhaka } = calculateCartTotals();
  const subEl = document.getElementById("cart-subtotal");
  const discEl = document.getElementById("cart-discount");
  const delEl = document.getElementById("cart-delivery");
  const totEl = document.getElementById("cart-total");

  if (subEl) subEl.textContent = formatPrice(subtotal);
  if (discEl) discEl.textContent = discount > 0 ? `- ${formatPrice(discount)}` : "৳ 0";
  if (delEl) delEl.textContent = freeDhaka ? "৳ 0 (FREE)" : formatPrice(delivery);
  if (totEl) totEl.textContent = formatPrice(total);

  const promoInput = document.getElementById("promo-input");
  if (promoInput) {
    promoInput.disabled = false;
  }
  renderAppliedCoupons();
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function submitCODOrder(event) {
  event.preventDefault();
  const cart = getCart();
  if (!cart.length) {
    alert(t("cart_empty"));
    return;
  }

  const name = document.getElementById("cust-name").value.trim();
  const phone = document.getElementById("cust-phone").value.trim();
  const address = document.getElementById("cust-address").value.trim();
  const note = document.getElementById("cust-note").value.trim();

  if (!name || !phone || !address) {
    alert("Please enter your name, mobile number, and delivery address.");
    return;
  }

  const { subtotal, discount, delivery, total, freeDhaka } = calculateCartTotals();
  const orderRef = "LIORA-" + Date.now().toString().slice(-6);
  const zoneLabel = cartState.zone === "insideDhaka" ? t("zone_inside") : t("zone_outside");
  const payLabel = t("pay_cod");
  const lang = getLang();

  const itemsText = cart
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (Size: ${item.size || "Standard"}) × ${item.qty} = ${formatPrice(
          item.price * item.qty
        )}`
    )
    .join("\n");

  const summaryText =
    `LIORA ORDER SUMMARY\n` +
    `Order Code: ${orderRef}\n\n` +
    `Items:\n${itemsText}\n\n` +
    `Subtotal: ${formatPrice(subtotal)}\n` +
    (discount > 0 ? `Winter Sale (WINTER20): -${formatPrice(discount)}\n` : "") +
    `Delivery (${cartState.zone === "insideDhaka" ? "Inside Dhaka" : "Outside Dhaka"}): ${
      freeDhaka ? "FREE (Coupon: Kacher Manush)" : formatPrice(delivery)
    }\n` +
    `Grand Total: ${formatPrice(total)}\n\n` +
    `Customer Details:\n` +
    `Name: ${name}\n` +
    `Phone: ${phone}\n` +
    `Address: ${address}\n` +
    `Payment: ${payLabel}\n` +
    (note ? `Note: ${note}\n` : "");

  window.__lastOrderSummaryText = summaryText;

  const itemsHTML = cart
    .map((item) => {
      const displayName = lang === "bn" && item.nameBn ? item.nameBn : item.name;
      return `
        <div class="order-summary-item">
          <div>
            <strong>${escapeHTML(displayName)}</strong>
            <span>Size: ${escapeHTML(item.size || "Standard")} × ${Number(item.qty)}</span>
          </div>
          <strong>${formatPrice(item.price * item.qty)}</strong>
        </div>
      `;
    })
    .join("");

  const checkoutForm = document.getElementById("checkout-form");
  const checkoutHeading = document.getElementById("checkout-heading");
  const summaryPanel = document.getElementById("order-summary-panel");

  if (checkoutForm) {
    checkoutForm.hidden = true;
    checkoutForm.style.display = "none";
  }
  if (checkoutHeading) {
    checkoutHeading.hidden = true;
  }

  if (summaryPanel) {
    summaryPanel.innerHTML = `
      <p class="eyebrow">${t("order_confirmed_eyebrow")}</p>
      <h2 class="order-summary-title">${t("order_summary_heading")}</h2>
      <p class="order-summary-sub">${t("order_summary_sub")}</p>

      <div class="order-code-badge">
        <span>${t("order_code_label")}</span>
        <strong>${escapeHTML(orderRef)}</strong>
      </div>

      <div class="order-summary-block">
        <h3>${t("order_items_label")}</h3>
        <div class="order-summary-items">${itemsHTML}</div>
      </div>

      <div class="order-summary-block">
        <h3>${t("order_customer_label")}</h3>
        <div class="order-summary-meta">
          <div><span>${t("field_name").replace(" *", "")}</span><strong>${escapeHTML(name)}</strong></div>
          <div><span>${t("field_phone").replace(" *", "")}</span><strong>${escapeHTML(phone)}</strong></div>
          <div><span>${t("field_zone").replace(" *", "")}</span><strong>${escapeHTML(zoneLabel)}</strong></div>
          <div><span>${t("field_address").replace(" *", "")}</span><strong>${escapeHTML(address)}</strong></div>
          <div><span>${t("order_payment_label")}</span><strong>${escapeHTML(payLabel)}</strong></div>
          ${note ? `<div><span>${t("order_note_label")}</span><strong>${escapeHTML(note)}</strong></div>` : ""}
        </div>
      </div>

      <div class="summary-lines" style="margin-bottom:16px;">
        <div class="summary-line">
          <span>${t("subtotal")}</span>
          <strong>${formatPrice(subtotal)}</strong>
        </div>
        ${
          discount > 0
            ? `<div class="summary-line"><span>${t("discount")}</span><strong style="color:var(--terra);">- ${formatPrice(
                discount
              )}</strong></div>`
            : ""
        }
        <div class="summary-line">
          <span>${t("delivery")}</span>
          <strong>${freeDhaka ? "৳ 0 (FREE)" : formatPrice(delivery)}</strong>
        </div>
        <div class="summary-line summary-total">
          <span>${t("total")}</span>
          <span>${formatPrice(total)}</span>
        </div>
      </div>

      <div class="order-summary-actions">
        <button type="button" class="button button-dark" onclick="copyOrderSummary()">${t("order_copy_btn")}</button>
        <button type="button" class="button button-outline" onclick="reopenCheckoutForm()">${t("order_edit_btn")}</button>
        <a class="button button-outline" href="category.html">${t("cart_continue")}</a>
      </div>
    `;
    summaryPanel.hidden = false;
    summaryPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function revealCheckoutForm() {
  const cart = getCart();
  if (!cart.length) {
    alert(t("cart_empty"));
    return;
  }

  const cartLayout = document.querySelector(".cart-layout");
  const checkoutSection = document.getElementById("checkout-section");
  const checkoutForm = document.getElementById("checkout-form");
  const checkoutHeading = document.getElementById("checkout-heading");
  const summaryPanel = document.getElementById("order-summary-panel");

  if (cartLayout) {
    cartLayout.classList.add("checkout-open");
  }
  if (checkoutSection) {
    checkoutSection.hidden = false;
  }
  if (summaryPanel) {
    summaryPanel.hidden = true;
  }
  if (checkoutHeading) {
    checkoutHeading.hidden = false;
  }
  if (checkoutForm) {
    checkoutForm.hidden = false;
    checkoutForm.style.display = "";
  }
  if (checkoutSection) {
    checkoutSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const nameInput = document.getElementById("cust-name");
  if (nameInput) {
    nameInput.focus({ preventScroll: true });
  }
}

function reopenCheckoutForm() {
  const checkoutSection = document.getElementById("checkout-section");
  const checkoutForm = document.getElementById("checkout-form");
  const checkoutHeading = document.getElementById("checkout-heading");
  const summaryPanel = document.getElementById("order-summary-panel");
  if (checkoutSection) {
    checkoutSection.hidden = false;
  }
  if (summaryPanel) {
    summaryPanel.hidden = true;
  }
  if (checkoutHeading) {
    checkoutHeading.hidden = false;
  }
  if (checkoutForm) {
    checkoutForm.hidden = false;
    checkoutForm.style.display = "";
  }
}

function copyOrderSummary() {
  const text = window.__lastOrderSummaryText;
  if (!text) return;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(t("order_copied"));
    });
  }
}

/* ==========================================================================
   Bootstrap on Page Load
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initOfferSnow();
  ensureFloatingCart();
  updateCartCount();
  applyTranslations();
  closeMobileMenuOnNav();
  initScrollEffects();

  if (document.getElementById("featured-products")) {
    renderFeatured();
  }
  if (document.getElementById("products")) {
    initShopControls();
    renderCategory();
  }
  if (document.getElementById("product-detail-root")) {
    renderProductDetail();
  }
  if (document.getElementById("cart-items")) {
    renderCart();
  }
});
