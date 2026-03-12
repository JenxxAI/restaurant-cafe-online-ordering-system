/**
 * KUSINA - Restaurant Ordering System
 * Main Application JavaScript
 * 
 * Features:
 * - Load menu from JSON
 * - Cart management (add, remove, update qty)
 * - Order form validation
 * - Generate formatted order message
 * - Redirect to Facebook Messenger
 */

// ── App State ──────────────────────────────────────────────
const App = {
  menuData: null,
  cart: [],       // [{ item, qty }]
  deliveryFee: 0,
  activeCategory: null,
};

// ── Initialize ─────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  await loadMenuData();
  renderPage();
  setupEventListeners();
  loadCartFromStorage();
});

// ── Load Menu Data ─────────────────────────────────────────
async function loadMenuData() {
  try {
    const res = await fetch('./data/menu.json');
    App.menuData = await res.json();
    App.deliveryFee = App.menuData.restaurant.delivery_fee || 50;
  } catch (err) {
    console.error('Could not load menu.json:', err);
    showToast('⚠️ Could not load menu. Please refresh.', 'error');
  }
}

// ── Render Page ────────────────────────────────────────────
function renderPage() {
  if (!App.menuData) return;

  const r = App.menuData.restaurant;

  // Restaurant info
  document.title = r.name + ' – Order Online';
  setTextContent('#restaurant-name', r.name);
  setTextContent('#restaurant-tagline', r.tagline);
  setTextContent('#restaurant-description', r.description);
  setTextContent('#hero-open-hours', '🕐 ' + r.open_hours);
  setTextContent('#hero-address', '📍 ' + r.address);
  setTextContent('#footer-name', r.name);
  setTextContent('#footer-tagline', r.tagline);
  setTextContent('#footer-address', r.address);
  setTextContent('#footer-phone', r.phone);
  setTextContent('#footer-hours', r.open_hours);

  const logoEmojis = document.querySelectorAll('.logo-emoji');
  logoEmojis.forEach(el => el.textContent = r.logo_emoji);

  // Category nav
  renderCategoryNav();

  // Menu sections
  renderMenuSections();

  // Set first category active
  if (App.menuData.categories.length > 0) {
    App.activeCategory = App.menuData.categories[0].id;
    updateActiveCategoryNav(App.activeCategory);
  }

  // Init intersection observer for category highlighting
  initCategoryObserver();
}

function setTextContent(selector, text) {
  const el = document.querySelector(selector);
  if (el) el.textContent = text;
}

// ── Render Category Nav ────────────────────────────────────
function renderCategoryNav() {
  const nav = document.getElementById('category-nav-inner');
  if (!nav) return;

  nav.innerHTML = App.menuData.categories.map(cat => `
    <button class="cat-btn" data-category="${cat.id}" onclick="scrollToCategory('${cat.id}')">
      <span class="cat-emoji">${cat.emoji}</span>
      ${cat.name}
    </button>
  `).join('');
}

// ── Render Menu Sections ───────────────────────────────────
function renderMenuSections() {
  const container = document.getElementById('menu-sections');
  if (!container) return;

  const currency = App.menuData.restaurant.currency;

  container.innerHTML = App.menuData.categories.map(cat => {
    const items = App.menuData.items.filter(item => item.category === cat.id);
    if (items.length === 0) return '';

    return `
      <section class="category-section" id="cat-${cat.id}" data-category="${cat.id}">
        <div class="section-heading">
          <span class="emoji">${cat.emoji}</span>
          <h2>${cat.name}</h2>
        </div>
        <p style="font-size:0.85rem;color:var(--text-soft);margin-bottom:16px;">${cat.description}</p>
        <div class="menu-grid">
          ${items.map(item => renderMenuCard(item, currency)).join('')}
        </div>
      </section>
    `;
  }).join('');
}

function renderMenuCard(item, currency) {
  const cartItem = App.cart.find(c => c.item.id === item.id);
  const qty = cartItem ? cartItem.qty : 0;
  const unavailable = !item.available;

  return `
    <div class="menu-card ${unavailable ? 'unavailable' : ''}" id="card-${item.id}">
      <span class="card-emoji">${item.emoji}</span>
      ${item.bestseller && !unavailable ? '<span class="bestseller-tag">⭐ Bestseller</span>' : ''}
      ${unavailable ? '<span class="unavailable-tag">Unavailable</span>' : ''}
      <div class="card-name">${item.name}</div>
      <div class="card-desc">${item.description}</div>
      <div class="card-footer">
        <div class="card-price">${currency}${item.price} <span>/ serving</span></div>
        <div id="card-controls-${item.id}">
          ${qty > 0 ? renderQtyControls(item.id, qty) : renderAddButton(item.id)}
        </div>
      </div>
    </div>
  `;
}

function renderAddButton(itemId) {
  return `<button class="btn-add" onclick="addToCart('${itemId}')">
    <span>+</span> Add
  </button>`;
}

function renderQtyControls(itemId, qty) {
  return `<div class="qty-controls">
    <button class="qty-btn" onclick="updateQty('${itemId}', -1)">−</button>
    <span class="qty-display" id="qty-display-${itemId}">${qty}</span>
    <button class="qty-btn" onclick="updateQty('${itemId}', 1)">+</button>
  </div>`;
}

// ── Cart Functions ─────────────────────────────────────────
function addToCart(itemId) {
  const item = App.menuData.items.find(i => i.id === itemId);
  if (!item) return;

  const existing = App.cart.find(c => c.item.id === itemId);
  if (existing) {
    existing.qty++;
  } else {
    App.cart.push({ item, qty: 1 });
  }

  updateCardControls(itemId);
  updateCartUI();
  saveCartToStorage();
  showToast(`🛒 ${item.name} added!`);
}

function updateQty(itemId, delta) {
  const idx = App.cart.findIndex(c => c.item.id === itemId);
  if (idx === -1) return;

  App.cart[idx].qty += delta;

  if (App.cart[idx].qty <= 0) {
    App.cart.splice(idx, 1);
  }

  updateCardControls(itemId);
  updateCartUI();
  saveCartToStorage();
}

function updateCardControls(itemId) {
  const controlsEl = document.getElementById(`card-controls-${itemId}`);
  if (!controlsEl) return;

  const cartItem = App.cart.find(c => c.item.id === itemId);
  const qty = cartItem ? cartItem.qty : 0;

  controlsEl.innerHTML = qty > 0
    ? renderQtyControls(itemId, qty)
    : renderAddButton(itemId);
}

function updateCartUI() {
  const totalItems = App.cart.reduce((sum, c) => sum + c.qty, 0);
  const subtotal = getSubtotal();
  const currency = App.menuData.restaurant.currency;

  // Badge
  const badge = document.getElementById('cart-badge');
  if (badge) {
    badge.textContent = totalItems;
    badge.classList.toggle('hidden', totalItems === 0);
    badge.classList.add('bump');
    setTimeout(() => badge.classList.remove('bump'), 300);
  }

  // Desktop cart panel items
  renderDesktopCartItems();

  // Desktop totals
  const subtotalEl = document.getElementById('cart-subtotal');
  const deliveryEl = document.getElementById('cart-delivery');
  const totalEl    = document.getElementById('cart-total');
  const deliveryRow = document.getElementById('delivery-fee-row');

  if (subtotalEl) subtotalEl.textContent = `${currency}${subtotal}`;
  if (totalEl)    totalEl.textContent    = `${currency}${getGrandTotal()}`;

  // Mobile bar
  const mobileBar = document.getElementById('cart-bar-mobile');
  if (mobileBar) {
    mobileBar.classList.toggle('visible', totalItems > 0);
    setTextContent('#cart-bar-count', `${totalItems} item${totalItems !== 1 ? 's' : ''}`);
    setTextContent('#cart-bar-total', `${currency}${getGrandTotal()}`);
  }

  // Checkout buttons
  document.querySelectorAll('.btn-checkout').forEach(btn => {
    btn.disabled = totalItems === 0;
  });
}

function renderDesktopCartItems() {
  const list = document.getElementById('cart-items-list');
  if (!list) return;

  const currency = App.menuData.restaurant.currency;

  if (App.cart.length === 0) {
    list.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">🛒</div>
        <p>Your order is empty.<br>Add items from the menu!</p>
      </div>`;
    return;
  }

  list.innerHTML = App.cart.map(c => `
    <div class="cart-item">
      <span class="cart-item-emoji">${c.item.emoji}</span>
      <div class="cart-item-info">
        <div class="cart-item-name">${c.item.name}</div>
        <div class="cart-item-price">${currency}${c.item.price} each</div>
      </div>
      <div class="cart-item-controls">
        <button class="cart-qty-btn" onclick="updateQty('${c.item.id}', -1)">−</button>
        <span class="cart-qty-num">${c.qty}</span>
        <button class="cart-qty-btn" onclick="updateQty('${c.item.id}', 1)">+</button>
      </div>
      <div class="cart-item-subtotal">${currency}${c.item.price * c.qty}</div>
    </div>
  `).join('');
}

function clearCart() {
  if (App.cart.length === 0) return;
  if (!confirm('Clear your entire order?')) return;
  App.cart = [];
  App.menuData.items.forEach(item => {
    const controls = document.getElementById(`card-controls-${item.id}`);
    if (controls) controls.innerHTML = renderAddButton(item.id);
  });
  updateCartUI();
  saveCartToStorage();
  showToast('🗑️ Cart cleared');
}

function getSubtotal() {
  return App.cart.reduce((sum, c) => sum + (c.item.price * c.qty), 0);
}

function getGrandTotal(includeDelivery = false) {
  const sub = getSubtotal();
  return includeDelivery ? sub + App.deliveryFee : sub;
}

// ── Local Storage ──────────────────────────────────────────
function saveCartToStorage() {
  try {
    localStorage.setItem('kusina_cart', JSON.stringify(
      App.cart.map(c => ({ id: c.item.id, qty: c.qty }))
    ));
  } catch(e) {}
}

function loadCartFromStorage() {
  try {
    const saved = JSON.parse(localStorage.getItem('kusina_cart') || '[]');
    if (!App.menuData) return;
    saved.forEach(({ id, qty }) => {
      const item = App.menuData.items.find(i => i.id === id);
      if (item && qty > 0) App.cart.push({ item, qty });
    });
    App.cart.forEach(c => updateCardControls(c.item.id));
    updateCartUI();
  } catch(e) {}
}

// ── Category Navigation ────────────────────────────────────
function scrollToCategory(catId) {
  const section = document.getElementById(`cat-${catId}`);
  if (section) {
    section.scrollIntoView({ behavior: 'smooth' });
  }
  updateActiveCategoryNav(catId);
}

function updateActiveCategoryNav(catId) {
  document.querySelectorAll('.cat-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.category === catId);
  });
  // Scroll nav into view
  const activeBtn = document.querySelector(`.cat-btn[data-category="${catId}"]`);
  if (activeBtn) {
    activeBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}

function initCategoryObserver() {
  const sections = document.querySelectorAll('.category-section');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const catId = entry.target.dataset.category;
        if (catId && catId !== App.activeCategory) {
          App.activeCategory = catId;
          updateActiveCategoryNav(catId);
        }
      }
    });
  }, { rootMargin: '-100px 0px -60% 0px', threshold: 0 });

  sections.forEach(s => observer.observe(s));
}

// ── Order Modal ────────────────────────────────────────────
function openOrderModal() {
  if (App.cart.length === 0) {
    showToast('🛒 Please add items first!');
    return;
  }

  // Populate order review
  renderOrderReview();

  // Set delivery fee display
  updateDeliveryOption();

  openModal('order-modal');
}

function renderOrderReview() {
  const container = document.getElementById('modal-order-review');
  if (!container) return;

  const currency = App.menuData.restaurant.currency;
  const subtotal = getSubtotal();

  container.innerHTML = `
    <div class="order-review-section">
      <h4>📋 Your Order</h4>
      ${App.cart.map(c => `
        <div class="review-item">
          <span>${c.item.emoji} ${c.item.name} <span class="review-item-qty">x${c.qty}</span></span>
          <span class="review-item-price">${currency}${c.item.price * c.qty}</span>
        </div>
      `).join('')}
      <div class="review-total">
        <span>Subtotal</span>
        <span id="review-subtotal">${currency}${subtotal}</span>
      </div>
    </div>
  `;
}

function updateDeliveryOption() {
  const orderType = document.querySelector('input[name="order-type"]:checked')?.value || 'delivery';
  const deliveryRow = document.getElementById('delivery-fee-row-modal');
  const totalEl = document.getElementById('review-total-with-delivery');
  const currency = App.menuData.restaurant.currency;

  if (deliveryRow) {
    deliveryRow.style.display = orderType === 'delivery' ? 'flex' : 'none';
  }
  if (totalEl) {
    const total = getGrandTotal(orderType === 'delivery');
    totalEl.textContent = `${currency}${total}`;
  }

  // Update cart panel delivery fee
  const cartDeliveryRow = document.getElementById('delivery-fee-row');
  if (cartDeliveryRow) {
    cartDeliveryRow.style.display = orderType === 'delivery' ? 'flex' : 'none';
  }
  App.deliveryFee = App.menuData.restaurant.delivery_fee;
}

// ── Form Validation ────────────────────────────────────────
function validateOrderForm() {
  let valid = true;
  const fields = [
    { id: 'customer-name',   label: 'Name' },
    { id: 'customer-phone',  label: 'Phone' },
  ];

  const orderType = document.querySelector('.radio-option.selected[data-type]')?.dataset.type
    || document.querySelector('input[name="order-type"]:checked')?.value
    || 'delivery';

  if (orderType === 'delivery') {
    fields.push({ id: 'customer-address', label: 'Address' });
  }

  fields.forEach(({ id, label }) => {
    const input = document.getElementById(id);
    const errEl = document.getElementById(`${id}-error`);
    if (!input) return;

    const val = input.value.trim();
    if (!val) {
      input.classList.add('error');
      if (errEl) { errEl.textContent = `${label} is required.`; errEl.style.display = 'block'; }
      valid = false;
    } else {
      input.classList.remove('error');
      if (errEl) errEl.style.display = 'none';
    }
  });

  // Phone validation (PH numbers)
  const phoneInput = document.getElementById('customer-phone');
  if (phoneInput && phoneInput.value.trim()) {
    const phone = phoneInput.value.trim().replace(/\s/g, '');
    if (!/^(\+63|0)[0-9]{9,10}$/.test(phone)) {
      phoneInput.classList.add('error');
      const errEl = document.getElementById('customer-phone-error');
      if (errEl) { errEl.textContent = 'Enter a valid PH mobile number.'; errEl.style.display = 'block'; }
      valid = false;
    }
  }

  // Payment method
  const payment = document.querySelectorAll('.payment-option.selected');
  if (payment.length === 0) {
    showToast('💳 Please select a payment method');
    valid = false;
  }

  return valid;
}

// ── Generate Order Message ─────────────────────────────────
function generateOrderMessage() {
  const r = App.menuData.restaurant;
  const currency = r.currency;

  const name = document.getElementById('customer-name')?.value.trim() || '';
  const phone = document.getElementById('customer-phone')?.value.trim() || '';
  const address = document.getElementById('customer-address')?.value.trim() || '';
  const notes = document.getElementById('customer-notes')?.value.trim() || '';

  const orderType = document.querySelector('.radio-option.selected[data-type]')?.dataset.type || 'Delivery';
  const paymentMethods = [...document.querySelectorAll('.payment-option.selected')]
    .map(el => el.dataset.payment).join(' / ');

  const itemsText = App.cart
    .map(c => `${c.qty}x ${c.item.name} (${currency}${c.item.price * c.qty})`)
    .join(', ');

  const subtotal = getSubtotal();
  const isDelivery = orderType.toLowerCase() === 'delivery';
  const total = isDelivery ? subtotal + r.delivery_fee : subtotal;

  let message = `Hello! I would like to place an order. 🍽️\n\n`;
  message += `📋 ITEMS:\n`;
  App.cart.forEach(c => {
    message += `• ${c.qty}x ${c.item.name} — ${currency}${c.item.price * c.qty}\n`;
  });
  message += `\n💰 Subtotal: ${currency}${subtotal}`;
  if (isDelivery) message += `\n🛵 Delivery Fee: ${currency}${r.delivery_fee}`;
  message += `\n💵 TOTAL: ${currency}${total}\n`;
  message += `\n👤 Name: ${name}`;
  message += `\n📱 Phone: ${phone}`;
  if (isDelivery && address) message += `\n📍 Address: ${address}`;
  message += `\n🚀 Order Type: ${orderType}`;
  message += `\n💳 Payment: ${paymentMethods || 'To be confirmed'}`;
  if (notes) message += `\n📝 Notes: ${notes}`;
  message += `\n\nPlease confirm my order. Salamat! 🙏`;

  return message;
}

// ── Place Order → Messenger ────────────────────────────────
function placeOrder() {
  if (!validateOrderForm()) return;

  const message = generateOrderMessage();
  const r = App.menuData.restaurant;

  // Build the Messenger URL
  // Option 1: m.me link with ref (works for pages with username)
  // Option 2: messenger.com/t/ with encoded message
  const encodedMsg = encodeURIComponent(message);

  let messengerUrl;
  if (r.messenger_username && r.messenger_username !== 'YOUR_PAGE_USERNAME') {
    // Direct m.me link
    messengerUrl = `https://m.me/${r.messenger_username}?text=${encodedMsg}`;
  } else {
    // Fallback - open messenger.com
    messengerUrl = `https://www.messenger.com/t/${r.facebook_page_id}?text=${encodedMsg}`;
  }

  // Show confirmation, then redirect
  showOrderConfirmation(message, messengerUrl);
}

function showOrderConfirmation(message, messengerUrl) {
  const preview = document.getElementById('order-message-preview');
  if (preview) preview.textContent = message;

  const btn = document.getElementById('btn-open-messenger');
  if (btn) btn.href = messengerUrl;

  closeModal('order-modal');
  openModal('confirm-modal');
}

// ── After Sending Order ────────────────────────────────────
function orderSent() {
  // Clear cart after order is placed
  App.cart = [];
  App.menuData.items.forEach(item => {
    const controls = document.getElementById(`card-controls-${item.id}`);
    if (controls) controls.innerHTML = renderAddButton(item.id);
  });
  updateCartUI();
  saveCartToStorage();
  closeModal('confirm-modal');
  showToast('✅ Order sent! Check Messenger for confirmation.');
}

// ── Modal Helpers ──────────────────────────────────────────
function openModal(id) {
  const overlay = document.getElementById(id);
  if (overlay) overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal(id) {
  const overlay = document.getElementById(id);
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

// ── Radio / Checkbox UI ────────────────────────────────────
function setupOptionButtons() {
  // Order type radio
  document.querySelectorAll('.radio-option[data-type]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.radio-option[data-type]').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      const hiddenInput = document.getElementById('order-type-input');
      if (hiddenInput) hiddenInput.value = btn.dataset.type;

      // Toggle address field
      const addressGroup = document.getElementById('address-group');
      if (addressGroup) {
        addressGroup.style.display = btn.dataset.type === 'Delivery' ? 'block' : 'none';
      }
      updateDeliveryOption();
    });
  });

  // Payment method checkboxes
  document.querySelectorAll('.payment-option').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('selected');
    });
  });
}

// ── Toast ──────────────────────────────────────────────────
function showToast(msg, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), 3000);
}

// ── Event Listeners ────────────────────────────────────────
function setupEventListeners() {
  // Close modals on overlay click
  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeModal(overlay.id);
    });
  });

  // Setup option buttons after DOM is ready
  setTimeout(setupOptionButtons, 100);
}

// ── Copy order text ────────────────────────────────────────
function copyOrderText() {
  const text = document.getElementById('order-message-preview')?.textContent;
  if (!text) return;

  navigator.clipboard.writeText(text).then(() => {
    showToast('📋 Order copied to clipboard!');
  }).catch(() => {
    showToast('Copy failed. Please copy manually.');
  });
}
