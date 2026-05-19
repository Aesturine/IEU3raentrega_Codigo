// =========================
// STORAGE KEYS
// =========================
const PROFILE_KEY = "paniniProfile";
const ADDRESS_KEY = "paniniAddress";
const NEWSLETTER_KEY = "paniniNewsletter";
const ORDERS_KEY = "paniniOrders";
const WISHLIST_KEY = "wishlistItems";
const CART_KEY = "cartItems";
const CREDIT_KEY = "paniniCredit";
const ACCESS_KEY = "paniniAccessibility";
// =========================
// DEFAULT DATA
// =========================
const defaultProfile = {
  name: "",
  lastName: "",
  email: "",
  birthdate: "",
  taxId: "",
  gender: ""
};

const defaultAddress = {
  name: "",
  lastName: "",
  phone: "",
  country: "",
  zip: "",
  street: "",
  city: "",
  state: "",
  exterior: "",
  interior: ""
};

const defaultOrders = [
  {
    id: 1,
    title: "Avengers Vol. 35",
    status: "En camino",
    price: 89,
    image: "img/avengers-36.jpeg"
  }
];

const defaultWishlist = [];

const defaultCredit = {
  balance: 0,
  points: 0
};

// =========================
// HELPERS
// =========================
function getStorage(key, fallback) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : fallback;
}

function setStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatPrice(value) {
  return `$${Number(value).toFixed(2)}`;
}

function buildFullName(profile) {
  return `${profile.name || ""} ${profile.lastName || ""}`.trim();
}

function formatBirthdate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("es-MX");
}

// =========================
// LOAD DATA
// =========================
// Si hay datos del login (paniniUser) y no hay perfil guardado, migrarlos
(function migrateLoginData() {
  const existing = localStorage.getItem(PROFILE_KEY);
  if (existing) return; // ya tiene perfil guardado
  const loginData = localStorage.getItem('paniniUser');
  if (!loginData) return;
  try {
    const u = JSON.parse(loginData);
    const migrated = {
      name:      u.name      || defaultProfile.name,
      lastName:  u.lastName  || defaultProfile.lastName,
      email:     u.email     || defaultProfile.email,
      birthdate: u.birthdate || defaultProfile.birthdate,
      taxId:     '',
      gender:    u.gender    || ''
    };
    localStorage.setItem(PROFILE_KEY, JSON.stringify(migrated));
  } catch(e) {}
})();

let profile = getStorage(PROFILE_KEY, defaultProfile);
let address = getStorage(ADDRESS_KEY, defaultAddress);
let newsletterSubscribed = getStorage(NEWSLETTER_KEY, false);
let orders = getStorage(ORDERS_KEY, defaultOrders);
let wishlist = getStorage(WISHLIST_KEY, defaultWishlist);
let credit = getStorage(CREDIT_KEY, defaultCredit);
let cartItems = getStorage(CART_KEY, []);

setStorage(PROFILE_KEY, profile);
setStorage(ADDRESS_KEY, address);
setStorage(NEWSLETTER_KEY, newsletterSubscribed);
setStorage(ORDERS_KEY, orders);
setStorage(WISHLIST_KEY, wishlist);
setStorage(CREDIT_KEY, credit);
setStorage(CART_KEY, cartItems);

// =========================
// ELEMENTS MOBILE
// =========================
const toggles = document.querySelectorAll(".section-toggle");
const cartCount = document.getElementById("cartCount");

const profileFullName = document.getElementById("profileFullName");
const viewEmail = document.getElementById("viewEmail");
const viewBirthdate = document.getElementById("viewBirthdate");

const accountView = document.getElementById("accountView");
const accountForm = document.getElementById("accountForm");
const editAccountBtn = document.getElementById("editAccountBtn");
const cancelAccountBtn = document.getElementById("cancelAccountBtn");

const inputName = document.getElementById("inputName");
const inputLastName = document.getElementById("inputLastName");
const inputEmail = document.getElementById("inputEmail");
const inputBirthdate = document.getElementById("inputBirthdate");

const newsletterStatus = document.getElementById("newsletterStatus");
const newsletterBtn = document.getElementById("newsletterBtn");

const manageAddressBtn = document.getElementById("manageAddressBtn");
const defaultAddressText = document.getElementById("defaultAddressText");

const addressForm = document.getElementById("addressForm");
const addressName = document.getElementById("addressName");
const addressLastName = document.getElementById("addressLastName");
const addressPhone = document.getElementById("addressPhone");
const addressCountry = document.getElementById("addressCountry");
const addressZip = document.getElementById("addressZip");
const addressStreet = document.getElementById("addressStreet");
const addressCity = document.getElementById("addressCity");
const addressState = document.getElementById("addressState");
const addressExterior = document.getElementById("addressExterior");
const addressInterior = document.getElementById("addressInterior");

const ordersList = document.getElementById("ordersList");
const wishlistList = document.getElementById("wishlistList");

const walletBalance = document.getElementById("walletBalance");
const rewardPoints = document.getElementById("rewardPoints");
const giftCardForm = document.getElementById("giftCardForm");
const giftCardInput = document.getElementById("giftCardInput");
const redeemPointsBtn = document.getElementById("redeemPointsBtn");

// =========================
// ELEMENTS DESKTOP
// =========================
const cartCountDesktop = document.getElementById("cartCountDesktop");

const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

const desktopProfileBtn = document.getElementById("desktopProfileBtn");

const accountFormDesktop = document.getElementById("accountFormDesktop");
const desktopName = document.getElementById("desktopName");
const desktopLastName = document.getElementById("desktopLastName");
const desktopNewsletter = document.getElementById("desktopNewsletter");
const desktopBirthdate = document.getElementById("desktopBirthdate");
const desktopTax = document.getElementById("desktopTax");
const desktopGender = document.getElementById("desktopGender");
const desktopEmail = document.getElementById("desktopEmail");

const addressFormDesktop = document.getElementById("addressFormDesktop");
const desktopAddressName = document.getElementById("desktopAddressName");
const desktopAddressLastName = document.getElementById("desktopAddressLastName");
const desktopAddressPhone = document.getElementById("desktopAddressPhone");
const desktopAddressCountry = document.getElementById("desktopAddressCountry");
const desktopAddressZip = document.getElementById("desktopAddressZip");
const desktopAddressStreet = document.getElementById("desktopAddressStreet");
const desktopAddressCity = document.getElementById("desktopAddressCity");
const desktopAddressState = document.getElementById("desktopAddressState");
const desktopAddressExterior = document.getElementById("desktopAddressExterior");
const desktopAddressInterior = document.getElementById("desktopAddressInterior");

const ordersListDesktop = document.getElementById("ordersListDesktop");
const wishlistListDesktop = document.getElementById("wishlistListDesktop");

const walletBalanceDesktop = document.getElementById("walletBalanceDesktop");
const rewardPointsDesktop = document.getElementById("rewardPointsDesktop");
const giftCardFormDesktop = document.getElementById("giftCardFormDesktop");
const giftCardInputDesktop = document.getElementById("giftCardInputDesktop");
const redeemPointsBtnDesktop = document.getElementById("redeemPointsBtnDesktop");

// =========================
// ACCESSIBILITY ELEMENTS (vars locales — shared.js ya maneja el panel)
// =========================
// accessToggle, accessPanel, darkModeSwitch, contrastSwitch -> gestionados por panini-shared.js

const logoutBtn = document.getElementById("logoutBtn");
const logoutBtnMobile = document.getElementById("logoutBtnMobile");

// =========================
// MOBILE ACCORDIONS
// =========================
toggles.forEach(toggle => {
  toggle.addEventListener("click", () => {
    const targetId = toggle.dataset.target;

    if (!targetId) return;

    const panel = document.getElementById(targetId);
    if (!panel) return;

    const isOpen = panel.classList.contains("open");

    document.querySelectorAll(".section-panel").forEach(p => p.classList.remove("open"));
    document.querySelectorAll(".section-toggle").forEach(t => t.classList.remove("active"));

    if (!isOpen) {
      panel.classList.add("open");
      toggle.classList.add("active");
    }
  });
});

// =========================
// DESKTOP TABS
// =========================
tabButtons.forEach(button => {
  button.addEventListener("click", () => {
    const target = button.dataset.tab;

    if (!target) return;

    tabButtons.forEach(btn => btn.classList.remove("active"));
    tabPanels.forEach(panel => panel.classList.remove("active"));

    button.classList.add("active");

    const targetPanel = document.getElementById(target);
    if (targetPanel) {
      targetPanel.classList.add("active");
    }
  });
});


function openWishlistTabFromURL() {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get("tab");

  if (tab !== "wishlist") return;

  tabButtons.forEach(btn => btn.classList.remove("active"));
  tabPanels.forEach(panel => panel.classList.remove("active"));

  const wishlistBtn = document.getElementById("wishlistDesktopTabBtn");
  const wishlistPanel = document.getElementById("tab-deseos");

  if (wishlistBtn) wishlistBtn.classList.add("active");
  if (wishlistPanel) wishlistPanel.classList.add("active");

  const wishlistMobilePanel = document.getElementById("wishlistPanel");
  const wishlistMobileToggle = document.querySelector('[data-target="wishlistPanel"]');

  if (wishlistMobilePanel) wishlistMobilePanel.classList.add("open");
  if (wishlistMobileToggle) wishlistMobileToggle.classList.add("active");
}
// =========================
// HELPERS RENDER
// =========================
function updateCartCount() {
  const total = cartItems.reduce((acc, item) => acc + (item.quantity || 1), 0);

  // Soporte para header antiguo y nuevo
  if (cartCount) cartCount.textContent = total;
  if (cartCountDesktop) cartCountDesktop.textContent = total;
  const cartBadge = document.getElementById('cartBadge');
  if (cartBadge) { cartBadge.textContent = total; cartBadge.classList.toggle('hidden', total === 0); }
}

function renderProfile() {
  // mobile
  if (profileFullName) profileFullName.textContent = buildFullName(profile);
  if (viewEmail) viewEmail.textContent = profile.email || "Sin correo";
  if (viewBirthdate) {
    viewBirthdate.textContent = profile.birthdate ? formatBirthdate(profile.birthdate) : "Sin fecha registrada";
  }

  if (inputName) inputName.value = profile.name || "";
  if (inputLastName) inputLastName.value = profile.lastName || "";
  if (inputEmail) inputEmail.value = profile.email || "";
  if (inputBirthdate) inputBirthdate.value = profile.birthdate || "";

  // desktop
  if (desktopName) desktopName.value = profile.name || "";
  if (desktopLastName) desktopLastName.value = profile.lastName || "";
  if (desktopBirthdate) desktopBirthdate.value = profile.birthdate || "";
  if (desktopEmail) desktopEmail.value = profile.email || "";
  if (desktopTax) desktopTax.value = profile.taxId || "";
  if (desktopGender) desktopGender.value = profile.gender || "";
  if (desktopNewsletter) desktopNewsletter.checked = newsletterSubscribed;
}

function renderNewsletter() {
  if (newsletterStatus && newsletterBtn) {
    if (newsletterSubscribed) {
      newsletterStatus.textContent = "Ya estás suscrito a nuestro boletín";
      newsletterBtn.textContent = "Cancelar suscripción";
    } else {
      newsletterStatus.textContent = "No estás suscrito a nuestro boletín";
      newsletterBtn.textContent = "¿Deseas suscribirte?";
    }
  }

  if (desktopNewsletter) {
    desktopNewsletter.checked = newsletterSubscribed;
  }
}

function renderAddressPreview() {
  if (!defaultAddressText) return;

  const hasAddress = address.street || address.city || address.country;

  if (!hasAddress) {
    defaultAddressText.textContent = "No ha establecido una dirección de envío predeterminada";
    return;
  }

  defaultAddressText.textContent =
    `${address.street || ""} ${address.exterior || ""}, ${address.city || ""}, ${address.state || ""}, ${address.country || ""}, CP ${address.zip || ""}`.trim();
}

function fillAddressForms() {
  // mobile
  if (addressName) addressName.value = address.name || "";
  if (addressLastName) addressLastName.value = address.lastName || "";
  if (addressPhone) addressPhone.value = address.phone || "";
  if (addressCountry) addressCountry.value = address.country || "";
  if (addressZip) addressZip.value = address.zip || "";
  if (addressStreet) addressStreet.value = address.street || "";
  if (addressCity) addressCity.value = address.city || "";
  if (addressState) addressState.value = address.state || "";
  if (addressExterior) addressExterior.value = address.exterior || "";
  if (addressInterior) addressInterior.value = address.interior || "";

  // desktop
  if (desktopAddressName) desktopAddressName.value = address.name || "";
  if (desktopAddressLastName) desktopAddressLastName.value = address.lastName || "";
  if (desktopAddressPhone) desktopAddressPhone.value = address.phone || "";
  if (desktopAddressCountry) desktopAddressCountry.value = address.country || "";
  if (desktopAddressZip) desktopAddressZip.value = address.zip || "";
  if (desktopAddressStreet) desktopAddressStreet.value = address.street || "";
  if (desktopAddressCity) desktopAddressCity.value = address.city || "";
  if (desktopAddressState) desktopAddressState.value = address.state || "";
  if (desktopAddressExterior) desktopAddressExterior.value = address.exterior || "";
  if (desktopAddressInterior) desktopAddressInterior.value = address.interior || "";
}

function attachReorderEvents(selector) {
  document.querySelectorAll(selector).forEach(btn => {
    btn.addEventListener("click", () => {
      const orderId = Number(btn.dataset.id);
      const order = orders.find(item => item.id === orderId);
      if (!order) return;

      const existing = cartItems.find(item => item.id === order.id);

      if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
      } else {
        cartItems.push({
        id: order.id,
        name: order.title,
        price: order.price,
        image: order.image,
        quantity: 1
      });
      }

      setStorage(CART_KEY, cartItems);
      updateCartCount();
      alert("Producto agregado otra vez al carrito.");
    });
  });
}

function renderOrders() {
  const emptyMarkup = `<div class="empty-state">Aún no tienes pedidos.</div>`;

  if (ordersList) {
    if (!orders.length) {
      ordersList.innerHTML = emptyMarkup;
    } else {
      ordersList.innerHTML = orders.map(order => `
        <article class="order-card">
          <img class="item-cover" src="${order.image}" alt="${order.title}">
          <div class="item-info">
            <h3 class="item-title">${order.title}</h3>
            <p class="item-status">Estado: ${order.status}</p>
            <div class="item-actions">
              <button class="small-btn green-btn reorder-btn" data-id="${order.id}">Volver a comprar</button>
            </div>
          </div>
        </article>
      `).join("");
    }
  }

  if (ordersListDesktop) {
    if (!orders.length) {
      ordersListDesktop.innerHTML = emptyMarkup;
    } else {
      ordersListDesktop.innerHTML = orders.map(order => `
        <article class="desktop-order-card">
          <img src="${order.image}" alt="${order.title}">
          <div class="desktop-item-info">
            <h3>${order.title}</h3>
            <p>Estado: ${order.status}</p>
          </div>
          <div class="desktop-item-actions">
            <button class="small-btn green-btn reorder-btn-desktop" data-id="${order.id}">Volver a comprar</button>
          </div>
        </article>
      `).join("");
    }
  }

  attachReorderEvents(".reorder-btn");
  attachReorderEvents(".reorder-btn-desktop");
}

function attachWishlistEvents() {
  document.querySelectorAll(".add-cart-btn, .add-cart-btn-desktop").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const product = wishlist.find(item => item.id === id);
      if (!product) return;

      const existing = cartItems.find(item => item.id === product.id);

      if (existing) {
        existing.quantity = (existing.quantity || 1) + 1;
      } else {
        cartItems.push({
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          quantity: 1
        });
      }

      setStorage(CART_KEY, cartItems);
      updateCartCount();
      alert("Producto añadido al carrito.");
    });
  });

  document.querySelectorAll(".buy-now-btn, .buy-now-btn-desktop").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      const product = wishlist.find(item => item.id === id);
      if (!product) return;

      const checkoutItem = [{
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: 1
      }];

      localStorage.setItem("checkoutItems", JSON.stringify(checkoutItem));
      window.location.href = "carrito.html?modo=buyNow";
    });
  });

  document.querySelectorAll(".remove-wishlist-btn, .remove-wishlist-btn-desktop").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.id;
      wishlist = wishlist.filter(item => item.id !== id);
      setStorage(WISHLIST_KEY, wishlist);
      renderWishlist();
    });
  });
}

function renderWishlist() {
  const emptyMarkup = `<div class="empty-state">Tu lista de deseos está vacía.</div>`;

  if (wishlistList) {
    if (!wishlist.length) {
      wishlistList.innerHTML = emptyMarkup;
    } else {
      wishlistList.innerHTML = wishlist.map(item => `
        <article class="wishlist-card">
          <img class="item-cover" src="${item.image}" alt="${item.name}">
          <div class="item-info">
            <h3 class="item-title">${item.name}</h3>
            <p class="item-price">${formatPrice(item.price)}</p>
            <div class="item-actions">
              <button class="small-btn green-btn add-cart-btn" data-id="${item.id}">Añadir al carrito</button>
              <button class="small-btn green-btn buy-now-btn" data-id="${item.id}">Comprar ahora</button>
              <button class="small-btn dark-btn remove-wishlist-btn" data-id="${item.id}">Quitar</button>
            </div>
          </div>
        </article>
      `).join("");
    }
  }

  if (wishlistListDesktop) {
    if (!wishlist.length) {
      wishlistListDesktop.innerHTML = emptyMarkup;
    } else {
      wishlistListDesktop.innerHTML = wishlist.map(item => `
        <article class="desktop-wishlist-card">
          <img src="${item.image}" alt="${item.name}">
          <div class="desktop-item-info">
            <h3>${item.name}</h3>
            <p>${formatPrice(item.price)}</p>
          </div>
          <div class="desktop-item-actions">
            <button class="small-btn green-btn add-cart-btn-desktop" data-id="${item.id}">Añadir al carrito</button>
            <button class="small-btn green-btn buy-now-btn-desktop" data-id="${item.id}">Comprar ahora</button>
            <button class="small-btn dark-btn remove-wishlist-btn-desktop" data-id="${item.id}">Quitar</button>
          </div>
        </article>
      `).join("");
    }
  }

  attachWishlistEvents();
  updateWishlistCount();
}

function renderCredit() {
  if (walletBalance) walletBalance.textContent = `Su saldo: ${formatPrice(credit.balance)}`;
  if (rewardPoints) rewardPoints.textContent = `Su saldo: ${credit.points} puntos`;

  if (walletBalanceDesktop) walletBalanceDesktop.textContent = `Su saldo: ${formatPrice(credit.balance)}`;
  if (rewardPointsDesktop) rewardPointsDesktop.textContent = `Su saldo: ${credit.points} puntos`;
}

// =========================
// MOBILE ACCOUNT EVENTS
// =========================
if (editAccountBtn) {
  editAccountBtn.addEventListener("click", () => {
    if (accountView) accountView.classList.add("hidden");
    if (accountForm) accountForm.classList.remove("hidden");
  });
}

if (cancelAccountBtn) {
  cancelAccountBtn.addEventListener("click", () => {
    if (accountView) accountView.classList.remove("hidden");
    if (accountForm) accountForm.classList.add("hidden");
    renderProfile();
  });
}

if (accountForm) {
  accountForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = inputName.value.trim();
    const lastName = inputLastName.value.trim();
    const email = inputEmail.value.trim();
    const birthdate = inputBirthdate.value;

    if (!name || !lastName || !email) {
      alert("Completa nombre, apellido y correo.");
      return;
    }

    profile = {
      ...profile,
      name,
      lastName,
      email,
      birthdate
    };

    setStorage(PROFILE_KEY, profile);
    renderProfile();

    if (accountView) accountView.classList.remove("hidden");
    if (accountForm) accountForm.classList.add("hidden");

    alert("Información actualizada correctamente.");
  });
}

// =========================
// DESKTOP ACCOUNT EVENTS
// =========================
if (accountFormDesktop) {
  accountFormDesktop.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = desktopName.value.trim();
    const lastName = desktopLastName.value.trim();
    const email = desktopEmail.value.trim();
    const birthdate = desktopBirthdate.value;
    const taxId = desktopTax.value.trim();
    const gender = desktopGender.value;
    const subscribed = desktopNewsletter.checked;

    if (!name || !lastName || !email) {
      alert("Completa nombre, apellido y correo.");
      return;
    }

    profile = {
      ...profile,
      name,
      lastName,
      email,
      birthdate,
      taxId,
      gender
    };

    newsletterSubscribed = subscribed;

    setStorage(PROFILE_KEY, profile);
    setStorage(NEWSLETTER_KEY, newsletterSubscribed);

    renderProfile();
    renderNewsletter();

    alert("Información actualizada correctamente.");
  });
}

// =========================
// NEWSLETTER
// =========================
if (newsletterBtn) {
  newsletterBtn.addEventListener("click", () => {
    newsletterSubscribed = !newsletterSubscribed;
    setStorage(NEWSLETTER_KEY, newsletterSubscribed);
    renderNewsletter();
  });
}

// =========================
// ADDRESS EVENTS
// =========================
if (manageAddressBtn) {
  manageAddressBtn.addEventListener("click", () => {
    const direccionToggle = document.querySelector('[data-target="direccionPanel"]');
    if (direccionToggle) direccionToggle.click();
  });
}

if (addressForm) {
  addressForm.addEventListener("submit", (e) => {
    e.preventDefault();

    address = {
      name: addressName.value.trim(),
      lastName: addressLastName.value.trim(),
      phone: addressPhone.value.trim(),
      country: addressCountry.value.trim(),
      zip: addressZip.value.trim(),
      street: addressStreet.value.trim(),
      city: addressCity.value.trim(),
      state: addressState.value.trim(),
      exterior: addressExterior.value.trim(),
      interior: addressInterior.value.trim()
    };

    setStorage(ADDRESS_KEY, address);
    fillAddressForms();
    renderAddressPreview();
    alert("Dirección guardada correctamente.");
  });
}

if (addressFormDesktop) {
  addressFormDesktop.addEventListener("submit", (e) => {
    e.preventDefault();

    address = {
      name: desktopAddressName.value.trim(),
      lastName: desktopAddressLastName.value.trim(),
      phone: desktopAddressPhone.value.trim(),
      country: desktopAddressCountry.value.trim(),
      zip: desktopAddressZip.value.trim(),
      street: desktopAddressStreet.value.trim(),
      city: desktopAddressCity.value.trim(),
      state: desktopAddressState.value.trim(),
      exterior: desktopAddressExterior.value.trim(),
      interior: desktopAddressInterior.value.trim()
    };

    setStorage(ADDRESS_KEY, address);
    fillAddressForms();
    renderAddressPreview();
    alert("Dirección guardada correctamente.");
  });
}

// =========================
// CREDIT / GIFT CARD
// =========================
function applyGiftCard(code) {
  if (!code) {
    alert("Ingresa un código.");
    return false;
  }

  if (code === "PANINI100") {
    credit.balance += 100;
    setStorage(CREDIT_KEY, credit);
    renderCredit();
    alert("Tarjeta regalo aplicada: +$100");
    return true;
  }

  alert("Código no válido.");
  return false;
}

if (giftCardForm) {
  giftCardForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = giftCardInput.value.trim().toUpperCase();
    const success = applyGiftCard(code);
    if (success) giftCardInput.value = "";
  });
}

if (giftCardFormDesktop) {
  giftCardFormDesktop.addEventListener("submit", (e) => {
    e.preventDefault();
    const code = giftCardInputDesktop.value.trim().toUpperCase();
    const success = applyGiftCard(code);
    if (success) giftCardInputDesktop.value = "";
  });
}

function redeemPoints() {
  if (credit.points < 10) {
    alert("Necesitas al menos 10 puntos para canjear.");
    return;
  }

  credit.points -= 10;
  credit.balance += 50;
  setStorage(CREDIT_KEY, credit);
  renderCredit();
  alert("Canje realizado: 10 puntos = $50 de saldo.");
}

if (redeemPointsBtn) {
  redeemPointsBtn.addEventListener("click", redeemPoints);
}

if (redeemPointsBtnDesktop) {
  redeemPointsBtnDesktop.addEventListener("click", redeemPoints);
}

// =========================
// PROFILE BTN DESKTOP
// =========================
if (desktopProfileBtn) {
  desktopProfileBtn.addEventListener("click", () => {
    window.location.href = "perfil.html";
  });
}


function getAccessibilitySettings() {
  return getStorage(ACCESS_KEY, {
    darkMode: false,
    highContrast: false,
    largeText: false
  });
}

function applyAccessibility(settings) {
  // panini-shared.js maneja dark-mode y high-contrast via toggleDarkMode/toggleHighContrast
  // Aquí solo sincronizamos el estado visual de los switches si existen
  const dms = document.getElementById("darkModeSwitch");
  const cs  = document.getElementById("contrastSwitch");
  if (dms && dms.type === "checkbox") dms.checked = settings.darkMode;
  if (cs  && cs.type  === "checkbox") cs.checked  = settings.highContrast;
}

function saveAccessibilityFromControls() {
  const dms = document.getElementById("darkModeSwitch");
  const cs  = document.getElementById("contrastSwitch");
  const settings = {
    darkMode:     dms ? dms.checked : false,
    highContrast: cs  ? cs.checked  : false,
    largeText:    false
  };
  setStorage(ACCESS_KEY, settings);
  applyAccessibility(settings);
}

function setupAccessibility() {
  // Panel, dark mode, contraste, menú móvil y profileBtn -> gestionados por panini-shared.js
  // Solo aplicamos el estado guardado localmente
  const saved = getAccessibilitySettings();
  applyAccessibility(saved);
}

function logoutUser() {
  localStorage.removeItem(PROFILE_KEY);
  localStorage.removeItem(ADDRESS_KEY);
  localStorage.removeItem(NEWSLETTER_KEY);
  localStorage.removeItem(CREDIT_KEY);
  localStorage.removeItem(WISHLIST_KEY);
  localStorage.removeItem(CART_KEY);
  localStorage.removeItem("isLoggedIn");
  localStorage.removeItem("paniniLoggedIn");


  alert("Sesión cerrada correctamente.");
  window.location.href = "login.html";
}

function setupLogout() {
  if (logoutBtn) {
    logoutBtn.addEventListener("click", logoutUser);
  }

  if (logoutBtnMobile) {
    logoutBtnMobile.addEventListener("click", logoutUser);
  }
}

function updateWishlistCount() {
  const total = wishlist.length;

  const wishlistBadge = document.getElementById("wishlistBadge");
  const wishlistBadgeDesktop = document.getElementById("wishlistBadgeDesktop");

  if (wishlistBadge) { wishlistBadge.textContent = total; wishlistBadge.classList.toggle('hidden', total === 0); }
  if (wishlistBadgeDesktop) { wishlistBadgeDesktop.textContent = total; wishlistBadgeDesktop.classList.toggle('hidden', total === 0); }
}

// =========================
// INIT
// =========================
function init() {
  wishlist = getStorage(WISHLIST_KEY, []);
  cartItems = getStorage(CART_KEY, []);

  renderProfile();
  renderNewsletter();
  renderAddressPreview();
  fillAddressForms();
  renderOrders();
  renderWishlist();
  renderCredit();
  updateCartCount();
  updateWishlistCount();
  openWishlistTabFromURL();
  setupAccessibility();
  setupLogout();
}

function updateWishlistCount() {
  const total = wishlist.length;

  const wishlistBadge = document.getElementById("wishlistBadge");
  const wishlistBadgeDesktop = document.getElementById("wishlistBadgeDesktop");

  if (wishlistBadge) { wishlistBadge.textContent = total; wishlistBadge.classList.toggle('hidden', total === 0); }
  if (wishlistBadgeDesktop) { wishlistBadgeDesktop.textContent = total; wishlistBadgeDesktop.classList.toggle('hidden', total === 0); }
}

init();

// Dashboard se inicializa por DOMContentLoaded en el bloque al final del archivo

// =============================================
// DASHBOARD DINÁMICO — renderizar al cargar
// =============================================
document.addEventListener('DOMContentLoaded', () => {
  if (typeof renderDashboard === 'function') renderDashboard();
});
// =============================================
// DASHBOARD DINÁMICO
// =============================================
function renderDashboard() {
  const prof    = getStorage(PROFILE_KEY, defaultProfile);
  const cart    = getStorage(CART_KEY, []);
  const wl      = getStorage(WISHLIST_KEY, []);
  const ords    = getStorage(ORDERS_KEY, defaultOrders);
  const cred    = getStorage(CREDIT_KEY, defaultCredit);

  const hour = new Date().getHours();
  let greeting = '¡Hola!';
  if (hour >= 6  && hour < 12) greeting = '¡Buenos días!';
  if (hour >= 12 && hour < 19) greeting = '¡Buenas tardes!';
  if (hour >= 19 || hour < 6)  greeting = '¡Buenas noches!';

  const cartTotal = cart.reduce((s, i) => s + Number(i.quantity || 0), 0);

  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('dashGreeting',   greeting);
  set('dashName',       (prof.name || 'Usuario') + ' ' + (prof.lastName || ''));
  set('dashCartCount',  cartTotal + ' producto' + (cartTotal !== 1 ? 's' : ''));
  set('dashWishCount',  wl.length + ' guardado' + (wl.length !== 1 ? 's' : ''));
  set('dashOrderCount', ords.length + ' pedido'  + (ords.length !== 1 ? 's' : ''));
  set('dashBalance',    '$' + Number(cred.balance).toFixed(2));
  set('dashPoints',     cred.points + ' pts');
}

document.addEventListener('DOMContentLoaded', () => {
  renderDashboard();
});