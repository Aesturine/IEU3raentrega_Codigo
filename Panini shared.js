// =============================================
// PANINI SHARED v2 — debe cargarse PRIMERO en todas las páginas
// Provee: accesibilidad, badges, modo sistema, fuente, menú móvil, perfil btn
// =============================================

// Guard para evitar doble carga
if (typeof window._paniniSharedLoaded === 'undefined') {
window._paniniSharedLoaded = true;

const ACC_KEY = 'paniniAccessibility';

function getAcc() {
  try { return JSON.parse(localStorage.getItem(ACC_KEY) || '{}'); } catch(e) { return {}; }
}

function saveAcc() {
  localStorage.setItem(ACC_KEY, JSON.stringify({
    manualMode:   true,
    darkMode:     document.documentElement.classList.contains('dark-mode'),
    highContrast: document.documentElement.classList.contains('high-contrast'),
    voiceActive:  document.getElementById('voiceSwitch')?.classList.contains('active') || false,
    fontSize:     document.body.dataset.fontSize || 'normal'
  }));
}

// Aplicar estado guardado INMEDIATAMENTE (evitar flash)
function applyAcc() {
  const acc = getAcc();
  if (acc.darkMode)     { document.documentElement.classList.add('dark-mode'); document.body.classList.add('dark-mode'); }
  if (acc.highContrast) { document.documentElement.classList.add('high-contrast'); document.body.classList.add('high-contrast'); }
  if (acc.fontSize && acc.fontSize !== 'normal') {
    document.body.classList.add('font-' + acc.fontSize);
    document.body.dataset.fontSize = acc.fontSize;
  }
  requestAnimationFrame(() => {
    const d = document.getElementById('darkModeSwitch');
    const c = document.getElementById('contrastSwitch');
    const v = document.getElementById('voiceSwitch');
    if (d && acc.darkMode)     d.classList.add('active');
    if (c && acc.highContrast) c.classList.add('active');
    if (v && acc.voiceActive)  v.classList.add('active');
    applyFontSizeUI(acc.fontSize || 'normal');
  });
}

// Modo automático del sistema
function applySystemMode() {
  const acc = getAcc();
  if (acc.manualMode) return; // usuario eligió manualmente
  if (!window.matchMedia) return;
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.classList.add('dark-mode');
    document.body.classList.add('dark-mode');
    requestAnimationFrame(() => {
      const d = document.getElementById('darkModeSwitch');
      if (d) d.classList.add('active');
    });
  }
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    if (getAcc().manualMode) return;
    document.documentElement.classList.toggle('dark-mode', e.matches);
    document.body.classList.toggle('dark-mode', e.matches);
    const d = document.getElementById('darkModeSwitch');
    if (d) d.classList.toggle('active', e.matches);
  });
}

function toggleDarkMode() {
  document.documentElement.classList.toggle('dark-mode');
  document.body.classList.toggle('dark-mode');
  const btn = document.getElementById('darkModeSwitch');
  if (btn) btn.classList.toggle('active');
  saveAcc();
}

function toggleHighContrast() {
  document.documentElement.classList.toggle('high-contrast');
  document.body.classList.toggle('high-contrast');
  const btn = document.getElementById('contrastSwitch');
  if (btn) btn.classList.toggle('active');
  saveAcc();
}

function applyFontSize(size) {
  document.body.classList.remove('font-large', 'font-xlarge');
  if (size === 'large')  document.body.classList.add('font-large');
  if (size === 'xlarge') document.body.classList.add('font-xlarge');
  document.body.dataset.fontSize = size || 'normal';
  applyFontSizeUI(size);
  saveAcc();
}

function applyFontSizeUI(size) {
  const map = { normal: 'fontNormalBtn', large: 'fontLargeBtn', xlarge: 'fontXLargeBtn' };
  Object.entries(map).forEach(([s, id]) => {
    const el = document.getElementById(id);
    if (!el) return;
    const active = s === (size || 'normal');
    el.style.borderColor = active ? '#F03829' : '#ccc';
    el.style.background  = active ? '#fff5f4' : '#fff';
    el.style.color       = active ? '#F03829' : '#333';
  });
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;
  const items = JSON.parse(localStorage.getItem('cartItems') || '[]');
  const total = items.reduce((s, i) => s + Number(i.quantity || 0), 0);
  badge.textContent = total;
  badge.classList.toggle('hidden', total === 0);
}

function updateWishlistBadge() {
  const badge = document.getElementById('wishlistBadge');
  if (!badge) return;
  const items = JSON.parse(localStorage.getItem('wishlistItems') || '[]');
  badge.textContent = items.length;
  badge.classList.toggle('hidden', items.length === 0);
}

function setupAccessPanel() {
  const accessToggle         = document.getElementById('accessToggle');
  const floatingAccessToggle = document.getElementById('floatingAccessToggle');
  const accessPanel          = document.getElementById('accessPanel');
  const darkModeSwitch       = document.getElementById('darkModeSwitch');
  const contrastSwitch       = document.getElementById('contrastSwitch');
  const voiceSwitch          = document.getElementById('voiceSwitch');
  const fontNormalBtn        = document.getElementById('fontNormalBtn');
  const fontLargeBtn         = document.getElementById('fontLargeBtn');
  const fontXLargeBtn        = document.getElementById('fontXLargeBtn');

  function togglePanel() { if (accessPanel) accessPanel.classList.toggle('open'); }
  if (accessToggle)         accessToggle.addEventListener('click', togglePanel);
  if (floatingAccessToggle) floatingAccessToggle.addEventListener('click', togglePanel);
  if (darkModeSwitch)  darkModeSwitch.addEventListener('click', toggleDarkMode);
  if (contrastSwitch)  contrastSwitch.addEventListener('click', toggleHighContrast);
  if (fontNormalBtn)   fontNormalBtn.addEventListener('click', () => applyFontSize('normal'));
  if (fontLargeBtn)    fontLargeBtn.addEventListener('click',  () => applyFontSize('large'));
  if (fontXLargeBtn)   fontXLargeBtn.addEventListener('click', () => applyFontSize('xlarge'));

  if (voiceSwitch) {
    voiceSwitch.addEventListener('click', () => {
      voiceSwitch.classList.toggle('active');
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        if (voiceSwitch.classList.contains('active')) {
          const p = window.location.pathname.split('/').pop() || 'Inicio.html';
          const texts = {
            'Inicio.html':   'Bienvenido a Panini. Explora destacados, recomendaciones y los más vendidos.',
            'carrito.html':  'Carrito de compras. Revisa tus productos y finaliza tu compra.',
            'producto.html': 'Página de producto. Consulta el precio, descripción y disponibilidad.',
            'wishlist.html': 'Lista de deseos. Aquí están los productos que guardaste.',
            'perfil.html':   'Perfil de usuario. Gestiona tu cuenta, dirección y pedidos.',
            'login.html':    'Inicio de sesión. Accede a tu cuenta o crea una nueva.'
          };
          const u = new SpeechSynthesisUtterance(texts[p] || 'Tienda Panini México.');
          u.lang = 'es-MX';
          window.speechSynthesis.speak(u);
        }
      }
      saveAcc();
    });
  }

  // Menú móvil
  const menuToggle   = document.getElementById('menuToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const closeDrawer  = document.getElementById('closeDrawer');
  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => { mobileDrawer.classList.add('open'); mobileDrawer.setAttribute('aria-hidden','false'); });
  }
  if (closeDrawer && mobileDrawer) {
    closeDrawer.addEventListener('click', () => { mobileDrawer.classList.remove('open'); mobileDrawer.setAttribute('aria-hidden','true'); });
  }
  if (mobileDrawer) {
    mobileDrawer.addEventListener('click', e => {
      if (e.target === mobileDrawer) { mobileDrawer.classList.remove('open'); mobileDrawer.setAttribute('aria-hidden','true'); }
    });
  }
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (accessPanel) accessPanel.classList.remove('open');
      if (mobileDrawer) { mobileDrawer.classList.remove('open'); mobileDrawer.setAttribute('aria-hidden','true'); }
    }
  });
}

function setupProfileBtn() {
  const profileBtn = document.getElementById('profileBtn');
  if (profileBtn) {
    profileBtn.addEventListener('click', () => {
      window.location.href = localStorage.getItem('isLoggedIn') === 'true' ? 'perfil.html' : 'login.html';
    });
  }
}

// Aplicar inmediatamente
applyAcc();
applySystemMode();

// Setup cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
  setupAccessPanel();
  setupProfileBtn();
  updateCartBadge();
  updateWishlistBadge();
});

} // end guard