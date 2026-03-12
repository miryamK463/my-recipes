import { addRecipe } from "./database.js";
import { getCurrentUser } from "./auth.js";

const elements = {
  title: document.getElementById("title"),
  ingredients: document.getElementById("ingredients"),
  instructions: document.getElementById("instructions"),
  save: document.getElementById("save-recipe"),
  message: document.getElementById("message"),
  back: document.getElementById("back-button")
};

function setMessage(text, variant = "info") {
  if (!elements.message) return;
  elements.message.textContent = text;
  elements.message.className = `message ${variant}`;
}

function handleSave(e) {
  if(e) e.preventDefault(); // מניעת התנהגות ברירת מחדל

  const title = elements.title.value.trim();
  const ingredientsStr = elements.ingredients.value.trim();
  const instructionsStr = elements.instructions.value.trim();

  // הפיכה למערכים
  const ingredients = ingredientsStr.split(",").map(i => i.trim()).filter(Boolean);
  const instructions = instructionsStr.split("\n").map(i => i.trim()).filter(Boolean);

  if (!title || ingredients.length === 0 || instructions.length === 0) {
    setMessage("אנא מלא את כל השדות (שם, מצרכים והוראות)", "error");
    return;
  }

  const recipe = {
    id: `r_${Date.now()}`,
    title,
    ingredients,
    instructions,
    author: getCurrentUser() // שמירת יוצר המתכון
  };

  addRecipe(recipe);
  setMessage("המתכון נשמר בהצלחה! מעביר לדף הבית...", "success");

  setTimeout(() => {
    window.location.href = "index.html";
  }, 1200);
}

function init() {
  if (!getCurrentUser()) {
    window.location.href = "login.html";
    return;
  }

  if (elements.save) {
    elements.save.addEventListener("click", handleSave);
  }
  
  if (elements.back) {
    elements.back.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }
}

window.addEventListener("DOMContentLoaded", init);