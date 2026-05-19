// [Accesibilidad gestionada por panini-shared.js]

// =============================================
// STORAGE
// =============================================
function getCartItems() {
  return JSON.parse(localStorage.getItem('cartItems')) || [];
}
function saveCartItems(items) {
  localStorage.setItem('cartItems', JSON.stringify(items));
}
function getWishlistItems() {
  return JSON.parse(localStorage.getItem('wishlistItems')) || [];
}
function saveWishlistItems(items) {
  localStorage.setItem('wishlistItems', JSON.stringify(items));
}

// =============================================
// BADGES
// =============================================
function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const total = getCartItems().reduce((s, i) => s + Number(i.quantity || 0), 0);
  badge.textContent = total;
  badge.classList.toggle('hidden', total === 0);
}

function updateWishlistBadge() {
  const badge = document.getElementById('wishlistBadge');
  if (!badge) return;
  const items = getWishlistItems();
  badge.textContent = items.length;
  badge.classList.toggle('hidden', items.length === 0);
}

// =============================================
// CANTIDAD
// =============================================
let quantity = 1;
const minusBtn = document.getElementById('minusBtn');
const plusBtn = document.getElementById('plusBtn');
const quantityValue = document.getElementById('quantityValue');

if (minusBtn && plusBtn && quantityValue) {
  minusBtn.addEventListener('click', () => {
    if (quantity > 1) {
      quantity--;
      quantityValue.textContent = quantity;
    }
  });
  plusBtn.addEventListener('click', () => {
    quantity++;
    quantityValue.textContent = quantity;
  });
}

// =============================================
// DATOS DEL PRODUCTO
// =============================================
function getCurrentProductData() {
  const nameEl = document.getElementById('productName');
  const priceEl = document.getElementById('productPrice');
  const imageEl = document.getElementById('productImage');
  if (!nameEl || !priceEl) return null;

  const name = nameEl.textContent.trim();
  const price = parseFloat((priceEl.textContent || '').replace('$', '').replace(',', '')) || 0;
  const image = imageEl ? imageEl.getAttribute('src') : '';

  return {
    id: name.toLowerCase().replace(/\s+/g, '-'),
    name,
    price,
    image
  };
}

// =============================================
// CARRITO
// =============================================
function addCurrentProductToCart() {
  const product = getCurrentProductData();
  if (!product) return false;

  const items = getCartItems();
  const idx = items.findIndex(i => i.id === product.id);
  if (idx >= 0) {
    items[idx].quantity += quantity;
  } else {
    items.push({ ...product, quantity });
  }
  saveCartItems(items);
  updateCartBadge();
  return true;
}

const addToCartBtn = document.getElementById('addToCartBtn');
if (addToCartBtn) {
  addToCartBtn.addEventListener('click', () => {
    if (addCurrentProductToCart()) {
      alert('Producto agregado al carrito');
    }
  });
}

// Pagar ahora
const buyNowBtn = document.getElementById('buyNowBtn');
if (buyNowBtn) {
  buyNowBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const product = getCurrentProductData();
    if (!product) return;
    localStorage.setItem('buyNowItem', JSON.stringify({ ...product, quantity }));
    addCurrentProductToCart();
    window.location.href = 'carrito.html';
  });
}

// =============================================
// WISHLIST
// =============================================
function isInWishlist(id) {
  return getWishlistItems().some(i => i.id === id);
}

function toggleWishlist() {
  const product = getCurrentProductData();
  if (!product) return null;
  let items = getWishlistItems();
  const idx = items.findIndex(i => i.id === product.id);
  if (idx >= 0) {
    items.splice(idx, 1);
    saveWishlistItems(items);
    updateWishlistBadge();
    return false;
  } else {
    items.push(product);
    saveWishlistItems(items);
    updateWishlistBadge();
    return true;
  }
}

const favoriteBtn = document.getElementById('favoriteBtn');
if (favoriteBtn) {
  const product = getCurrentProductData();
  if (product && isInWishlist(product.id)) {
    favoriteBtn.classList.add('active');
  }
  favoriteBtn.addEventListener('click', () => {
    const added = toggleWishlist();
    favoriteBtn.classList.toggle('active', added);
    alert(added ? 'Agregado a favoritos' : 'Eliminado de favoritos');
  });
}

// =============================================
// CALCULAR ENVÍO POR CP
// =============================================
const shippingToggle = document.getElementById('shippingToggle');
const shippingPanel = document.getElementById('shippingPanel');
const postalCodeInput = document.getElementById('postalCodeInput');
const calcShippingBtn = document.getElementById('calcShippingBtn');

if (shippingToggle && shippingPanel) {
  shippingToggle.addEventListener('click', () => {
    shippingPanel.classList.toggle('open');
  });
}

function calcShippingCost(cp, subtotal) {
  if (!cp || !/^\d{5}$/.test(cp.trim())) return 'invalid';
  if (subtotal >= 999) return 0;
  const prefix = parseInt(cp.slice(0, 2), 10);
  if (prefix >= 1 && prefix <= 27) return 90;
  if (prefix >= 28 && prefix <= 61) return 75;
  return 110;
}

if (calcShippingBtn && postalCodeInput) {
  calcShippingBtn.addEventListener('click', () => {
    const cp = postalCodeInput.value.trim();
    if (!cp) { alert('Ingresa un código postal.'); return; }
    const product = getCurrentProductData();
    const subtotal = product ? product.price * quantity : 0;
    const cost = calcShippingCost(cp, subtotal);
    if (cost === 'invalid') { alert('El código postal debe tener 5 dígitos.'); return; }
    localStorage.setItem('shippingCost', JSON.stringify(cost));
    localStorage.setItem('shippingPostalCode', cp);
    alert(cost === 0 ? '¡Tu envío es gratis!' : `Costo de envío: $${cost}.00`);
  });
}

// [Panel accesibilidad gestionado por panini-shared.js]

// [Menú móvil gestionado por panini-shared.js]

// [Botón perfil gestionado por panini-shared.js]

// [Badges iniciados por panini-shared.js]