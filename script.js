/* LIORA updates. Load AFTER script.js on every page. */
(function () {
  // To use a logo image, put its path here, e.g. "assets/liora-logo.png"
  const LOGO_SRC = "";

  const css = `
    .wordmark{font-size:clamp(20px,3.4vw,32px)}
    .wordmark span{font-size:clamp(8px,1.1vw,10px);letter-spacing:.24em;margin-top:6px}
    .wordmark img{height:clamp(36px,6vw,56px);width:auto}
    #order-summary{margin:0;overflow-wrap:anywhere}
    #order-summary h3{font-family:"Playfair Display","Noto Serif Bengali",serif;color:var(--brown);margin:0 0 8px}
    #order-summary pre{white-space:pre-wrap;font:13px/1.7 "DM Sans","Noto Sans Bengali",sans-serif;background:var(--cream);padding:14px}
    #order-summary .button,#order-summary .btn-whatsapp{display:block;width:100%;margin-top:10px;text-align:center}
  `;
  document.head.appendChild(document.createElement("style")).textContent = css;

  // Header logo
  const mark = document.querySelector(".site-header .wordmark");
  if (mark) {
    mark.setAttribute("aria-label", "Liora by Mehjabin, home");
    mark.innerHTML = LOGO_SRC
      ? `<img src="${LOGO_SRC}" alt="Liora by Mehjabin">`
      : "LIORA<span>by Mehjabin</span>";
  }

  // Checkout name example
  const nameInput = document.getElementById("cust-name");
  if (nameInput) nameInput.placeholder = "e.g. Miss Mehjabin";

  const form = document.querySelector(".checkout-form");
  if (!form) return;

  function resetSummary() {
    const box = document.getElementById("order-summary");
    if (box) box.remove();
    form.hidden = false;
    form.style.display = "";
  }

  // If the cart changes, the old summary is out of date
  const originalRenderCart = window.renderCart;
  window.renderCart = function () {
    resetSummary();
    originalRenderCart();
  };

  // Replaces the WhatsApp redirect in script.js
  window.submitCODWhatsAppOrder = function (event) {
    event.preventDefault();
    const bn = getLang() === "bn";
    const cart = getCart();
    if (!cart.length) return alert(t("cart_empty"));

    const value = (id) => document.getElementById(id).value.trim();
    const name = value("cust-name"), phone = value("cust-phone"),
      address = value("cust-address"), note = value("cust-note");
    if (!name || !phone || !address) {
      return alert(bn ? "নাম, মোবাইল নম্বর ও ঠিকানা লিখুন।" : "Please enter your name, mobile number and address.");
    }

    const totals = calculateCartTotals();
    const code = "LIORA-" + Date.now().toString().slice(-6);
    const text = [
      "Order code: " + code,
      "",
      ...cart.map((i, n) => `${n + 1}. ${i.name} (Size: ${i.size}) × ${i.qty} = ${formatPrice(i.price * i.qty)}`),
      "",
      "Subtotal: " + formatPrice(totals.subtotal),
      "Discount: " + formatPrice(totals.discount),
      "Delivery: " + (totals.freeDhaka ? "FREE" : formatPrice(totals.delivery)),
      "Total: " + formatPrice(totals.total),
      "",
      "Name: " + name,
      "Phone: " + phone,
      "Area: " + (cartState.zone === "insideDhaka" ? "Inside Dhaka" : "Outside Dhaka"),
      "Address: " + address,
      ...(note ? ["Note: " + note] : []),
      "Payment: Cash on Delivery"
    ].join("\n");

    const box = document.createElement("div");
    box.id = "order-summary";
    box.setAttribute("role", "status");
    box.innerHTML = `
      <h3>${bn ? "আপনার অর্ডার সারাংশ" : "Your order summary"}</h3>
      <p>${bn ? "অর্ডারটি এখনো পাঠানো হয়নি। নিশ্চিত করতে নিচের বাটন দিয়ে হোয়াটসঅ্যাপে পাঠান।" : "Your order has not been sent yet. Send it on WhatsApp to place it."}</p>
      <pre></pre>
      <a class="btn-whatsapp" target="_blank" rel="noopener">${bn ? "হোয়াটসঅ্যাপে অর্ডার পাঠান" : "Send order on WhatsApp"}</a>
      <button type="button" class="button button-outline">${bn ? "তথ্য পরিবর্তন করুন" : "Edit details"}</button>`;
    box.querySelector("pre").textContent = text; // textContent keeps typed input safe
    box.querySelector("a").href =
      `https://wa.me/${LIORA_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
    box.querySelector("button").onclick = resetSummary;

    form.style.display = "none";
    form.after(box);
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };
})();
