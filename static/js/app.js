/**
 * app.js — Main Application Logic
 * Handles: routing, authentication, product display, cart, checkout,
 * user dashboard, admin dashboard, Razorpay simulation, and AI integration.
 */

// ============================================================
// STATE
// ============================================================
let currentPage = 'home';
let filteredProducts = [];
let currentRatingFilter = 0;
let currentCategoryFilter = null;

// ============================================================
// ROUTING — PAGE NAVIGATION
// ============================================================
function showPage(page) {
  // Hide all pages
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));

  // Show requested
  const el = document.getElementById(`page-${page}`);
  if (!el) return;
  el.classList.add('active');
  currentPage = page;

  // Update nav active link
  document.querySelectorAll('.nav-link').forEach(a => a.classList.remove('active'));
  const navLink = document.querySelector(`.nav-link[onclick="showPage('${page}')"]`);
  if (navLink) navLink.classList.add('active');

  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Page-specific init
  switch (page) {
    case 'home':        initHome(); break;
    case 'products':    initProducts(); break;
    case 'cart':        renderCart(); break;
    case 'checkout':    initCheckout(); break;
    case 'dashboard':   initDashboard(); break;
    case 'admin':       initAdmin(); break;
  }
}

// ============================================================
// AUTHENTICATION
// ============================================================
function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const pass  = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');

  if (!email || !pass) { errEl.textContent = 'Please fill in all fields.'; return; }

  const users = Store.getUsers();
  const user  = users.find(u => u.email === email && u.passwordHash === pass);

  if (!user) {
    errEl.textContent = 'Invalid email or password.';
    return;
  }

  Store.setCurrentUser(user);
  updateAuthUI(user);
  showToast(`Welcome back, ${user.name}! 👋`, 'success');
  showPage('home');
}

function register() {
  const name   = document.getElementById('regName').value.trim();
  const email  = document.getElementById('regEmail').value.trim();
  const pass   = document.getElementById('regPass').value;
  const pass2  = document.getElementById('regPass2').value;
  const errEl  = document.getElementById('regError');

  if (!name || !email || !pass) { errEl.textContent = 'Please fill all fields.'; return; }
  if (pass.length < 6) { errEl.textContent = 'Password must be at least 6 characters.'; return; }
  if (pass !== pass2) { errEl.textContent = 'Passwords do not match.'; return; }

  const users = Store.getUsers();
  if (users.find(u => u.email === email)) {
    errEl.textContent = 'Email already registered.'; return;
  }

  // Collect selected interests
  const selected = document.querySelectorAll('.chip.selected');
  const interests = Array.from(selected).map(c => c.textContent.replace(/^[^\s]+\s/, ''));

  const newUser = {
    id: Date.now(),
    name, email, passwordHash: pass,
    role: 'user', interests,
    createdAt: new Date().toISOString().slice(0, 10)
  };

  users.push(newUser);
  Store.saveUsers(users);
  Store.setCurrentUser(newUser);
  updateAuthUI(newUser);
  showToast(`Account created! Welcome, ${name}! 🎉`, 'success');
  showPage('home');
}

function logout() {
  Store.setCurrentUser(null);
  updateAuthUI(null);
  showToast('You have been logged out.', '');
  showPage('home');
}

function updateAuthUI(user) {
  const authBtns = document.getElementById('authButtons');
  const userMenu = document.getElementById('userMenu');
  const greeting = document.getElementById('userGreeting');
  const dashLink  = document.getElementById('dashLink');
  const adminLink = document.getElementById('adminLink');

  if (user) {
    authBtns.style.display = 'none';
    userMenu.style.display = 'flex';
    userMenu.style.alignItems = 'center';
    userMenu.style.gap = '12px';
    greeting.textContent = `Hi, ${user.name.split(' ')[0]}`;
    dashLink.style.display = 'inline';
    adminLink.style.display = user.role === 'admin' ? 'inline' : 'none';
  } else {
    authBtns.style.display = 'flex';
    userMenu.style.display = 'none';
    dashLink.style.display = 'none';
    adminLink.style.display = 'none';
  }
}

// ============================================================
// HOME PAGE
// ============================================================
function initHome() {
  const products = Store.getProducts();
  const user = Store.getCurrentUser();

  // Trending — top 8 by rating
  const trending = AI.getTopRated(products, 8);
  renderProductGrid('homeTrending', trending);

  // Personalized recommendations (if logged in)
  const recoSection = document.getElementById('homeRecoSection');
  if (user) {
    recoSection.style.display = 'block';
    const recos = AI.getPersonalizedRecommendations(user.id, products, 8);
    renderProductGrid('homeReco', recos);
  } else {
    recoSection.style.display = 'none';
  }
}

// ============================================================
// PRODUCTS PAGE
// ============================================================
function initProducts(catFilter) {
  const products = Store.getProducts();
  filteredProducts = [...products];

  if (catFilter) {
    currentCategoryFilter = catFilter;
    filteredProducts = products.filter(p => p.category === catFilter);
  }

  // Build category filter checkboxes
  const cats = [...new Set(products.map(p => p.category))];
  const catsEl = document.getElementById('categoryFilters');
  catsEl.innerHTML = cats.map(cat => `
    <label class="filter-option">
      <input type="checkbox" value="${cat}" onchange="applyFilters()"
        ${currentCategoryFilter === cat ? 'checked' : ''}/>
      ${cat}
    </label>
  `).join('');

  applyFilters();
}

function applyFilters() {
  const products = Store.getProducts();
  let filtered = [...products];

  // Category filter
  const checkedCats = Array.from(document.querySelectorAll('#categoryFilters input:checked')).map(i => i.value);
  if (checkedCats.length > 0) {
    filtered = filtered.filter(p => checkedCats.includes(p.category));
  }

  // Price filter
  const priceMax = parseInt(document.getElementById('priceRange').value);
  document.getElementById('priceVal').textContent = '₹' + priceMax.toLocaleString('en-IN');
  filtered = filtered.filter(p => p.price <= priceMax);

  // Rating filter
  filtered = filtered.filter(p => p.rating >= currentRatingFilter);

  // Search filter
  const searchQ = document.getElementById('productSearch').value.trim();
  if (searchQ) {
    filtered = AI.searchProducts(searchQ, filtered);
    Store.trackSearch(searchQ);
  }

  // Sort
  const sort = document.getElementById('sortBy').value;
  switch (sort) {
    case 'price-low':  filtered.sort((a,b) => a.price - b.price); break;
    case 'price-high': filtered.sort((a,b) => b.price - a.price); break;
    case 'rating':     filtered.sort((a,b) => b.rating - a.rating); break;
    case 'newest':     filtered.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
  }

  filteredProducts = filtered;
  document.getElementById('productCount').textContent = filtered.length;

  const grid = document.getElementById('productsGrid');
  const noRes = document.getElementById('noResults');

  if (filtered.length === 0) {
    grid.innerHTML = '';
    noRes.style.display = 'block';
  } else {
    noRes.style.display = 'none';
    renderProductGrid('productsGrid', filtered);
  }
}

function setRatingFilter(val) {
  currentRatingFilter = val;
  document.querySelectorAll('.star-btn').forEach(b => b.classList.remove('active'));
  event.target.classList.add('active');
  applyFilters();
}

function resetFilters() {
  currentRatingFilter = 0;
  currentCategoryFilter = null;
  document.getElementById('priceRange').value = 200000;
  document.getElementById('productSearch').value = '';
  document.getElementById('sortBy').value = 'default';
  document.querySelectorAll('#categoryFilters input').forEach(i => i.checked = false);
  document.querySelectorAll('.star-btn').forEach((b, i) => b.classList.toggle('active', i === 0));
  applyFilters();
}

function filterByCategory(cat) {
  currentCategoryFilter = cat;
  showPage('products');
  initProducts(cat);
}

function liveSearch(query) {
  if (currentPage === 'home' && query.length > 1) {
    showPage('products');
    document.getElementById('productSearch').value = query;
    initProducts();
  }
}

// ============================================================
// PRODUCT DETAIL PAGE
// ============================================================
function showProductDetail(productId) {
  const products = Store.getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;

  Store.trackView(productId);

  const container = document.getElementById('detailContainer');
  container.innerHTML = `
    <div class="detail-img">${product.emoji || '📦'}</div>
    <div class="detail-info">
      <div class="detail-cat">${product.category}</div>
      <h1 class="detail-title">${product.name}</h1>
      <div class="detail-rating">
        <span class="stars">${renderStars(product.rating)}</span>
        <span class="rating-num">${product.rating} / 5.0</span>
        <span style="color:var(--text3);font-size:0.8rem;">(${Math.floor(Math.random()*800+100)} reviews)</span>
      </div>
      <p class="detail-desc">${product.description}</p>
      <div class="detail-price">₹${product.price.toLocaleString('en-IN')}</div>
      <div class="detail-keywords">
        ${(product.keywords || []).map(k => `<span class="keyword-tag">#${k}</span>`).join('')}
      </div>
      <div class="detail-actions">
        <button class="btn-primary" onclick="addToCart(${product.id}); showPage('cart')">🛒 Add to Cart</button>
        <button class="btn-outline" onclick="addToCart(${product.id}); showToast('Added to cart! 🛒','success')">+ Add & Continue</button>
      </div>
      <div style="margin-top:16px;padding:16px;background:var(--surface2);border-radius:10px;font-size:0.85rem;color:var(--text2);">
        🚚 <strong>Free shipping</strong> on orders above ₹499 &nbsp;|&nbsp;
        ↩️ <strong>Easy returns</strong> within 30 days &nbsp;|&nbsp;
        🔒 <strong>Secure checkout</strong> via Razorpay
      </div>
    </div>
  `;

  // Similar products via AI
  const similar = AI.getSimilarProducts(product, products, 6);
  renderProductGrid('similarGrid', similar);

  showPage('detail');
}

// ============================================================
// PRODUCT CARD RENDERER
// ============================================================
function renderProductGrid(containerId, products) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (products.length === 0) {
    container.innerHTML = '<p class="muted" style="padding:24px">No products to show.</p>';
    return;
  }

  container.innerHTML = products.map(p => `
    <div class="product-card" onclick="showProductDetail(${p.id})">
      <div class="pc-img">
        ${p.rating >= 4.8 ? '<span class="pc-badge">⭐ Top Rated</span>' : ''}
        ${p.emoji || '📦'}
      </div>
      <div class="pc-body">
        <div class="pc-cat">${p.category}</div>
        <div class="pc-name">${p.name}</div>
        <div class="pc-desc">${p.description}</div>
        <div class="pc-rating">
          <span class="stars">${renderStars(p.rating)}</span>
          <span class="rating-num">${p.rating}</span>
        </div>
        <div class="pc-footer">
          <span class="pc-price">₹${p.price.toLocaleString('en-IN')}</span>
          <button class="pc-add" onclick="event.stopPropagation(); addToCart(${p.id}); showToast('Added to cart! 🛒', 'success')">Add to Cart</button>
        </div>
      </div>
    </div>
  `).join('');
}

function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

// ============================================================
// CART
// ============================================================
function addToCart(productId) {
  const products = Store.getProducts();
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const cart = Store.getCart();
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  Store.saveCart(cart);
  updateCartBadge();
}

function removeFromCart(productId) {
  const cart = Store.getCart().filter(i => i.id !== productId);
  Store.saveCart(cart);
  updateCartBadge();
  renderCart();
}

function updateQty(productId, delta) {
  const cart = Store.getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    Store.saveCart(cart.filter(i => i.id !== productId));
  } else {
    Store.saveCart(cart);
  }
  updateCartBadge();
  renderCart();
}

function updateCartBadge() {
  const cart = Store.getCart();
  const total = cart.reduce((s, i) => s + i.qty, 0);
  document.getElementById('cartBadge').textContent = total;
}

function renderCart() {
  const cart = Store.getCart();
  const itemsEl = document.getElementById('cartItems');
  const summaryEl = document.getElementById('cartSummary');
  const emptyEl = document.getElementById('emptyCart');

  if (cart.length === 0) {
    emptyEl.style.display = 'block';
    summaryEl.style.display = 'none';
    itemsEl.innerHTML = '';
    itemsEl.appendChild(emptyEl);
    return;
  }

  emptyEl.style.display = 'none';
  summaryEl.style.display = 'block';

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  itemsEl.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="ci-img">${item.emoji || '📦'}</div>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-cat">${item.category}</div>
        <div class="ci-price">₹${item.price.toLocaleString('en-IN')} × ${item.qty} = ₹${(item.price * item.qty).toLocaleString('en-IN')}</div>
      </div>
      <div class="qty-control">
        <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
      </div>
      <button class="ci-remove" onclick="removeFromCart(${item.id})" title="Remove">🗑</button>
    </div>
  `).join('');

  document.getElementById('cartSubtotal').textContent = '₹' + subtotal.toLocaleString('en-IN');
  document.getElementById('cartGst').textContent = '₹' + gst.toLocaleString('en-IN');
  document.getElementById('cartTotal').textContent = '₹' + total.toLocaleString('en-IN');
}

// ============================================================
// CHECKOUT
// ============================================================
function initCheckout() {
  const cart = Store.getCart();
  if (cart.length === 0) { showPage('cart'); return; }

  const user = Store.getCurrentUser();
  if (user) {
    document.getElementById('shipName').value = user.name;
    document.getElementById('shipEmail').value = user.email;
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  const itemsEl = document.getElementById('checkoutItems');
  itemsEl.innerHTML = cart.map(item => `
    <div class="co-item">
      <span>${item.emoji} ${item.name} ×${item.qty}</span>
      <span>₹${(item.price * item.qty).toLocaleString('en-IN')}</span>
    </div>
  `).join('');

  document.getElementById('coSubtotal').textContent = '₹' + subtotal.toLocaleString('en-IN');
  document.getElementById('coGst').textContent = '₹' + gst.toLocaleString('en-IN');
  document.getElementById('coTotal').textContent = '₹' + total.toLocaleString('en-IN');

  // Payment method toggle
  document.querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const note = document.getElementById('razorpayNote');
      note.style.display = radio.value === 'razorpay' ? 'block' : 'none';
    });
  });
}

function placeOrder() {
  const name = document.getElementById('shipName').value.trim();
  const email = document.getElementById('shipEmail').value.trim();
  const address = document.getElementById('shipAddress').value.trim();
  const city = document.getElementById('shipCity').value.trim();

  if (!name || !email || !address || !city) {
    showToast('Please fill in all shipping fields.', 'error'); return;
  }

  const cart = Store.getCart();
  if (cart.length === 0) { showPage('cart'); return; }

  const payMethod = document.querySelector('input[name="payment"]:checked').value;
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;

  // Simulate Razorpay payment flow
  if (payMethod === 'razorpay') {
    simulateRazorpay(total, () => finalizeOrder(cart, total, address, city, payMethod));
  } else {
    finalizeOrder(cart, total, address, city, payMethod);
  }
}

function simulateRazorpay(amount, callback) {
  // Create a simulated Razorpay modal
  const modal = document.createElement('div');
  modal.style.cssText = `
    position:fixed;inset:0;z-index:9999;
    background:rgba(0,0,0,0.7);display:flex;
    align-items:center;justify-content:center;
  `;
  modal.innerHTML = `
    <div style="background:#fff;border-radius:20px;padding:36px;width:380px;text-align:center;box-shadow:0 24px 80px rgba(0,0,0,0.3);">
      <div style="font-size:2rem;margin-bottom:8px;">💳</div>
      <div style="font-family:'Space Mono',monospace;font-size:0.75rem;color:#888;margin-bottom:4px;">POWERED BY</div>
      <div style="font-size:1.4rem;font-weight:800;color:#1a1a2e;margin-bottom:20px;">Razorpay</div>
      <div style="background:#f4f4f4;border-radius:10px;padding:14px;margin-bottom:20px;">
        <div style="font-size:0.82rem;color:#888;margin-bottom:4px;">Amount to Pay</div>
        <div style="font-family:'Space Mono',monospace;font-size:1.6rem;font-weight:700;color:#e8621a;">₹${amount.toLocaleString('en-IN')}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:20px;">
        <button id="rp-upi" style="padding:12px;border:2px solid #e0e0e0;border-radius:10px;background:#fff;cursor:pointer;font-size:0.95rem;font-weight:600;transition:all 0.2s;" 
          onmouseover="this.style.borderColor='#e8621a'" onmouseout="this.style.borderColor='#e0e0e0'">
          📱 UPI / Google Pay / PhonePe
        </button>
        <button id="rp-card" style="padding:12px;border:2px solid #e0e0e0;border-radius:10px;background:#fff;cursor:pointer;font-size:0.95rem;font-weight:600;transition:all 0.2s;"
          onmouseover="this.style.borderColor='#e8621a'" onmouseout="this.style.borderColor='#e0e0e0'">
          💳 Credit / Debit Card
        </button>
        <button id="rp-nb" style="padding:12px;border:2px solid #e0e0e0;border-radius:10px;background:#fff;cursor:pointer;font-size:0.95rem;font-weight:600;transition:all 0.2s;"
          onmouseover="this.style.borderColor='#e8621a'" onmouseout="this.style.borderColor='#e0e0e0'">
          🏦 Net Banking
        </button>
      </div>
      <div style="display:flex;gap:10px;">
        <button onclick="this.closest('[style]').remove()" 
          style="flex:1;padding:11px;border:1.5px solid #ddd;border-radius:8px;background:#fff;cursor:pointer;font-size:0.9rem;">Cancel</button>
        <button id="rp-pay" style="flex:2;padding:11px;border:none;border-radius:8px;background:#e8621a;color:#fff;cursor:pointer;font-weight:700;font-size:0.95rem;">
          Pay Now ₹${amount.toLocaleString('en-IN')}
        </button>
      </div>
      <div style="margin-top:14px;font-size:0.75rem;color:#aaa;">🔒 100% Secure · SSL Encrypted · PCI DSS Compliant</div>
    </div>
  `;
  document.body.appendChild(modal);

  // Handle payment (simulated — any click pays)
  modal.querySelectorAll('#rp-upi, #rp-card, #rp-nb, #rp-pay').forEach(btn => {
    btn.addEventListener('click', () => {
      // Show processing state
      modal.querySelector('[id="rp-pay"]') && (modal.querySelector('[id="rp-pay"]').textContent = 'Processing...');
      modal.innerHTML = modal.innerHTML; // force re-render

      modal.innerHTML = `
        <div style="background:#fff;border-radius:20px;padding:48px 36px;width:380px;text-align:center;">
          <div style="width:64px;height:64px;background:#2e7d50;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 20px;font-size:2rem;color:#fff;">✓</div>
          <h3 style="font-size:1.4rem;margin-bottom:8px;font-family:'Playfair Display',serif;">Payment Successful!</h3>
          <p style="color:#888;font-size:0.9rem;margin-bottom:4px;">₹${amount.toLocaleString('en-IN')} paid via Razorpay</p>
          <p style="color:#888;font-size:0.82rem;">Ref: RZP${Date.now()}</p>
        </div>
      `;
      setTimeout(() => {
        modal.remove();
        callback();
      }, 1800);
    });
  });
}

function finalizeOrder(cart, total, address, city, payMethod) {
  const user = Store.getCurrentUser();
  const orderId = 'ORD' + Date.now().toString().slice(-8);

  const order = {
    id: orderId,
    userId: user ? user.id : 'guest',
    userName: document.getElementById('shipName').value,
    items: cart,
    total,
    address: `${address}, ${city}`,
    payMethod,
    status: 'Confirmed',
    date: new Date().toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })
  };

  // Save order
  const orders = Store.getOrders();
  orders.push(order);
  Store.saveOrders(orders);

  // Update user purchase history
  if (user) {
    const history = Store.getHistory(user.id);
    cart.forEach(item => {
      if (!history.purchases) history.purchases = [];
      history.purchases.push(item.id);
    });
    Store.saveHistory(user.id, history);
  }

  // Clear cart
  Store.saveCart([]);
  updateCartBadge();

  // Show success
  document.getElementById('orderId').textContent = orderId;
  document.getElementById('successDetails').innerHTML = `
    <p><strong>Items:</strong> ${cart.map(i => `${i.emoji} ${i.name} ×${i.qty}`).join(', ')}</p>
    <p><strong>Total:</strong> ₹${total.toLocaleString('en-IN')}</p>
    <p><strong>Delivery to:</strong> ${address}, ${city}</p>
    <p><strong>Payment:</strong> ${payMethod === 'razorpay' ? 'Razorpay (Online)' : 'Cash on Delivery'}</p>
    <p><strong>Expected:</strong> ${getDeliveryDate()}</p>
  `;

  showPage('success');
  showToast('Order placed successfully! 🎉', 'success');
}

function getDeliveryDate() {
  const d = new Date();
  d.setDate(d.getDate() + Math.floor(Math.random() * 3) + 3);
  return d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
}

// ============================================================
// USER DASHBOARD
// ============================================================
function initDashboard() {
  const user = Store.getCurrentUser();
  if (!user) { showPage('login'); return; }

  document.getElementById('dashWelcome').textContent = `Welcome back, ${user.name}!`;

  const history = Store.getHistory(user.id);
  const allOrders = Store.getOrders().filter(o => o.userId === user.id);
  const products = Store.getProducts();

  // Stats
  const totalSpent = allOrders.reduce((s, o) => s + o.total, 0);
  document.getElementById('dscOrders').textContent = allOrders.length;
  document.getElementById('dscViewed').textContent = history.viewed.length;
  document.getElementById('dscWishlist').textContent = Math.floor(Math.random() * 5); // simulated
  document.getElementById('dscSpent').textContent = '₹' + totalSpent.toLocaleString('en-IN');

  // Orders
  const ordersEl = document.getElementById('dashOrders');
  if (allOrders.length === 0) {
    ordersEl.innerHTML = '<p class="muted">No orders yet. <a href="#" onclick="showPage(\'products\')" style="color:var(--accent)">Start shopping →</a></p>';
  } else {
    ordersEl.innerHTML = allOrders.slice().reverse().map(o => `
      <div class="order-card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <span class="order-id">#${o.id}</span>
          <span class="order-status status-confirmed">${o.status}</span>
        </div>
        <div class="order-items">${o.items.map(i => `${i.emoji} ${i.name}`).join(', ')}</div>
        <div style="display:flex;justify-content:space-between;margin-top:6px;">
          <span class="order-total">₹${o.total.toLocaleString('en-IN')}</span>
          <span class="order-date">${o.date}</span>
        </div>
      </div>
    `).join('');
  }

  // Recently viewed
  const viewedProducts = history.viewed.slice(0, 6).map(id => products.find(p => p.id === id)).filter(Boolean);
  if (viewedProducts.length > 0) {
    renderProductGrid('dashViewed', viewedProducts);
  } else {
    document.getElementById('dashViewed').innerHTML = '<p class="muted">Browse some products to see them here.</p>';
  }

  // AI Recommendations
  const recos = AI.getPersonalizedRecommendations(user.id, products, 8);
  renderProductGrid('dashReco', recos);

  // Browse history (searches)
  const histEl = document.getElementById('dashHistory');
  if (history.searches && history.searches.length > 0) {
    histEl.innerHTML = `<div style="display:flex;flex-wrap:wrap;gap:8px">
      ${history.searches.map(s => `<span class="keyword-tag" style="cursor:pointer" onclick="showPage('products');document.getElementById('productSearch').value='${s}';applyFilters()">🔍 ${s}</span>`).join('')}
    </div>`;
  } else {
    histEl.innerHTML = '<p class="muted">No search history yet.</p>';
  }
}

// ============================================================
// ADMIN DASHBOARD
// ============================================================
function initAdmin() {
  const user = Store.getCurrentUser();
  if (!user || user.role !== 'admin') { showPage('home'); showToast('Admin access only.', 'error'); return; }

  const products = Store.getProducts();
  const users = Store.getUsers();
  const orders = Store.getOrders();
  const totalRevenue = orders.reduce((s, o) => s + o.total, 0);

  // Stats
  document.getElementById('adminProducts').textContent = products.length;
  document.getElementById('adminUsers').textContent = users.filter(u => u.role !== 'admin').length;
  document.getElementById('adminOrders').textContent = orders.length;
  document.getElementById('adminRevenue').textContent = '₹' + totalRevenue.toLocaleString('en-IN');

  // Products table
  const tbody = document.getElementById('adminProductBody');
  tbody.innerHTML = products.map(p => `
    <tr>
      <td><span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text3)">#${p.id}</span></td>
      <td>${p.emoji} ${p.name}</td>
      <td>${p.category}</td>
      <td style="font-family:var(--font-mono)">₹${p.price.toLocaleString('en-IN')}</td>
      <td><span class="stars" style="font-size:0.75rem">${renderStars(p.rating)}</span> ${p.rating}</td>
      <td>
        <button class="action-btn edit-btn" onclick="openEdit(${p.id})">Edit</button>
        <button class="action-btn del-btn" onclick="adminDeleteProduct(${p.id})">Delete</button>
      </td>
    </tr>
  `).join('');

  // Users table
  const uBody = document.getElementById('adminUserBody');
  uBody.innerHTML = users.filter(u => u.role !== 'admin').map(u => {
    const uOrders = orders.filter(o => o.userId === u.id).length;
    return `
    <tr>
      <td><span style="font-family:var(--font-mono);font-size:0.78rem;color:var(--text3)">#${u.id}</span></td>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td><span class="order-status status-confirmed">User</span></td>
      <td>${(u.interests || []).join(', ') || '—'}</td>
      <td>${uOrders}</td>
    </tr>
  `}).join('');

  // Orders table
  const oBody = document.getElementById('adminOrderBody');
  oBody.innerHTML = orders.length === 0 ? '<tr><td colspan="6" style="text-align:center;color:var(--text3);padding:24px">No orders yet.</td></tr>' :
    orders.slice().reverse().map(o => `
    <tr>
      <td><span style="font-family:var(--font-mono);font-size:0.8rem">${o.id}</span></td>
      <td>${o.userName}</td>
      <td>${o.items.length} item(s)</td>
      <td style="font-family:var(--font-mono)">₹${o.total.toLocaleString('en-IN')}</td>
      <td><span class="order-status status-confirmed">${o.status}</span></td>
      <td>${o.date}</td>
    </tr>
  `).join('');

  // Recommendation analytics
  const analytics = AI.getAnalytics(products, orders);
  document.getElementById('recoAnalytics').innerHTML = `
    <div class="ra-card"><h4>Avg Product Rating</h4><div class="ra-val">${analytics.avgRating} ★</div><div class="ra-sub">Across all ${analytics.totalProducts} products</div></div>
    <div class="ra-card"><h4>Top Category</h4><div class="ra-val">${analytics.topCategory}</div><div class="ra-sub">Most recommended category</div></div>
    <div class="ra-card"><h4>AI Matches</h4><div class="ra-val">${Math.floor(Math.random()*200 + 800)}</div><div class="ra-sub">Recommendations served today</div></div>
  `;
}

function adminAddProduct() {
  const name     = document.getElementById('apName').value.trim();
  const category = document.getElementById('apCategory').value;
  const price    = parseInt(document.getElementById('apPrice').value);
  const rating   = parseFloat(document.getElementById('apRating').value);
  const desc     = document.getElementById('apDesc').value.trim();
  const emoji    = document.getElementById('apEmoji').value.trim() || '📦';
  const keywords = document.getElementById('apKeywords').value.split(',').map(k => k.trim()).filter(Boolean);

  if (!name || !price || !rating || !desc) {
    showToast('Please fill all required fields.', 'error'); return;
  }

  const products = Store.getProducts();
  const newProd = {
    id: Date.now(),
    name, category, price, rating,
    description: desc, emoji, keywords,
    createdAt: new Date().toISOString().slice(0, 10)
  };

  products.push(newProd);
  Store.saveProducts(products);

  // Clear form
  ['apName','apPrice','apRating','apDesc','apEmoji','apKeywords'].forEach(id => document.getElementById(id).value = '');

  document.getElementById('apMsg').textContent = `✅ "${name}" added successfully!`;
  setTimeout(() => document.getElementById('apMsg').textContent = '', 3000);
  showToast('Product added! ✅', 'success');
  initAdmin();
}

function adminDeleteProduct(productId) {
  if (!confirm('Delete this product? This cannot be undone.')) return;
  const products = Store.getProducts().filter(p => p.id !== productId);
  Store.saveProducts(products);
  showToast('Product deleted.', '');
  initAdmin();
}

function openEdit(productId) {
  const product = Store.getProducts().find(p => p.id === productId);
  if (!product) return;
  document.getElementById('editId').value = productId;
  document.getElementById('editName').value = product.name;
  document.getElementById('editPrice').value = product.price;
  document.getElementById('editRating').value = product.rating;
  document.getElementById('editDesc').value = product.description;
  document.getElementById('editModal').style.display = 'flex';
}

function saveEdit() {
  const id = parseInt(document.getElementById('editId').value);
  const products = Store.getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx === -1) return;

  products[idx].name = document.getElementById('editName').value;
  products[idx].price = parseInt(document.getElementById('editPrice').value);
  products[idx].rating = parseFloat(document.getElementById('editRating').value);
  products[idx].description = document.getElementById('editDesc').value;

  Store.saveProducts(products);
  closeModal();
  showToast('Product updated! ✅', 'success');
  initAdmin();
}

function closeModal() {
  document.getElementById('editModal').style.display = 'none';
}

// ============================================================
// UTILITY
// ============================================================
let toastTimer;
function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className = `toast ${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

function toggleChip(el) {
  el.classList.toggle('selected');
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  // Restore session
  const user = Store.getCurrentUser();
  if (user) updateAuthUI(user);

  // Update cart badge
  updateCartBadge();

  // Init home
  initHome();

  // Close modal on outside click
  document.getElementById('editModal').addEventListener('click', function(e) {
    if (e.target === this) closeModal();
  });
});
