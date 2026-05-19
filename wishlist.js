// wishlist.js — panini-shared.js ya maneja: accesibilidad, panel, menú, profileBtn, badges
// Este archivo solo maneja la lógica específica de wishlist

// ── STORAGE ──
function getWishlistItems() {
  return JSON.parse(localStorage.getItem('wishlistItems') || '[]');
}
function saveWishlistItems(items) {
  localStorage.setItem('wishlistItems', JSON.stringify(items));
}
function getCartItems() {
  return JSON.parse(localStorage.getItem('cartItems') || '[]');
}
function saveCartItems(items) {
  localStorage.setItem('cartItems', JSON.stringify(items));
}

// ── ACCIONES ──
function removeFromWishlist(productId) {
  saveWishlistItems(getWishlistItems().filter(i => i.id !== productId));
  renderWishlist();
  if (typeof updateWishlistBadge === 'function') updateWishlistBadge();
}

function addToCartFromWishlist(productId) {
  const product = getWishlistItems().find(i => i.id === productId);
  if (!product) return;
  const cart = getCartItems();
  const idx = cart.findIndex(i => i.id === product.id);
  if (idx >= 0) { cart[idx].quantity += 1; }
  else { cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: 1 }); }
  saveCartItems(cart);
  if (typeof updateCartBadge === 'function') updateCartBadge();
  alert('Producto agregado al carrito');
}

// ── RENDER ──
function renderWishlist() {
  const container = document.getElementById('wishlistContainer');
  const countText = document.getElementById('wishlistCountText');
  if (!container) return;

  const items = getWishlistItems();

  if (countText) {
    countText.textContent = items.length === 1
      ? '1 producto guardado'
      : `${items.length} productos guardados`;
  }

  container.innerHTML = '';

  if (items.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Tu lista de deseos está vacía</h3>
        <p>Agrega productos desde la tienda o desde la página de cada producto.</p>
        <a href="Inicio.html">Explorar tienda</a>
      </div>`;
    return;
  }

  items.forEach(product => {
    const card = document.createElement('article');
    card.className = 'wishlist-card';
    const mediaContent = product.image
      ? `<img src="${product.image}" alt="${product.name}">`
      : `<div class="wishlist-card-img-placeholder">${product.name}</div>`;
    card.innerHTML = `
      <div class="wishlist-card-media">${mediaContent}</div>
      <div class="wishlist-card-body">
        <h3 class="wishlist-card-title">${product.name}</h3>
        <p class="wishlist-card-price">$${Number(product.price).toFixed(2)}</p>
        <div class="wishlist-actions">
          <button class="wishlist-cart-btn" data-id="${product.id}">🛒 Al carrito</button>
          <button class="wishlist-remove-btn" data-id="${product.id}">✕ Quitar</button>
        </div>
      </div>`;
    container.appendChild(card);
  });

  container.querySelectorAll('.wishlist-cart-btn').forEach(btn => {
    btn.addEventListener('click', () => addToCartFromWishlist(btn.dataset.id));
  });
  container.querySelectorAll('.wishlist-remove-btn').forEach(btn => {
    btn.addEventListener('click', () => removeFromWishlist(btn.dataset.id));
  });
}

// ── INIT ──
document.addEventListener('DOMContentLoaded', () => {
  renderWishlist();
  // badges ya los actualiza panini-shared, pero refrescamos por si hay cambios locales
  if (typeof updateCartBadge    === 'function') updateCartBadge();
  if (typeof updateWishlistBadge === 'function') updateWishlistBadge();
});