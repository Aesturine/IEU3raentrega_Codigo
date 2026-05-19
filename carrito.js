// [Accesibilidad y panel gestionados por panini-shared.js]

const cartList = document.getElementById('cartList');
const itemCountText = document.getElementById('itemCountText');
const clearCartBtn = document.getElementById('clearCartBtn');

const calcShippingBtn = document.getElementById('calcShippingBtn');

const subtotalValue = document.getElementById('subtotalValue');
const shippingValue = document.getElementById('shippingValue');
const totalValue = document.getElementById('totalValue');
const discountValue = document.getElementById('discountValue');

const shippingRow = document.getElementById('shippingRow');
const discountRow = document.getElementById('discountRow');

const checkoutBtn = document.getElementById('checkoutBtn');

const discountCodeInput = document.getElementById('discountCode');
const zipCodeInput = document.getElementById('zipCode');
const applyDiscountBtn = document.getElementById('applyDiscountBtn');
const discountAlert = document.getElementById('discountAlert');
const zipAlert = document.getElementById('zipAlert');

let currentShippingCost = 0;
let currentDiscountAmount = 0;
let discountApplied = false;
let shippingApplied = false;

function getCartItems() {
  return JSON.parse(localStorage.getItem('cartItems')) || [];
}

function saveCartItems(items) {
  localStorage.setItem('cartItems', JSON.stringify(items));
}

function getBuyNowItem() {
  return JSON.parse(localStorage.getItem('buyNowItem'));
}

function getCartMode() {
  const params = new URLSearchParams(window.location.search);
  return params.get('modo') === 'buyNow' ? 'buyNow' : 'cart';
}

function getActiveItems() {
  if (getCartMode() === 'buyNow') {
    const item = getBuyNowItem();
    return item ? [item] : [];
  }

  return getCartItems();
}

function saveActiveItems(items) {
  if (getCartMode() === 'buyNow') {
    if (items.length > 0) {
      localStorage.setItem('buyNowItem', JSON.stringify(items[0]));
    } else {
      localStorage.removeItem('buyNowItem');
    }
    return;
  }

  saveCartItems(items);
}

function parsePrice(priceText) {
  if (typeof priceText === 'number') return priceText;
  return Number(String(priceText).replace(/[^0-9.]/g, '')) || 0;
}

function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (!badge) return;

  const items = getActiveItems();
  const totalQty = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);

  badge.textContent = totalQty;
  badge.classList.toggle('hidden', totalQty === 0);
}

function getCartSubtotal() {
  const items = getActiveItems();

  return items.reduce((sum, item) => {
    return sum + parsePrice(item.price) * item.quantity;
  }, 0);
}

function calculateShippingByZip(zipCode, subtotal) {
  if (!/^\d{5}$/.test(zipCode)) {
    return 0;
  }

  const firstTwoDigits = parseInt(zipCode.slice(0, 2), 10);

  if (subtotal >= 999) {
    return 0;
  }

  if (firstTwoDigits >= 1 && firstTwoDigits <= 27) {
    return 90;
  }

  if (firstTwoDigits >= 28 && firstTwoDigits <= 61) {
    return 75;
  }

  return 110;
}

function calculateDiscount(code, subtotal) {
  const clean = code.trim().toUpperCase();

  if (!validateDiscountCode(clean).valid) {
    return 0;
  }

  if (clean === 'AB1C2D3') {
    return subtotal * 0.10;
  }

  if (clean === 'X1Y2Z3W') {
    return 50;
  }

  return subtotal * 0.15;
}

function updateTotals() {
  const subtotal = getCartSubtotal();

  if (subtotalValue) {
    subtotalValue.textContent = formatCurrency(subtotal);
  }

  if (discountApplied && currentDiscountAmount > 0) {
    if (discountRow) {
      discountRow.style.display = 'flex';
    }

    if (discountValue) {
      discountValue.textContent = `-${formatCurrency(currentDiscountAmount)}`;
    }
  } else {
    if (discountRow) {
      discountRow.style.display = 'none';
    }

    if (discountValue) {
      discountValue.textContent = '-$0.00';
    }
  }

  if (shippingApplied) {
    if (shippingRow) {
      shippingRow.style.display = 'flex';
    }

    if (shippingValue) {
      shippingValue.textContent = formatCurrency(currentShippingCost);
    }
  } else {
    if (shippingRow) {
      shippingRow.style.display = 'none';
    }

    if (shippingValue) {
      shippingValue.textContent = '$0.00';
    }
  }

  const total = Math.max(0, subtotal - currentDiscountAmount + currentShippingCost);

  if (totalValue) {
    totalValue.textContent = formatCurrency(total);
  }
}

function bindCartButtons() {
  document.querySelectorAll('.minus-item').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.index);
      const items = getActiveItems();

      if (!items[index]) return;

      if (items[index].quantity > 1) {
        items[index].quantity -= 1;
      } else {
        items.splice(index, 1);
      }

      saveActiveItems(items);
      renderCart();
    });
  });

  document.querySelectorAll('.plus-item').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.index);
      const items = getActiveItems();

      if (!items[index]) return;

      items[index].quantity += 1;
      saveActiveItems(items);
      renderCart();
    });
  });

  document.querySelectorAll('.delete-item').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.index);
      const items = getActiveItems();

      if (!items[index]) return;

      items.splice(index, 1);
      saveActiveItems(items);
      renderCart();
    });
  });
}

function renderCart() {
  const items = getActiveItems();

  if (itemCountText) {
    const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
    itemCountText.textContent = `${totalQty} producto${totalQty === 1 ? '' : 's'}`;
  }

  if (!cartList) return;

  cartList.innerHTML = '';

  if (items.length === 0) {
    cartList.innerHTML = `<p class="empty-cart-text">No hay productos en el carrito.</p>`;
    updateTotals();
    updateCartBadge();
    return;
  }

  items.forEach((item, index) => {
    const unitPrice = parsePrice(item.price);
    const subtotal = unitPrice * item.quantity;

    const article = document.createElement('article');
    article.className = 'cart-item';

    article.innerHTML = `
      <img src="${item.image}" alt="${item.name}" class="cart-item-image">

      <div class="cart-item-info">
        <h2>${item.name}</h2>
        <div class="cart-prices">
          <div>
            <span class="label">Precio unitario</span>
            <span class="value">${formatCurrency(unitPrice)}</span>
          </div>
          <div>
            <span class="label">Total parcial</span>
            <span class="value">${formatCurrency(subtotal)}</span>
          </div>
        </div>
      </div>

      <div class="cart-item-actions">
        <div class="quantity-box">
          <button type="button" class="qty-btn minus-item" data-index="${index}">−</button>
          <span>${item.quantity}</span>
          <button type="button" class="qty-btn plus-item" data-index="${index}">+</button>
        </div>

        <button type="button" class="delete-btn delete-item" data-index="${index}" aria-label="Eliminar producto">🗑</button>
      </div>
    `;

    cartList.appendChild(article);
  });

  bindCartButtons();
  updateTotals();
  updateCartBadge();
}

function userIsLoggedIn() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser'));
  return !!currentUser;
}

if (checkoutBtn) {
  checkoutBtn.addEventListener('click', () => {
    const items = getActiveItems();

    if (items.length === 0) {
      alert('Tu carrito está vacío.');
      return;
    }

    if (!userIsLoggedIn()) {
      alert('Debes iniciar sesión para finalizar tu compra.');
      localStorage.setItem('redirectAfterLogin', window.location.href);
      window.location.href = 'login.html';
      return;
    }

    window.location.href = 'checkout.html';
  });
}

if (clearCartBtn) {
  clearCartBtn.addEventListener('click', () => {
    if (getCartMode() === 'buyNow') {
      localStorage.removeItem('buyNowItem');
    } else {
      localStorage.removeItem('cartItems');
    }
    renderCart();
  });
}

// [Panel accesibilidad gestionado por panini-shared.js]

function showFieldAlert(element, type, message) {
  if (!element) return;
  element.className = `field-alert ${type}`;
  element.textContent = message;
}

function hideFieldAlert(element) {
  if (!element) return;
  element.className = 'field-alert hidden';
  element.textContent = '';
}

function setFieldState(input, state) {
  if (!input) return;

  input.classList.remove('valid', 'invalid');

  if (state === 'valid') {
    input.classList.add('valid');
  } else if (state === 'invalid') {
    input.classList.add('invalid');
  }
}

function validateMexZipCode(value) {
  const clean = value.trim();

  if (clean.length === 0) {
    return {
      valid: false,
      type: 'info',
      message: 'Ingresa un código postal mexicano de 5 dígitos.'
    };
  }

  if (!/^\d{5}$/.test(clean)) {
    return {
      valid: false,
      type: 'error',
      message: 'El código postal debe tener exactamente 5 números.'
    };
  }

  return {
    valid: true,
    type: 'success',
    message: 'Código postal válido.'
  };
}

function validateDiscountCode(value) {
  const clean = value.trim().toUpperCase();

  if (clean.length === 0) {
    return {
      valid: false,
      type: 'info',
      message: 'Escribe un código de 7 caracteres con 4 letras y 3 números.'
    };
  }

  if (!/^[A-Z0-9]+$/.test(clean)) {
    return {
      valid: false,
      type: 'error',
      message: 'Solo se permiten letras y números.'
    };
  }

  if (clean.length !== 7) {
    return {
      valid: false,
      type: 'error',
      message: 'El código debe tener exactamente 7 caracteres.'
    };
  }

  const totalLetters = (clean.match(/[A-Z]/g) || []).length;
  const totalNumbers = (clean.match(/\d/g) || []).length;

  if (totalLetters !== 4 || totalNumbers !== 3) {
    return {
      valid: false,
      type: 'error',
      message: 'El código debe contener 4 letras y 3 números en cualquier orden.'
    };
  }

  return {
    valid: true,
    type: 'success',
    message: 'Código de descuento válido.'
  };
}

if (discountCodeInput) {
  discountCodeInput.addEventListener('input', () => {
    let value = discountCodeInput.value.toUpperCase();

    value = value.replace(/[^A-Z0-9]/g, '');
    value = value.slice(0, 7);

    discountCodeInput.value = value;

    discountApplied = false;
    currentDiscountAmount = 0;
    updateTotals();

    const result = validateDiscountCode(value);

    if (value.length === 0) {
      setFieldState(discountCodeInput, '');
      showFieldAlert(discountAlert, 'info', result.message);
      return;
    }

    if (result.valid) {
      setFieldState(discountCodeInput, 'valid');
      showFieldAlert(discountAlert, 'success', result.message);
    } else {
      setFieldState(discountCodeInput, 'invalid');
      showFieldAlert(discountAlert, result.type, result.message);
    }
  });

  discountCodeInput.addEventListener('blur', () => {
    if (discountCodeInput.value.trim() === '') {
      hideFieldAlert(discountAlert);
      setFieldState(discountCodeInput, '');
    }
  });
}

if (zipCodeInput) {
  zipCodeInput.addEventListener('input', () => {
    let value = zipCodeInput.value;

    value = value.replace(/\D/g, '');
    value = value.slice(0, 5);

    zipCodeInput.value = value;

    shippingApplied = false;
    currentShippingCost = 0;
    localStorage.removeItem('shippingCost');
    updateTotals();

    const result = validateMexZipCode(value);

    if (value.length === 0) {
      setFieldState(zipCodeInput, '');
      showFieldAlert(zipAlert, 'info', result.message);
      return;
    }

    if (result.valid) {
      setFieldState(zipCodeInput, 'valid');
      showFieldAlert(zipAlert, 'success', result.message);
    } else {
      setFieldState(zipCodeInput, 'invalid');
      showFieldAlert(zipAlert, result.type, result.message);
    }
  });

  zipCodeInput.addEventListener('blur', () => {
    if (zipCodeInput.value.trim() === '') {
      hideFieldAlert(zipAlert);
      setFieldState(zipCodeInput, '');
    }
  });
}

if (applyDiscountBtn) {
  applyDiscountBtn.addEventListener('click', () => {
    const code = discountCodeInput.value.trim();
    const result = validateDiscountCode(code);
    const subtotal = getCartSubtotal();

    if (!result.valid) {
      discountApplied = false;
      currentDiscountAmount = 0;
      setFieldState(discountCodeInput, 'invalid');
      showFieldAlert(discountAlert, 'error', result.message);
      updateTotals();
      return;
    }

    currentDiscountAmount = calculateDiscount(code, subtotal);

    if (currentDiscountAmount > 0) {
      discountApplied = true;
      setFieldState(discountCodeInput, 'valid');
      showFieldAlert(
        discountAlert,
        'success',
        `Código aplicado correctamente. Descuento: ${formatCurrency(currentDiscountAmount)}`
      );
    } else {
      discountApplied = false;
      currentDiscountAmount = 0;
      setFieldState(discountCodeInput, 'invalid');
      showFieldAlert(discountAlert, 'error', 'Este código no tiene descuento disponible.');
    }

    updateTotals();
  });
}

if (calcShippingBtn) {
  calcShippingBtn.addEventListener('click', () => {
    const zip = zipCodeInput.value.trim();
    const result = validateMexZipCode(zip);
    const subtotal = getCartSubtotal();

    if (!result.valid) {
      shippingApplied = false;
      currentShippingCost = 0;
      setFieldState(zipCodeInput, 'invalid');
      showFieldAlert(zipAlert, 'error', result.message);
      updateTotals();
      return;
    }

    currentShippingCost = calculateShippingByZip(zip, subtotal);
    shippingApplied = true;

    localStorage.setItem('shippingCost', JSON.stringify(currentShippingCost));
    localStorage.setItem('shippingPostalCode', zip);

    setFieldState(zipCodeInput, 'valid');
    showFieldAlert(
      zipAlert,
      'success',
      currentShippingCost === 0
        ? 'Código postal válido. Tu envío es gratis.'
        : `Código postal válido. Envío calculado: ${formatCurrency(currentShippingCost)}`
    );

    updateTotals();
  });
}

function loadSavedShipping() {
  const savedShipping = JSON.parse(localStorage.getItem('shippingCost'));
  const savedPostalCode = localStorage.getItem('shippingPostalCode');

  if (typeof savedShipping === 'number') {
    currentShippingCost = savedShipping;
    shippingApplied = true;
  }

  if (zipCodeInput && savedPostalCode) {
    zipCodeInput.value = savedPostalCode;
    setFieldState(zipCodeInput, 'valid');
  }
}

loadSavedShipping();
renderCart();
// [ProfileBtn y wishlist badge gestionados por panini-shared.js]