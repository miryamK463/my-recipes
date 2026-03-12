import { getCurrentUser, updateCurrentUserSettings, getCurrentUserData } from "./auth.js";

const elements = {
  back: document.getElementById("back-button"),
  voiceSelect: document.getElementById("voice-select"),
  themeSelect: document.getElementById("theme-select"),
  speechRate: document.getElementById("speech-rate"),
  speechRateValue: document.getElementById("speech-rate-value"),
  delayTime: document.getElementById("delay-time"),
  delayTimeValue: document.getElementById("delay-time-value"),
  save: document.getElementById("save-btn"),
  message: document.getElementById("message")
};

function populateVoices() {
  const voices = window.speechSynthesis.getVoices();
  elements.voiceSelect.innerHTML = "";
  voices.forEach((voice) => {
    const option = document.createElement("option");
    option.value = voice.voiceURI;
    option.textContent = `${voice.name} (${voice.lang})`;
    elements.voiceSelect.appendChild(option);
  });
}

function applySettingsToForm(settings) {
  if (!settings) return;
  if (settings.voiceUri) elements.voiceSelect.value = settings.voiceUri;
  if (settings.theme) elements.themeSelect.value = settings.theme;
  if (settings.rate) {
    elements.speechRate.value = settings.rate;
    elements.speechRateValue.textContent = settings.rate.toFixed(1);
  }
  if (settings.delaySec) {
    elements.delayTime.value = settings.delaySec;
    elements.delayTimeValue.textContent = settings.delaySec.toFixed(1);
  }
}

function loadInitialSettings() {
  const userData = getCurrentUserData();
  if (userData && userData.settings) {
    applySettingsToForm(userData.settings);
  }
}

function handleSave() {
  const settings = {
    voiceUri: elements.voiceSelect.value,
    theme: elements.themeSelect.value,
    rate: parseFloat(elements.speechRate.value),
    delaySec: parseFloat(elements.delayTime.value)
  };

  updateCurrentUserSettings(settings);
  
  // החלת ערכת הנושא באופן מיידי
  if (settings.theme === "dark") {
    document.body.classList.add("dark-mode");
  } else {
    document.body.classList.remove("dark-mode");
  }

  elements.message.textContent = "ההגדרות נשמרו בהצלחה!";
  elements.message.className = "message success";
}

function init() {
  if (!getCurrentUser()) {
    window.location.href = "login.html";
    return;
  }

  populateVoices();
  window.speechSynthesis.onvoiceschanged = populateVoices;

  elements.back.onclick = () => window.location.href = "index.html";
  elements.save.onclick = handleSave;

  elements.speechRate.oninput = (e) => elements.speechRateValue.textContent = parseFloat(e.target.value).toFixed(1);
  elements.delayTime.oninput = (e) => elements.delayTimeValue.textContent = parseFloat(e.target.value).toFixed(1);

  loadInitialSettings();
}

window.addEventListener("DOMContentLoaded", init);