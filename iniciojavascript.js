// =============================================
// INICIO — específico de esta página
// panini-shared.js ya maneja: accesibilidad, badges, menú móvil, profileBtn
// =============================================

// Helpers de storage (usados localmente)
function getCartItems()     { return JSON.parse(localStorage.getItem('cartItems')    || '[]'); }
function saveCartItems(i)   { localStorage.setItem('cartItems',    JSON.stringify(i)); }
function getWishlistItems() { return JSON.parse(localStorage.getItem('wishlistItems') || '[]'); }
function saveWishlistItems(i){ localStorage.setItem('wishlistItems', JSON.stringify(i)); }

// =============================================
// BOTÓN VOLVER ARRIBA
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // =============================================
  // WISHLIST (favoritos desde inicio)
  // =============================================
  function isInWishlist(id) {
    return getWishlistItems().some(i => i.id === id);
  }

  function toggleWishlistItem(product) {
    let items = getWishlistItems();
    const idx = items.findIndex(i => i.id === product.id);
    if (idx >= 0) {
      items.splice(idx, 1);
      saveWishlistItems(items);
      if (typeof updateWishlistBadge === 'function') updateWishlistBadge();
      return false;
    } else {
      items.push(product);
      saveWishlistItems(items);
      if (typeof updateWishlistBadge === 'function') updateWishlistBadge();
      return true;
    }
  }

  document.querySelectorAll('.favorite-btn').forEach((button) => {
    const product = {
      id:    button.dataset.id,
      name:  button.dataset.name,
      price: Number(button.dataset.price),
      image: button.dataset.image
    };
    if (isInWishlist(product.id)) {
      button.classList.add('active');
      button.setAttribute('aria-label', 'Quitar de favoritos');
    }
    button.addEventListener('click', () => {
      const added = toggleWishlistItem(product);
      button.classList.toggle('active', added);
      button.setAttribute('aria-label', added ? 'Quitar de favoritos' : 'Agregar a favoritos');
    });
  });

  // =============================================
  // AGREGAR AL CARRITO DESDE INICIO
  // =============================================
  document.querySelectorAll('.add-from-home').forEach((button) => {
    button.addEventListener('click', () => {
      const product = {
        id:       button.dataset.id || button.dataset.name,
        name:     button.dataset.name,
        price:    Number(String(button.dataset.price).replace(/[^0-9.]/g, '')),
        image:    button.dataset.image || '',
        quantity: 1
      };
      const items = getCartItems();
      const idx = items.findIndex(i => i.id === product.id || i.name === product.name);
      if (idx >= 0) { items[idx].quantity += 1; } else { items.push(product); }
      saveCartItems(items);
      if (typeof updateCartBadge === 'function') updateCartBadge();
      // Toast en lugar de alert
      showToast('✅ Producto agregado al carrito');
    });
  });
});

// =============================================
// MODO AUTOMÁTICO DEL SISTEMA
// =============================================
(function() {
  const acc = (function(){ try{ return JSON.parse(localStorage.getItem('paniniAccessibility')||'{}'); }catch(e){ return {}; }})();
  if (acc.manualMode) return;
  if (!window.matchMedia) return;
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.classList.add('dark-mode');
    document.body.classList.add('dark-mode');
  }
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const a = (function(){ try{ return JSON.parse(localStorage.getItem('paniniAccessibility')||'{}'); }catch(e){ return {}; }})();
    if (a.manualMode) return;
    document.documentElement.classList.toggle('dark-mode', e.matches);
    document.body.classList.toggle('dark-mode', e.matches);
    const d = document.getElementById('darkModeSwitch');
    if (d) d.classList.toggle('active', e.matches);
  });
})();

// =============================================
// TOAST (reemplaza alert)
// =============================================
function showToast(msg, duration = 2200) {
  const existing = document.getElementById('paniniToast');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'paniniToast';
  toast.textContent = msg;
  Object.assign(toast.style, {
    position: 'fixed', bottom: '90px', left: '50%',
    transform: 'translateX(-50%)',
    background: '#1D1D1B', color: '#fff',
    padding: '12px 22px', borderRadius: '999px',
    fontFamily: 'Montserrat, sans-serif', fontWeight: '700',
    fontSize: '0.95rem', zIndex: '9999',
    boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
    animation: 'fadeInUp 0.3s ease'
  });
  document.body.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transition = '0.3s'; }, duration);
  setTimeout(() => toast.remove(), duration + 350);
}

// =============================================
// ONBOARDING INTERACTIVO
// =============================================
function initOnboarding() {
  const ONBOARDING_KEY = 'paniniOnboardingDone';
  const overlay = document.getElementById('onboardingOverlay');
  if (overlay) overlay.classList.add('hidden');
  if (localStorage.getItem(ONBOARDING_KEY)) return;
  if (!overlay) return;

  const icon    = document.getElementById('onboardingIcon');
  const title   = document.getElementById('onboardingTitle');
  const body    = document.getElementById('onboardingBody');
  const nextBtn = document.getElementById('onboardingNext');
  const skipBtn = document.getElementById('onboardingSkip');
  const dots    = [0,1,2,3].map(i => document.getElementById('dot'+i));

  const steps = [
    { icon:'👋', title:'¡Bienvenido a Tienda Panini!',   body:'Tu tienda de comics, manga y merchandising en México. Te mostramos cómo funciona en 3 pasos rápidos.', btn:'Comenzar →' },
    { icon:'🔍', title:'Explora y busca fácilmente',      body:'Usa la <span class="onboarding-highlight">barra de búsqueda</span> para encontrar tus títulos favoritos, o navega por las categorías.', btn:'Siguiente →' },
    { icon:'♡',  title:'Guarda tus favoritos',            body:'Haz clic en el <span class="onboarding-highlight">corazón ♥</span> de cada producto para guardarlo en tu lista de deseos.', btn:'Siguiente →' },
    { icon:'⚙',  title:'Personaliza tu experiencia',      body:'Usa el botón <span class="onboarding-highlight">⚙ Accesibilidad</span> para activar modo oscuro, contraste o cambiar el tamaño del texto.', btn:'¡Entendido!' }
  ];

  let current = 0;
  function setStep(n) {
    if (icon)  icon.textContent     = steps[n].icon;
    if (title) title.textContent    = steps[n].title;
    if (body)  body.innerHTML       = steps[n].body;
    if (nextBtn) nextBtn.textContent = steps[n].btn;
    dots.forEach((d,i) => d && d.classList.toggle('active', i === n));
    current = n;
  }
  function close() {
    overlay.classList.add('hidden');
    localStorage.setItem(ONBOARDING_KEY, '1');
  }
  if (nextBtn) nextBtn.addEventListener('click', () => current < steps.length-1 ? setStep(current+1) : close());
  if (skipBtn) skipBtn.addEventListener('click', close);
  setStep(0);
  setTimeout(() => overlay.classList.remove('hidden'), 400);
}

document.addEventListener('DOMContentLoaded', initOnboarding);
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    const ov = document.getElementById('onboardingOverlay');
    if (ov) ov.classList.add('hidden');
  }
});
// =============================================
// CARRUSEL HERO
// =============================================
(function() {
  const slides = document.querySelectorAll('.hero-slide');
  const dots   = document.querySelectorAll('.carousel-dot');
  const prev   = document.getElementById('heroPrev');
  const next   = document.getElementById('heroNext');
  if (!slides.length) return;

  let current = 0;
  let timer;

  function goTo(n) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = (n + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
    resetTimer();
  }

  function resetTimer() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5000);
  }

  prev?.addEventListener('click', () => goTo(current - 1));
  next?.addEventListener('click', () => goTo(current + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));

  // Swipe en móvil
  let startX = 0;
  const hero = document.getElementById('heroCarousel');
  hero?.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  hero?.addEventListener('touchend', e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) goTo(diff > 0 ? current + 1 : current - 1);
  });

  resetTimer();
})();