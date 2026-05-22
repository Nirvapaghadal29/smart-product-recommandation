/**
 * data.js — Sample Product Dataset & User Store
 * All data is stored in localStorage so it persists across page refreshes.
 * No backend or database required — runs 100% in the browser.
 */

// ============================================================
// SAMPLE PRODUCTS
// ============================================================
const SAMPLE_PRODUCTS = [
  // Electronics
  { id: 1, name: "Galaxy Ultra Pro S24", category: "Electronics", price: 89999, rating: 4.8, emoji: "📱", description: "Flagship Android smartphone with 200MP camera, 12GB RAM, and 5000mAh battery. Perfect for photography enthusiasts and power users.", keywords: ["smartphone", "android", "camera", "premium", "5g"], createdAt: "2024-01-10" },
  { id: 2, name: "AirBuds Pro Max", category: "Electronics", price: 24999, emoji: "🎧", rating: 4.7, description: "True wireless earbuds with active noise cancellation, 30hr battery life, and studio-quality audio.", keywords: ["wireless", "earbuds", "noise cancelling", "audio", "bluetooth"], createdAt: "2024-02-01" },
  { id: 3, name: "UltraBook 15 Pro", category: "Electronics", price: 119999, emoji: "💻", rating: 4.9, description: "Ultra-thin laptop with Intel i9, 32GB RAM, 1TB SSD, and OLED display. Built for professionals.", keywords: ["laptop", "ultrabook", "intel", "oled", "professional"], createdAt: "2024-01-20" },
  { id: 4, name: "SmartWatch Series 9", category: "Electronics", price: 34999, emoji: "⌚", rating: 4.6, description: "Advanced smartwatch with ECG monitoring, GPS, 18-day battery and 100+ workout modes.", keywords: ["smartwatch", "fitness", "health", "gps", "waterproof"], createdAt: "2024-03-05" },
  { id: 5, name: "4K OLED TV 65\"", category: "Electronics", price: 159999, emoji: "📺", rating: 4.8, description: "65-inch OLED TV with 120Hz refresh rate, Dolby Vision, and built-in smart streaming.", keywords: ["tv", "oled", "4k", "dolby", "smart tv"], createdAt: "2024-01-15" },
  { id: 6, name: "Mechanical Gaming Keyboard", category: "Electronics", price: 8999, emoji: "⌨️", rating: 4.5, description: "RGB mechanical keyboard with Cherry MX switches, anti-ghosting, and aluminum body.", keywords: ["gaming", "keyboard", "rgb", "mechanical", "cherry mx"], createdAt: "2024-02-18" },
  { id: 7, name: "Wireless Gaming Mouse", category: "Electronics", price: 5999, emoji: "🖱️", rating: 4.4, description: "Ergonomic wireless gaming mouse with 25000 DPI sensor, 70hr battery, and 11 programmable buttons.", keywords: ["gaming", "mouse", "wireless", "ergonomic", "rgb"], createdAt: "2024-02-20" },
  { id: 8, name: "Portable SSD 2TB", category: "Electronics", price: 12999, emoji: "💾", rating: 4.7, description: "2TB external SSD with USB 3.2 Gen 2, shock-resistant, up to 2000MB/s transfer speed.", keywords: ["storage", "ssd", "portable", "backup", "usb"], createdAt: "2024-03-12" },
  { id: 9, name: "DSLR Camera Bundle", category: "Electronics", price: 74999, emoji: "📷", rating: 4.9, description: "24MP DSLR camera with 18-55mm and 70-300mm lenses, perfect for beginners and pros alike.", keywords: ["camera", "dslr", "photography", "lens", "canon"], createdAt: "2024-01-08" },
  { id: 10, name: "Bluetooth Speaker XL", category: "Electronics", price: 6999, emoji: "🔊", rating: 4.6, description: "360° surround sound portable speaker, IPX7 waterproof, 24hr battery, party mode with LED lights.", keywords: ["speaker", "bluetooth", "waterproof", "portable", "bass"], createdAt: "2024-02-25" },

  // Fashion
  { id: 11, name: "Premium Leather Jacket", category: "Fashion", price: 12999, emoji: "🧥", rating: 4.7, description: "Genuine leather biker jacket with YKK zippers, quilted lining, and slim-fit design.", keywords: ["leather", "jacket", "biker", "premium", "slim fit"], createdAt: "2024-01-25" },
  { id: 12, name: "Classic White Sneakers", category: "Fashion", price: 3999, emoji: "👟", rating: 4.5, description: "Minimalist leather sneakers with memory foam insole and sustainable rubber outsole.", keywords: ["sneakers", "white", "minimalist", "leather", "comfortable"], createdAt: "2024-02-10" },
  { id: 13, name: "Silk Evening Dress", category: "Fashion", price: 8999, emoji: "👗", rating: 4.8, description: "Luxurious 100% silk evening dress with hand-embroidered details. Available in 6 colors.", keywords: ["dress", "silk", "evening", "luxury", "embroidered"], createdAt: "2024-03-01" },
  { id: 14, name: "Aviator Sunglasses", category: "Fashion", price: 2499, emoji: "🕶️", rating: 4.4, description: "Classic aviator sunglasses with polarized lenses, UV400 protection, and gold-tone frame.", keywords: ["sunglasses", "aviator", "polarized", "uv protection", "classic"], createdAt: "2024-02-28" },
  { id: 15, name: "Canvas Backpack 30L", category: "Fashion", price: 2999, emoji: "🎒", rating: 4.6, description: "Durable waxed canvas backpack with laptop sleeve, 30L capacity, and vintage styling.", keywords: ["backpack", "canvas", "vintage", "laptop", "travel"], createdAt: "2024-01-30" },
  { id: 16, name: "Luxury Watch — Gold", category: "Fashion", price: 45999, emoji: "🕰️", rating: 4.9, description: "Swiss automatic movement, sapphire crystal glass, 50m water resistance. Timeless elegance.", keywords: ["watch", "gold", "luxury", "swiss", "automatic"], createdAt: "2024-01-05" },

  // Home & Kitchen
  { id: 17, name: "Espresso Machine Pro", category: "Home & Kitchen", price: 29999, emoji: "☕", rating: 4.8, description: "15-bar pressure espresso machine with built-in grinder, milk frother, and digital display.", keywords: ["coffee", "espresso", "machine", "grinder", "kitchen"], createdAt: "2024-02-05" },
  { id: 18, name: "Air Fryer XL 6L", category: "Home & Kitchen", price: 7499, emoji: "🍟", rating: 4.7, description: "6-litre digital air fryer with 12 preset modes, non-stick basket, and 1800W motor.", keywords: ["air fryer", "cooking", "healthy", "digital", "kitchen"], createdAt: "2024-01-18" },
  { id: 19, name: "Robot Vacuum Pro", category: "Home & Kitchen", price: 24999, emoji: "🤖", rating: 4.6, description: "Smart robot vacuum with LiDAR mapping, auto-empty base, 180min runtime, and app control.", keywords: ["vacuum", "robot", "smart", "lidar", "cleaning"], createdAt: "2024-02-15" },
  { id: 20, name: "Bamboo Bed Sheet Set", category: "Home & Kitchen", price: 4499, emoji: "🛏️", rating: 4.8, description: "100% organic bamboo 4-piece bed sheet set. Ultra-soft, temperature-regulating, and hypoallergenic.", keywords: ["bamboo", "bedsheet", "organic", "soft", "bedroom"], createdAt: "2024-03-08" },
  { id: 21, name: "Cast Iron Cookware Set", category: "Home & Kitchen", price: 8999, emoji: "🍳", rating: 4.9, description: "Pre-seasoned cast iron skillet set (10\"/12\"/Dutch Oven). Lifetime warranty included.", keywords: ["cast iron", "cookware", "skillet", "kitchen", "cooking"], createdAt: "2024-01-22" },
  { id: 22, name: "Smart LED Light Strips", category: "Home & Kitchen", price: 1999, emoji: "💡", rating: 4.5, description: "5-meter RGB smart LED strips, voice control, 16 million colors, works with Alexa/Google.", keywords: ["led", "smart home", "rgb", "alexa", "ambience"], createdAt: "2024-02-22" },

  // Books
  { id: 23, name: "Atomic Habits", category: "Books", price: 699, emoji: "📗", rating: 4.9, description: "James Clear's revolutionary guide to building good habits and breaking bad ones. Bestseller.", keywords: ["habits", "self help", "productivity", "james clear", "bestseller"], createdAt: "2024-01-01" },
  { id: 24, name: "The Psychology of Money", category: "Books", price: 499, emoji: "📘", rating: 4.8, description: "Morgan Housel's timeless lessons on wealth, greed, and happiness. A must-read for investors.", keywords: ["finance", "money", "investing", "psychology", "wealth"], createdAt: "2024-01-02" },
  { id: 25, name: "Deep Work", category: "Books", price: 599, emoji: "📙", rating: 4.7, description: "Cal Newport's guide to focused success in a distracted world. Essential for knowledge workers.", keywords: ["productivity", "focus", "work", "cal newport", "deep work"], createdAt: "2024-01-03" },
  { id: 26, name: "Zero to One", category: "Books", price: 449, emoji: "📕", rating: 4.6, description: "Peter Thiel's notes on startups and how to build the future. Recommended for entrepreneurs.", keywords: ["startup", "entrepreneurship", "thiel", "innovation", "business"], createdAt: "2024-01-04" },

  // Sports
  { id: 27, name: "Yoga Mat Premium", category: "Sports", price: 2499, emoji: "🧘", rating: 4.7, description: "6mm thick non-slip TPE yoga mat with alignment lines, carry strap, and eco-friendly materials.", keywords: ["yoga", "fitness", "mat", "eco", "exercise"], createdAt: "2024-02-08" },
  { id: 28, name: "Resistance Band Set", category: "Sports", price: 1299, emoji: "💪", rating: 4.6, description: "5-band progressive resistance set (5–50lbs) with handles, ankle straps, and door anchor.", keywords: ["resistance bands", "fitness", "workout", "strength", "home gym"], createdAt: "2024-02-09" },
  { id: 29, name: "Smart Jump Rope", category: "Sports", price: 1999, emoji: "🪢", rating: 4.4, description: "Digital jump rope with calorie counter, jump counter, Bluetooth app sync, and adjustable cable.", keywords: ["jump rope", "cardio", "smart", "fitness", "app"], createdAt: "2024-03-15" },
  { id: 30, name: "Treadmill Foldable Pro", category: "Sports", price: 34999, emoji: "🏃", rating: 4.8, description: "Foldable motorized treadmill, 0-20km/h, incline adjust, 22\" touchscreen, and heart rate monitor.", keywords: ["treadmill", "running", "cardio", "foldable", "home gym"], createdAt: "2024-01-28" },

  // Beauty
  { id: 31, name: "Vitamin C Serum 30ml", category: "Beauty", price: 1499, emoji: "✨", rating: 4.8, description: "20% Vitamin C serum with hyaluronic acid and ferulic acid. Brightens skin and reduces dark spots.", keywords: ["vitamin c", "serum", "skincare", "brightening", "anti-aging"], createdAt: "2024-02-12" },
  { id: 32, name: "Rosehip Face Oil", category: "Beauty", price: 999, emoji: "🌹", rating: 4.7, description: "100% pure rosehip oil, cold-pressed. Rich in Omega 3, 6, 9 and natural retinol.", keywords: ["rosehip", "face oil", "natural", "skincare", "dry skin"], createdAt: "2024-02-13" },
  { id: 33, name: "Perfume Collection Set", category: "Beauty", price: 3999, emoji: "🌸", rating: 4.9, description: "Set of 5 miniature luxury fragrances. Includes Oud, Rose, Jasmine, Musk, and Amber.", keywords: ["perfume", "fragrance", "luxury", "oud", "collection"], createdAt: "2024-01-14" },
  { id: 34, name: "Hair Care Routine Kit", category: "Beauty", price: 2299, emoji: "💆", rating: 4.6, description: "Complete hair care kit with sulfate-free shampoo, conditioner, hair mask, and serum.", keywords: ["hair care", "shampoo", "conditioner", "natural", "sulfate free"], createdAt: "2024-03-10" },
];

// ============================================================
// DATA STORE — localStorage wrapper
// ============================================================
const Store = {
  // Products
  getProducts() {
    const saved = localStorage.getItem('sai_products');
    if (!saved) {
      localStorage.setItem('sai_products', JSON.stringify(SAMPLE_PRODUCTS));
      return SAMPLE_PRODUCTS;
    }
    return JSON.parse(saved);
  },
  saveProducts(products) {
    localStorage.setItem('sai_products', JSON.stringify(products));
  },

  // Users
  getUsers() {
    const saved = localStorage.getItem('sai_users');
    if (!saved) {
      const defaults = [
        { id: 1, name: "Demo User", email: "user@demo.com", passwordHash: "demo123", role: "user", interests: ["Electronics", "Books"], createdAt: "2024-01-01" },
        { id: 2, name: "Admin", email: "admin@demo.com", passwordHash: "admin123", role: "admin", interests: [], createdAt: "2024-01-01" }
      ];
      localStorage.setItem('sai_users', JSON.stringify(defaults));
      return defaults;
    }
    return JSON.parse(saved);
  },
  saveUsers(users) {
    localStorage.setItem('sai_users', JSON.stringify(users));
  },

  // Current session
  getCurrentUser() {
    const saved = localStorage.getItem('sai_currentUser');
    return saved ? JSON.parse(saved) : null;
  },
  setCurrentUser(user) {
    if (user) localStorage.setItem('sai_currentUser', JSON.stringify(user));
    else localStorage.removeItem('sai_currentUser');
  },

  // Cart
  getCart() {
    const saved = localStorage.getItem('sai_cart');
    return saved ? JSON.parse(saved) : [];
  },
  saveCart(cart) {
    localStorage.setItem('sai_cart', JSON.stringify(cart));
  },

  // Orders
  getOrders() {
    const saved = localStorage.getItem('sai_orders');
    return saved ? JSON.parse(saved) : [];
  },
  saveOrders(orders) {
    localStorage.setItem('sai_orders', JSON.stringify(orders));
  },

  // User history (views, clicks, searches)
  getHistory(userId) {
    const saved = localStorage.getItem(`sai_history_${userId}`);
    return saved ? JSON.parse(saved) : { viewed: [], searches: [], purchases: [] };
  },
  saveHistory(userId, history) {
    localStorage.setItem(`sai_history_${userId}`, JSON.stringify(history));
  },

  // Track product view
  trackView(productId) {
    const user = Store.getCurrentUser();
    if (!user) return;
    const history = Store.getHistory(user.id);
    if (!history.viewed.includes(productId)) {
      history.viewed.unshift(productId);
      if (history.viewed.length > 20) history.viewed.pop();
    } else {
      // Move to front
      history.viewed = [productId, ...history.viewed.filter(id => id !== productId)];
    }
    Store.saveHistory(user.id, history);
  },

  // Track search
  trackSearch(query) {
    const user = Store.getCurrentUser();
    if (!user || !query.trim()) return;
    const history = Store.getHistory(user.id);
    if (!history.searches.includes(query)) {
      history.searches.unshift(query);
      if (history.searches.length > 10) history.searches.pop();
    }
    Store.saveHistory(user.id, history);
  }
};
