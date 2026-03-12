import { loginUser, registerUser, getCurrentUser } from "./auth.js";

const elements = {
  username: document.getElementById("username"),
  password: document.getElementById("password"),
  login: document.getElementById("login-btn"),
  register: document.getElementById("register-btn"),
  message: document.getElementById("message")
};

function setMessage(text, variant = "info") {
  elements.message.textContent = text;
  elements.message.className = `message ${variant}`;
}

function handleLogin() {
  const username = elements.username.value;
  const password = elements.password.value;

  const result = loginUser(username, password);
  if (!result.success) {
    setMessage(result.message, "error");
    return;
  }

  window.location.href = "index.html";
}

function handleRegister() {
  const username = elements.username.value;
  const password = elements.password.value;

  const result = registerUser(username, password);
  if (!result.success) {
    setMessage(result.message, "error");
    return;
  }

  setMessage("ההרשמה הצליחה! כעת תוכל להתחבר.", "success");
}

function init() {
  if (getCurrentUser()) {
    window.location.href = "index.html";
    return;
  }

  elements.login.addEventListener("click", handleLogin);
  elements.register.addEventListener("click", handleRegister);

  elements.username.addEventListener("input", () => setMessage(""));
  elements.password.addEventListener("input", () => setMessage(""));
}

window.addEventListener("DOMContentLoaded", init);
