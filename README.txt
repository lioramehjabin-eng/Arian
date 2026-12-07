LIORA Website — Quick Guide & How to Upload Your Products
===========================================================

1. PREVIEW THE WEBSITE:
   - Open `index.html` in Chrome, Edge, Safari, or any mobile browser.
   - Included pages:
     * `index.html`    — Home (Snow Winter Sale 20% bar, Hero, Shop by Category, Featured, Story)
     * `category.html` — Full Shop with Search, Category tabs, Price/Size Filters & Sort
     * `product.html`  — Dedicated Product Detail page with Multi-Photo Gallery & Size Guide
     * `cart.html`     — Shopping Cart with +/- Quantity, WINTER20 Promo, Delivery & COD/WhatsApp Order
     * `about.html`    — Our Story page

2. HOW TO UPLOAD YOUR OWN PRODUCTS & MULTIPLE PHOTOS:
   - Step A: Copy all your product photos into `assets/products/`.
   - Step B: Open `products-data.js` in any text editor (Notepad, VS Code, etc.).
   - Step C: Add a new item inside `LIORA_PRODUCTS` using this template:

     {
       id: "my-new-churi",
       category: "Churi", // or "Accessories"
       name: "Product Name",
       nameBn: "বাংলা নাম",
       price: 550,
       originalPrice: 688, // optional strikethrough price
       images: [
         "assets/products/photo-1.jpg",
         "assets/products/photo-2.jpg",
         "assets/products/photo-3.jpg"
       ],
       sizes: ["2.2", "2.4", "2.6", "2.8"], // or ["Standard"] for Accessories
       color: "Maroon & Gold",
       colorBn: "মেরুন ও সোনালি",
       material: "Silk thread & stone work",
       materialBn: "সিল্ক সুতা ও পাথরের কাজ",
       badge: "New",
       badgeBn: "নতুন",
       featured: true,
       inStock: true,
       description: "Short English description.",
       descriptionBn: "সংক্ষিপ্ত বাংলা বিবরণ।",
       care: "Keep dry and store in box.",
       careBn: "শুকনো স্থানে সংরক্ষণ করুন।"
     }

3. STORE SETTINGS (`LIORA_CONFIG` inside `products-data.js`):
   - WhatsApp: `8801632301951`
   - Instagram: `https://www.instagram.com/liorabymehjabin?hvrq=czBsbXBpdWl6Z3Y4`
   - Winter Sale Promo Code: `WINTER20` (20% off)
   - Delivery Charges: Inside Dhaka `৳ 70`, Outside Dhaka `৳ 130` (editable anytime)
