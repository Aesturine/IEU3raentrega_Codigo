// =============================================
// MANGA.JS — lógica específica de la página de Manga
// Panini_shared.js ya maneja: accesibilidad, badges, menú móvil, profileBtn
// =============================================

function getCartItems()      { return JSON.parse(localStorage.getItem('cartItems')    || '[]'); }
function saveCartItems(i)    { localStorage.setItem('cartItems',    JSON.stringify(i)); }
function getWishlistItems()  { return JSON.parse(localStorage.getItem('wishlistItems') || '[]'); }
function saveWishlistItems(i){ localStorage.setItem('wishlistItems', JSON.stringify(i)); }

function showToast(msg, duration = 2200) {
  const old = document.getElementById('paniniToast');
  if (old) old.remove();
  const t = document.createElement('div');
  t.id = 'paniniToast';
  t.textContent = msg;
  Object.assign(t.style, {
    position:'fixed', bottom:'90px', left:'50%', transform:'translateX(-50%)',
    background:'#1D1D1B', color:'#fff', padding:'12px 22px', borderRadius:'999px',
    fontFamily:'Montserrat,sans-serif', fontWeight:'700', fontSize:'0.95rem',
    zIndex:'9999', boxShadow:'0 8px 24px rgba(0,0,0,0.3)'
  });
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity = '0'; t.style.transition = '0.3s'; }, duration);
  setTimeout(() => t.remove(), duration + 350);
}

document.addEventListener('DOMContentLoaded', () => {

  // ── VOLVER ARRIBA ──
  const backToTop = document.getElementById('backToTop');
  if (backToTop) backToTop.addEventListener('click', () => window.scrollTo({ top:0, behavior:'smooth' }));

  // ── FILTROS ──
  const filterBtns = document.querySelectorAll('.filter-btn');
  const heroBadges = document.querySelectorAll('.manga-badge');
  const cards      = document.querySelectorAll('#mangaGrid .product-card');
  const countEl    = document.getElementById('resultsCount');

  function applyFilter(filter) {
    let visible = 0;
    cards.forEach(card => {
      const show = filter === 'todos' || card.dataset.genre === filter;
      card.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (countEl) countEl.textContent = `${visible} producto${visible !== 1 ? 's' : ''} encontrado${visible !== 1 ? 's' : ''}`;
    filterBtns.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
    heroBadges.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
  }

  // Leer ?filter= de la URL al cargar (viene del megamenú de Inicio)
  const urlFilter = new URLSearchParams(window.location.search).get('filter') || 'todos';
  applyFilter(urlFilter);

  filterBtns.forEach(btn => btn.addEventListener('click', () => applyFilter(btn.dataset.filter)));
  heroBadges.forEach(btn => btn.addEventListener('click', e => {
    e.preventDefault();
    applyFilter(btn.dataset.filter);
    document.querySelector('.manga-results')?.scrollIntoView({ behavior:'smooth', block:'start' });
  }));

  // ── ORDENAR ──
  const sortSelect = document.getElementById('resultsSort');
  if (sortSelect) {
    sortSelect.addEventListener('change', () => {
      const val  = sortSelect.value;
      const grid = document.getElementById('mangaGrid');
      if (!grid) return;
      const visible = [...grid.querySelectorAll('.product-card')].filter(c => c.style.display !== 'none');
      visible.sort((a, b) => {
        if (val === 'precio-asc')  return Number(a.dataset.price) - Number(b.dataset.price);
        if (val === 'precio-desc') return Number(b.dataset.price) - Number(a.dataset.price);
        if (val === 'nombre')      return a.dataset.name.localeCompare(b.dataset.name, 'es');
        return 0;
      });
      visible.forEach(el => grid.appendChild(el));
    });
  }

  // ── WISHLIST ──
  function isInWishlist(id) { return getWishlistItems().some(i => i.id === id); }

  document.querySelectorAll('.favorite-btn').forEach(btn => {
    const product = {
      id:    btn.dataset.id,
      name:  btn.dataset.name,
      price: Number(btn.dataset.price),
      image: btn.dataset.image
    };
    if (isInWishlist(product.id)) {
      btn.classList.add('active');
      btn.setAttribute('aria-label', 'Quitar de favoritos');
    }
    btn.addEventListener('click', () => {
      let items = getWishlistItems();
      const idx = items.findIndex(i => i.id === product.id);
      if (idx >= 0) {
        items.splice(idx, 1);
        btn.classList.remove('active');
        btn.setAttribute('aria-label', 'Agregar a favoritos');
      } else {
        items.push(product);
        btn.classList.add('active');
        btn.setAttribute('aria-label', 'Quitar de favoritos');
      }
      saveWishlistItems(items);
      if (typeof updateWishlistBadge === 'function') updateWishlistBadge();
    });
  });

  // ── AGREGAR AL CARRITO ──
  document.querySelectorAll('.add-from-home').forEach(btn => {
    btn.addEventListener('click', () => {
      const product = {
        id:       btn.dataset.name,
        name:     btn.dataset.name,
        price:    Number(btn.dataset.price),
        image:    btn.dataset.image || '',
        quantity: 1
      };
      const items = getCartItems();
      const idx = items.findIndex(i => i.name === product.name);
      if (idx >= 0) { items[idx].quantity += 1; } else { items.push(product); }
      saveCartItems(items);
      if (typeof updateCartBadge === 'function') updateCartBadge();
      showToast('✅ Producto agregado al carrito');
    });
  });

  // ── PAGINACIÓN ──
  document.querySelectorAll('.page-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.page-btn').forEach(b => { b.classList.remove('active'); b.removeAttribute('aria-current'); });
      btn.classList.add('active');
      btn.setAttribute('aria-current', 'page');
      window.scrollTo({ top:0, behavior:'smooth' });
    });
  });

});