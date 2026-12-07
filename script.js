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

function saveCart(cart) {
  localStorage.setItem("liora-cart", JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const count = getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
  document.querySelectorAll("#cart-count, .cart-count-badge").forEach((el) => {
    el.textContent = count;
  });
}

function findProductById(id) {
  return LIORA_PRODUCTS.find((p) => p.id === id) || LIORA_PRODUCTS[0];
}

function addToCartById(productId, selectedSize, qty) {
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

  saveCart(cart);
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
          <button class="btn-card" type="button" onclick="addToCartById('${p.id}', '${defaultSize}', 1)">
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
            <button type="button" class="button button-dark" onclick="addDetailToCart()">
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

function addDetailToCart() {
  if (!detailState.product) return;
  addToCartById(detailState.product.id, detailState.selectedSize, detailState.qty);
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
  renderCart();
}

function applyPromoCode() {
  const input = document.getElementById("promo-input");
  const msgEl = document.getElementById("promo-feedback");
  if (!input) return;
  const code = input.value.trim().toUpperCase().replace(/\s+/g, " ");
  if (code === LIORA_CONFIG.winterPromoCode) {
    cartState.promoApplied = true;
    localStorage.setItem("liora-promo", LIORA_CONFIG.winterPromoCode);
    if (msgEl) msgEl.textContent = t("promo_applied");
  } else if (code === LIORA_CONFIG.freeDhakaPromoCode) {
    cartState.freeDhakaApplied = true;
    localStorage.setItem("liora-free-dhaka", LIORA_CONFIG.freeDhakaPromoCode);
    if (msgEl) {
      msgEl.textContent =
        cartState.zone === "insideDhaka" ? t("promo_dhaka_applied") : t("promo_dhaka_outside");
    }
  } else {
    if (msgEl) msgEl.textContent = t("promo_invalid");
  }
  renderCart();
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
  const promoFeedback = document.getElementById("promo-feedback");
  if (promoInput && !promoInput.value) {
    if (cartState.freeDhakaApplied) {
      promoInput.value = "Kacher Manush";
      if (promoFeedback) {
        promoFeedback.textContent =
          cartState.zone === "insideDhaka" ? t("promo_dhaka_applied") : t("promo_dhaka_outside");
      }
    } else if (cartState.promoApplied) {
      promoInput.value = LIORA_CONFIG.winterPromoCode;
      if (promoFeedback) promoFeedback.textContent = t("promo_applied");
    }
  }
}

function submitCODWhatsAppOrder(event) {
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
  const zoneLabel = cartState.zone === "insideDhaka" ? "Inside Dhaka" : "Outside Dhaka";
  const payLabel = "Direct Checkout — Cash on Delivery (COD)";

  const itemsText = cart
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (Size: ${item.size || "Standard"}) × ${item.qty} = ${formatPrice(
          item.price * item.qty
        )}`
    )
    .join("\n");

  const fullMessage =
    `*NEW LIORA DIRECT ORDER*\n` +
    `*Order Code:* ${orderRef}\n\n` +
    `*Items:*\n${itemsText}\n\n` +
    `Subtotal: ${formatPrice(subtotal)}\n` +
    (discount > 0 ? `Winter Sale (WINTER20): -${formatPrice(discount)}\n` : "") +
    `Delivery (${zoneLabel}): ${freeDhaka ? "FREE (Coupon: Kacher Manush)" : formatPrice(delivery)}\n` +
    `*Grand Total: ${formatPrice(total)}*\n\n` +
    `*Customer Details:*\n` +
    `Name: ${name}\n` +
    `Phone: ${phone}\n` +
    `Address: ${address}\n` +
    `Payment: ${payLabel}\n` +
    (note ? `Note: ${note}\n` : "");

  const wpUrl = `https://wa.me/${LIORA_CONFIG.whatsappNumber}?text=${encodeURIComponent(fullMessage)}`;
  window.open(wpUrl, "_blank", "noopener");

  const confirmModal = document.getElementById("order-confirm-modal");
  const confirmCode = document.getElementById("order-confirm-code");
  const confirmText = document.getElementById("order-confirm-summary");
  const confirmWpLink = document.getElementById("order-confirm-wp-link");
  if (confirmCode) {
    confirmCode.textContent = orderRef;
  }
  if (confirmModal && confirmText && confirmWpLink) {
    confirmText.textContent = fullMessage;
    confirmWpLink.href = wpUrl;
    confirmModal.classList.add("open");
  }
}

function copyOrderSummary() {
  const el = document.getElementById("order-confirm-summary");
  if (!el) return;
  navigator.clipboard.writeText(el.textContent).then(() => {
    showToast("Order summary copied!");
  });
}

/* ==========================================================================
   Bootstrap on Page Load
   ========================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  initOfferSnow();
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
