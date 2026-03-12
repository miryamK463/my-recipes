import { getRecipes } from "./database.js";
import { getCurrentUserData, updateCurrentUserSettings } from "./auth.js";

const STORAGE_KEY_SETTINGS = "recipeSettings";

const elements = {
  title: document.getElementById("recipe-title"),
  subtitle: document.getElementById("recipe-subtitle"),
  ingredients: document.getElementById("ingredients-list"),
  instructions: document.getElementById("instructions-list"),
  start: document.getElementById("start-btn"),
  pause: document.getElementById("pause-btn"),
  stop: document.getElementById("stop-btn"),
  back: document.getElementById("back-button")
};

const defaultSettings = {
  rate: 1.0,
  delaySec: 3,
  theme: "light",
  voiceUri: null
};

let settings = loadSettings();
let selectedVoiceUri = settings.voiceUri || null;
let recipe = null;
let steps = [];
let currentIndex = 0;
let nextIndex = null;
let isRunning = false;
let isPaused = false;
let delayTimer = null;
let wakeLock = null;

function loadSettings() {
  const stored = localStorage.getItem(STORAGE_KEY_SETTINGS);
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      return {
        rate: typeof parsed.rate === "number" ? parsed.rate : defaultSettings.rate,
        delaySec: typeof parsed.delaySec === "number" ? parsed.delaySec : defaultSettings.delaySec,
        theme: parsed.theme || defaultSettings.theme,
        voiceUri: parsed.voiceUri || null
      };
    } catch {
      // ignore
    }
  }

  const user = getCurrentUserData();
  if (!user || !user.settings) return { ...defaultSettings };

  return {
    rate: typeof user.settings.rate === "number" ? user.settings.rate : defaultSettings.rate,
    delaySec: typeof user.settings.delaySec === "number" ? user.settings.delaySec : defaultSettings.delaySec,
    theme: user.settings.theme || defaultSettings.theme,
    voiceUri: user.settings.voiceUri || null
  };
}


function applyTheme(theme) {
  document.body.classList.remove("dark-mode", "sepia-mode");
  if (theme === "dark") {
    document.body.classList.add("dark-mode");
  }
  if (theme === "sepia") {
    document.body.classList.add("sepia-mode");
  }
}

function createStepListItems() {
  steps = [];

  elements.ingredients.innerHTML = "";
  recipe.ingredients.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "recipe-item";
    li.textContent = item;
    elements.ingredients.appendChild(li);

    steps.push({ type: "ingredient", text: item, element: li });
  });

  elements.instructions.innerHTML = "";
  recipe.instructions.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = "recipe-item";
    li.textContent = item;
    elements.instructions.appendChild(li);

    steps.push({ type: "instruction", text: item, element: li });
  });
}

function highlightStep(index) {
  steps.forEach((step, i) => {
    step.element.classList.toggle("active-step", i === index);
  });

  const current = steps[index];
  if (current) {
    current.element.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function clearHighlight() {
  steps.forEach((step) => step.element.classList.remove("active-step"));
}

async function requestWakeLock() {
  if (!("wakeLock" in navigator)) return;
  try {
    wakeLock = await navigator.wakeLock.request("screen");
    wakeLock.addEventListener("release", () => {
      wakeLock = null;
    });
  } catch {
    // Ignore if the browser refuses or no permission
  }
}

async function releaseWakeLock() {
  if (!wakeLock) return;
  try {
    await wakeLock.release();
  } catch {
    // ignore
  }
  wakeLock = null;
}

function resetState() {
  isRunning = false;
  isPaused = false;
  currentIndex = 0;
  nextIndex = null;
  clearTimeout(delayTimer);
  delayTimer = null;
  window.speechSynthesis.cancel();
  clearHighlight();
  updateControls();
  releaseWakeLock();
}

function updateControls() {
  elements.start.disabled = isRunning && !isPaused;
  elements.pause.disabled = !isRunning;
  elements.stop.disabled = !isRunning;

  elements.pause.textContent = isPaused ? "המשך" : "השהה";
}

function playStep(index) {
  if (!steps[index]) {
    finishCooking();
    return;
  }

  currentIndex = index;
  nextIndex = null;

  highlightStep(index);

  const step = steps[index];
  const utteranceText = step.text;
  const utterance = new SpeechSynthesisUtterance(utteranceText);
  utterance.rate = settings.rate;

  if (selectedVoiceUri) {
    const voice = window.speechSynthesis
      .getVoices()
      .find((v) => v.voiceURI === selectedVoiceUri);
    if (voice) {
      utterance.voice = voice;
    }
  }

  utterance.onend = () => {
    if (!isRunning) return;
    if (isPaused) return;

    nextIndex = index + 1;
    delayTimer = window.setTimeout(() => {
      if (nextIndex === null) return;
      currentIndex = nextIndex;
      playStep(currentIndex);
    }, settings.delaySec * 1000);
  };

  window.speechSynthesis.speak(utterance);
}

function startCooking() {
  if (isRunning && !isPaused) return;

  if (!isRunning) {
    currentIndex = 0;
    clearHighlight();
  }

  isRunning = true;
  isPaused = false;
  updateControls();
  requestWakeLock();

  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume();
    return;
  }

  playStep(currentIndex);
}

function pauseOrResume() {
  if (!isRunning) return;

  if (!isPaused) {
    isPaused = true;
    window.speechSynthesis.pause();
    clearTimeout(delayTimer);
  } else {
    isPaused = false;
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.resume();
    } else if (nextIndex !== null) {
      // We were waiting between items; resume from the next one.
      currentIndex = nextIndex;
      nextIndex = null;
      playStep(currentIndex);
    } else {
      // If we were paused during speaking, continue the current item.
      playStep(currentIndex);
    }
  }

  updateControls();
}

function stopCooking() {
  resetState();
}

function finishCooking() {
  resetState();
  elements.subtitle.textContent = "המתכון הושלם!";
}

function setupEventHandlers() {
  elements.start.addEventListener("click", startCooking);
  elements.pause.addEventListener("click", pauseOrResume);
  elements.stop.addEventListener("click", stopCooking);
  elements.back.addEventListener("click", () => {
    window.location.href = "index.html";
  });
}

function init() {
  const user = getCurrentUserData();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const selectedId = sessionStorage.getItem("selectedRecipeId");
  if (!selectedId) {
    window.location.href = "index.html";
    return;
  }

  const recipes = getRecipes();
  recipe = recipes.find((r) => r.id === selectedId);

  if (!recipe) {
    window.location.href = "index.html";
    return;
  }

  elements.title.textContent = recipe.title;
  elements.subtitle.textContent = " הכנת המתכון...";

  applyTheme(settings.theme);
  createStepListItems();
  setupEventHandlers();
  updateControls();

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && isRunning && !wakeLock) {
      requestWakeLock();
    }
  });
}

window.addEventListener("DOMContentLoaded", init);
window.addEventListener("beforeunload", () => {
  releaseWakeLock();
});
