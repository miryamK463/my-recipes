import { getRecipes } from "./database.js";
import { getCurrentUser, getCurrentUserData, logout, updateCurrentUserSettings } from "./auth.js";

const elements = {
    grid: document.getElementById("recipe-grid"),
    logout: document.getElementById("logout-btn"),
    userGreeting: document.getElementById("user-greeting"),
    addRecipe: document.getElementById("add-recipe"),
    themeToggle: document.getElementById("theme-toggle"),
    settings: document.getElementById("settings-btn"),
    search: document.getElementById("recipe-search")
};

let allRecipes = [];

function applyTheme(theme) {
    if (theme === "dark") {
        document.body.classList.add("dark-mode");
        if (elements.themeToggle) elements.themeToggle.textContent = "☀️";
    } else {
        document.body.classList.remove("dark-mode");
        if (elements.themeToggle) elements.themeToggle.textContent = "🌙";
    }
}

function renderRecipes(recipes) {
    if (!elements.grid) return;
    elements.grid.innerHTML = "";

    if (!recipes || recipes.length === 0) {
        elements.grid.innerHTML = "<p class='empty-state'>לא נמצאו מתכונים.</p>";
        return;
    }

    recipes.forEach(recipe => {
        const card = document.createElement("div");
        card.className = "recipe-card";
        card.innerHTML = `
            <h2 class="recipe-title">${recipe.title}</h2>
            <p class="recipe-meta">${recipe.ingredients?.length || 0} מצרכים</p>
            <button class="recipe-button" onclick="sessionStorage.setItem('selectedRecipeId', '${recipe.id}'); window.location.href='recipe.html'">צפה במתכון</button>
        `;
        elements.grid.appendChild(card);
    });
}

function init() {
    const user = getCurrentUser();
    
    // בדיקת התחברות קריטית
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    const userData = getCurrentUserData();
    if (elements.userGreeting) {
        elements.userGreeting.textContent = `שלום, ${user}`;
    }

    applyTheme(userData?.settings?.theme || "light");

    // טעינת מתכונים
    allRecipes = getRecipes();
    renderRecipes(allRecipes);

    // חיבור כפתורים
    if (elements.logout) elements.logout.onclick = () => { logout(); window.location.href = "login.html"; };
    if (elements.settings) elements.settings.onclick = () => window.location.href = "settings.html";
    if (elements.addRecipe) elements.addRecipe.onclick = () => window.location.href = "add-recipe.html";
    
    if (elements.themeToggle) {
        elements.themeToggle.onclick = () => {
            const isDark = document.body.classList.toggle("dark-mode");
            const newTheme = isDark ? "dark" : "light";
            applyTheme(newTheme);
            updateCurrentUserSettings({ theme: newTheme });
        };
    }

    if (elements.search) {
        elements.search.oninput = (e) => {
            const query = e.target.value.toLowerCase();
            const filtered = allRecipes.filter(r => 
                r.title.toLowerCase().includes(query) || 
                r.ingredients.some(i => i.toLowerCase().includes(query))
            );
            renderRecipes(filtered);
        };
    }
}

window.addEventListener("DOMContentLoaded", init);