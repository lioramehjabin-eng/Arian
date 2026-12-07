/* ==========================================================================
   LIORA — Product Catalog & Store Configuration
   --------------------------------------------------------------------------
   HOW TO ADD YOUR OWN PRODUCTS & MULTIPLE PHOTOS:
   1. Put your image files inside: assets/products/
   2. Copy one of the product objects below inside LIORA_PRODUCTS
   3. Set a unique "id", update "name", "price", and add as many photo paths
      as you like inside the "images" array!
   ========================================================================== */

const LIORA_CONFIG = {
  brandName: "LIORA",
  whatsappNumber: "8801632301951",
  whatsappDisplay: "01632301951",
  whatsappSecondaryNumber: "8801342823500",
  whatsappSecondaryDisplay: "01342823500",
  instagramUrl: "https://www.instagram.com/liorabymehjabin?hvrq=czBsbXBpdWl6Z3Y4",
  instagramHandle: "@liorabymehjabin",
  facebookUrl: "https://www.facebook.com/",
  winterPromoCode: "WINTER20",
  winterDiscountRate: 0.2,
  freeDhakaPromoCode: "KACHER MANUSH",
  deliveryCharges: {
    insideDhaka: 70,
    outsideDhaka: 130
  }
};

const LIORA_PRODUCTS = [
  {
    id: "nilanjona",
    category: "Churi",
    name: "Nilanjona",
    nameBn: "নীলাঞ্জনা",
    price: 550,
    originalPrice: 688,
    images: [
      "assets/products/nilanjona-blue.png",
      "assets/products/nilanjona-blue-2.jpg"
    ],
    sizes: ["2.2", "2.4", "2.6", "2.8"],
    color: "Royal Blue & Gold",
    colorBn: "রয়্যাল নীল ও সোনালি",
    material: "Silk thread, gold stone & mirror work",
    materialBn: "সিল্ক সুতা, গোল্ড স্টোন ও মিরর ওয়ার্ক",
    badge: "Bestseller",
    badgeBn: "জনপ্রিয়",
    featured: true,
    inStock: true,
    description: "Royal blue silk thread bangles with elegant gold stone and mirror work.",
    descriptionBn: "রয়্যাল নীল সিল্ক সুতার চুড়ি, সোনালি পাথর ও নিখুঁত মিররের কারুকাজ।",
    care: "Keep away from water and direct perfume. Store in a dry box.",
    careBn: "পানি ও পারফিউম থেকে দূরে রাখুন এবং শুকনো বক্সে সংরক্ষণ করুন।"
  },
  {
    id: "roktimbala",
    category: "Churi",
    name: "RoktimBala",
    nameBn: "রক্তিমবালা",
    price: 600,
    originalPrice: 750,
    images: [
      "assets/products/roktimbala-orange.png",
      "assets/products/roktimbala-orange-2.jpg"
    ],
    sizes: ["2.2", "2.4", "2.6", "2.8"],
    color: "Festive Orange & Pearl",
    colorBn: "উৎসবের কমলা ও মুক্তা",
    material: "Silk thread, pearls, kundan & mirror work",
    materialBn: "সিল্ক সুতা, মুক্তা, কুন্দন ও মিরর ওয়ার্ক",
    badge: "Winter 20%",
    badgeBn: "শীতকালীন ২০%",
    featured: true,
    inStock: true,
    description: "Vibrant orange silk thread bangles adorned with pearls, kundan and mirror work.",
    descriptionBn: "উজ্জ্বল কমলা সিল্ক সুতার চুড়ি, মুক্তা, কুন্দন ও মিরর ডিজাইনে সজ্জিত।",
    care: "Wipe gently with a soft dry cloth after wearing.",
    careBn: "ব্যবহারের পর নরম শুকনো কাপড় দিয়ে আলতো করে মুছে রাখুন।"
  },
  {
    id: "mrittikanjona",
    category: "Churi",
    name: "Mrittikanjona",
    nameBn: "মৃত্তিকাঞ্জনা",
    price: 500,
    originalPrice: 625,
    images: [
      "assets/products/mrittikanjona-maroon.png",
      "assets/products/mrittikanjona-maroon-2.jpg"
    ],
    sizes: ["2.4", "2.6", "2.8"],
    color: "Deep Maroon & Ivory Pearl",
    colorBn: "গাঢ় মেরুন ও আইভরি মুক্তা",
    material: "Handcrafted yarn & pearl accents",
    materialBn: "হাতে বোনা সুতা ও মুক্তার কাজ",
    badge: "Handcrafted",
    badgeBn: "হস্তনির্মিত",
    featured: true,
    inStock: true,
    description: "Handcrafted maroon yarn and pearl-accented silk bangles.",
    descriptionBn: "গাঢ় মেরুন সুতা ও মুক্তার ছোঁয়ায় হাতে তৈরি ঐতিহ্যবাহী চুড়ি।",
    care: "Store separately in pouch or box to protect pearl detailing.",
    careBn: "মুক্তার কাজ সুরক্ষিত রাখতে আলাদা পাউচ বা বক্সে রাখুন।"
  },
  {
    id: "chondra",
    category: "Churi",
    name: "Chondra",
    nameBn: "চন্দ্রা",
    price: 550,
    originalPrice: 688,
    images: [
      "assets/products/chondra-ivory.png",
      "assets/products/chondra-ivory-2.jpg"
    ],
    sizes: ["2.2", "2.4", "2.6", "2.8"],
    color: "Ivory & Antique Gold",
    colorBn: "আইভরি ও অ্যান্টিক গোল্ড",
    material: "Ivory silk thread, gold kundan & mirror",
    materialBn: "আইভরি সিল্ক সুতা, গোল্ড কুন্দন ও মিরর",
    badge: "Signature",
    badgeBn: "সিগনেচার",
    featured: true,
    inStock: true,
    description: "Ivory silk thread bangles with exquisite gold kundan and mirror embellishments.",
    descriptionBn: "আইভরি রঙের সিল্ক চুড়ি, সোনালি কুন্দন ও আয়নার সূক্ষ্ম কারুকাজে গড়া।",
    care: "Avoid moisture and store flat away from sharp objects.",
    careBn: "আর্দ্রতা এড়িয়ে চলুন এবং ধারালো কিছু থেকে দূরে রাখুন।"
  },
  {
    id: "anuradha",
    category: "Churi",
    name: "Anuradha",
    nameBn: "অনুরাধা",
    price: 600,
    originalPrice: 750,
    images: [
      "assets/products/anuradha-black-red.png",
      "assets/products/anuradha-black-red-2.jpg"
    ],
    sizes: ["2.2", "2.4", "2.6", "2.8"],
    color: "Black & Brick Red",
    colorBn: "কালো ও ইট-লাল",
    material: "Handcrafted fabric, mirror work & stones",
    materialBn: "হস্তনির্মিত কাপড়, মিরর ও পাথর",
    badge: "Limited",
    badgeBn: "লিমিটেড",
    featured: true,
    inStock: true,
    description: "Handcrafted black and dark brick-red fabric bangles with mirror work and stone accents.",
    descriptionBn: "কালো ও ইট-লাল ফ্যাব্রিকের চুড়ি, মিরর ও পাথরের অসাধারণ সমন্বয়।",
    care: "Keep dry and avoid friction with rough surfaces.",
    careBn: "শুকনো স্থানে রাখুন ও রুক্ষ ঘর্ষণ থেকে বাঁচিয়ে রাখুন।"
  },
  {
    id: "sourobala",
    category: "Churi",
    name: "Sourobala",
    nameBn: "সৌরবালা",
    price: 400,
    originalPrice: 500,
    images: [
      "assets/products/sourobala-black.png",
      "assets/products/sourobala-black-2.jpg"
    ],
    sizes: ["2.4", "2.6", "2.8"],
    color: "Charcoal Black & Gold",
    colorBn: "কালো ও সোনালি",
    material: "Hand-painted black bangles",
    materialBn: "হ্যান্ড-পেইন্টেড কালো চুড়ি",
    badge: "Everyday",
    badgeBn: "প্রতিদিনের সাজ",
    featured: true,
    inStock: true,
    description: "Handcrafted black bangles with hand-painted sun motifs.",
    descriptionBn: "হাতে আঁকা সূর্য নকশার নান্দনিক কালো চুড়ি।",
    care: "Do not scrub painted motifs; wipe lightly with dry tissue.",
    careBn: "হাতে আঁকা অংশে ঘষবেন না; শুকনো টিস্যু দিয়ে হালকা মুছুন।"
  },
  {
    id: "red-crochet-waist-bandana",
    category: "Accessories",
    name: "Red Crochet Waist Bandana",
    nameBn: "লাল ক্রোশে ওয়েস্ট ব্যান্ডানা",
    price: 500,
    originalPrice: 625,
    images: [
      "assets/products/red-crochet-waist-bandana.jpg",
      "assets/products/red-crochet-waist-bandana-2.jpg"
    ],
    sizes: ["Standard"],
    color: "Deep Red & Ivory Trim",
    colorBn: "গাঢ় লাল ও আইভরি পাড়",
    material: "Handcrafted crochet yarn with scalloped ivory edge",
    materialBn: "হস্তনির্মিত ক্রোশে সুতা ও আইভরি বর্ডার",
    badge: "New Arrival",
    badgeBn: "নতুন কালেকশন",
    featured: true,
    inStock: true,
    description: "Handcrafted deep red crochet waist bandana finished with a delicate ivory scalloped border.",
    descriptionBn: "হাতে বোনা গাঢ় লাল ক্রোশে ওয়েস্ট ব্যান্ডানা, আইভরি সাদা বর্ডারের নান্দনিক ছোঁয়ায় তৈরি।",
    care: "Hand wash gently in cold water if needed; air dry in shade.",
    careBn: "প্রয়োজনে ঠান্ডা পানিতে আলতো করে ধুয়ে ছায়ায় শুকিয়ে নিন।"
  },
  {
    id: "white-crochet-hair-bandana",
    category: "Accessories",
    name: "White Crochet Hair Bandana",
    nameBn: "সাদা ক্রোশে হেয়ার ব্যান্ডানা",
    price: 350,
    originalPrice: 438,
    images: [
      "assets/products/white-crochet-hair-bandana.jpg"
    ],
    sizes: ["Standard"],
    color: "Pure White & Crimson Flower",
    colorBn: "সাদা ও লাল ফুলের নকশা",
    material: "Soft handcrafted crochet yarn with floral pearl accent",
    materialBn: "নরম হাতে বোনা ক্রোশে সুতা ও মুক্তাসহ লাল ফুল",
    badge: "Value Pick",
    badgeBn: "সেরা পছন্দ",
    featured: true,
    inStock: true,
    description: "Soft white crochet hair bandana accented with a handcrafted crimson flower and pearl center.",
    descriptionBn: "নরম সাদা ক্রোশে হেয়ার ব্যান্ডানা, হাতে তৈরি লাল ফুল ও মুক্তার ছোঁয়ায় সজ্জিত।",
    care: "Store folded neatly away from moisture.",
    careBn: "ভালোভাবে ভাঁজ করে শুকনো স্থানে সংরক্ষণ করুন।"
  }
];
