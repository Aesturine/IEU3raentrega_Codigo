const showLoginBtn = document.getElementById("showLoginBtn");
const showRegisterBtn = document.getElementById("showRegisterBtn");

const loginPanel = document.getElementById("loginPanel");
const registerPanel = document.getElementById("registerPanel");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const forgotPasswordLink = document.getElementById("forgotPasswordLink");
const alertContainer = document.getElementById("alertContainer");

const backBtn = document.getElementById("backBtn");

if (backBtn) {
  backBtn.addEventListener("click", () => {
    window.location.href = "Inicio.html";
  });
}

const STORAGE_KEY = "paniniUser";

function switchPanel(panel) {
  const isLogin = panel === "login";

  loginPanel.classList.toggle("active", isLogin);
  registerPanel.classList.toggle("active", !isLogin);

  showLoginBtn.classList.toggle("active", isLogin);
  showRegisterBtn.classList.toggle("active", !isLogin);

  clearAllErrors();
}

showLoginBtn.addEventListener("click", () => switchPanel("login"));
showRegisterBtn.addEventListener("click", () => switchPanel("register"));

document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.getAttribute("data-target");
    const input = document.getElementById(targetId);

    if (!input) return;

    input.type = input.type === "password" ? "text" : "password";
    button.textContent = input.type === "password" ? "👁" : "🙈";
  });
});

forgotPasswordLink.addEventListener("click", (event) => {
  event.preventDefault();

  const savedUser = getSavedUser();

  if (!savedUser) {
    showAlert("Primero debes crear una cuenta para usar esta opción.", "info", "Cuenta no encontrada");
    return;
  }

  showAlert(
    `Tu cuenta registrada es ${savedUser.email}. Aquí solo estamos simulando el recuperador de contraseña.`,
    "info",
    "Recuperación de contraseña"
  );
});

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAllErrors();

  const name = document.getElementById("registerName").value.trim();
  const lastName = document.getElementById("registerLastName").value.trim();
  const birthdate = document.getElementById("registerBirthdate").value;
  const gender = document.getElementById("registerGender").value;
  const email = document.getElementById("registerEmail").value.trim();
  const password = document.getElementById("registerPassword").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  let isValid = true;

  if (name === "") {
    setError("registerName", "Ingresa tu nombre.");
    isValid = false;
  }

  if (lastName === "") {
    setError("registerLastName", "Ingresa tu apellido.");
    isValid = false;
  }

  if (birthdate === "") {
    setError("registerBirthdate", "Selecciona tu fecha de nacimiento.");
    isValid = false;
  } else if (!isAdult(birthdate)) {
    setError("registerBirthdate", "Debes ser mayor de edad para crear una cuenta.");
    isValid = false;
  }

  if (gender === "") {
    setError("registerGender", "Selecciona una opción.");
    isValid = false;
  }

  if (email === "") {
    setError("registerEmail", "Ingresa tu correo electrónico.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    setError("registerEmail", "Ingresa un correo electrónico válido.");
    isValid = false;
  }

  if (password === "") {
    setError("registerPassword", "Ingresa una contraseña.");
    isValid = false;
  } else if (!isValidPassword(password)) {
    setError(
      "registerPassword",
      "La contraseña debe tener de 6 a 20 caracteres y al menos 1 número."
    );
    isValid = false;
  }

  if (confirmPassword === "") {
    setError("confirmPassword", "Confirma tu contraseña.");
    isValid = false;
  } else if (password !== confirmPassword) {
    setError("confirmPassword", "Las contraseñas no coinciden.");
    isValid = false;
  }

  if (!isValid) {
    showAlert("Revisa los campos marcados en rojo.", "error", "Formulario incompleto");
    return;
  }

  const userData = {
    name,
    lastName,
    birthdate,
    gender,
    email,
    password
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));

  showAlert("Tu cuenta fue creada con éxito. Ahora puedes iniciar sesión.", "success", "Registro exitoso");

  registerForm.reset();
  switchPanel("login");

  document.getElementById("loginEmail").value = email;
  document.getElementById("loginPassword").value = "";
});

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  clearAllErrors();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const stayConnected = document.getElementById("stayConnected").checked;

  let isValid = true;

  if (email === "") {
    setError("loginEmail", "Ingresa tu correo electrónico.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    setError("loginEmail", "Ingresa un correo válido.");
    isValid = false;
  }

  if (password === "") {
    setError("loginPassword", "Ingresa tu contraseña.");
    isValid = false;
  }

  if (!isValid) {
    showAlert("Completa los campos obligatorios.", "error", "Datos faltantes");
    return;
  }

  const savedUser = getSavedUser();

  if (!savedUser) {
    showAlert("No existe ninguna cuenta registrada. Crea una primero.", "error", "Cuenta no encontrada");
    switchPanel("register");
    return;
  }

  if (email !== savedUser.email) {
    setError("loginEmail", "Este correo no está registrado.");
    showAlert("El correo ingresado no coincide con ninguna cuenta.", "error", "Correo incorrecto");
    return;
  }

  if (password !== savedUser.password) {
    setError("loginPassword", "La contraseña no coincide con la registrada.");

    if (stayConnected) {
      showAlert(
        "La contraseña es incorrecta. Activaste 'mantenerme conectado', pero primero debes escribir la contraseña correcta.",
        "error",
        "Contraseña incorrecta"
      );
    } else {
      showAlert(
        "La contraseña es incorrecta. Si quieres, puedes marcar 'mantenerme conectado' para la próxima vez.",
        "error",
        "Contraseña incorrecta"
      );
    }

    return;
  }

  if (stayConnected) {
    localStorage.setItem("paniniStayConnected", "true");
  } else {
    localStorage.removeItem("paniniStayConnected");
  }

  showAlert(`Bienvenido/a, ${savedUser.name}. Inicio de sesión exitoso.`, "success", "Acceso concedido");

  setTimeout(() => {
    localStorage.setItem("isLoggedIn", "true");
  window.location.href = "Inicio.html"; 
  }, 1600);
});

function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

function isValidPassword(password) {
  const hasValidLength = password.length >= 6 && password.length <= 20;
  const hasNumber = /\d/.test(password);
  return hasValidLength && hasNumber;
}

function isAdult(birthdate) {
  const birth = new Date(birthdate);
  const today = new Date();

  let age = today.getFullYear() - birth.getFullYear();
  const monthDifference = today.getMonth() - birth.getMonth();
  const dayDifference = today.getDate() - birth.getDate();

  if (monthDifference < 0 || (monthDifference === 0 && dayDifference < 0)) {
    age--;
  }

  return age >= 18;
}

function setError(inputId, message) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(`${inputId}Error`);

  if (input) {
    input.classList.add("input-error");
  }

  if (error) {
    error.textContent = message;
  }
}

function clearError(inputId) {
  const input = document.getElementById(inputId);
  const error = document.getElementById(`${inputId}Error`);

  if (input) {
    input.classList.remove("input-error");
  }

  if (error) {
    error.textContent = "";
  }
}

function clearAllErrors() {
  [
    "loginEmail",
    "loginPassword",
    "registerName",
    "registerLastName",
    "registerBirthdate",
    "registerGender",
    "registerEmail",
    "registerPassword",
    "confirmPassword"
  ].forEach(clearError);
}

function getSavedUser() {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : null;
}

function showAlert(message, type = "info", title = "Aviso") {
  const alert = document.createElement("div");
  alert.className = `custom-alert ${type}`;

  let icon = "ℹ";
  if (type === "success") icon = "✅";
  if (type === "error") icon = "⚠";

  alert.innerHTML = `
    <div class="custom-alert-icon">${icon}</div>
    <div class="custom-alert-content">
      <strong>${title}</strong>
      <span>${message}</span>
    </div>
  `;

  alertContainer.appendChild(alert);

  setTimeout(() => {
    alert.style.opacity = "0";
    alert.style.transform = "translateY(-8px)";
    alert.style.transition = "0.25s ease";
  }, 3200);

  setTimeout(() => {
    alert.remove();
  }, 3600);
}