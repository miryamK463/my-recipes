const LOCAL_STORAGE_RECIPES_KEY = "recipes";

const sampleRecipes = [
  {
    id: "r1",
    title: "שקשוקה ירוקה",
    ingredients: ["3 ביצים", "1 בצל קטן, קצוץ", "1 פלפל ירוק, פרוס", "2 כפות שמן זית", "מלח ופלפל לפי הטעם", "חופן פטרוזיליה קצוצה"],
    instructions: ["מחממים 2 כפות שמן זית במחבת על אש בינונית.", "מטגנים בצל קטן קצוץ עד שקיפות, מוסיפים פלפל ירוק פרוס ומטגנים עוד 2 דקות.", "מוסיפים 3 ביצים לכלי ומערבבים עד שהן מתגבשות, מתבלים במלח ופלפל לפי הטעם.", "מפזרים חופן פטרוזיליה קצוצה ומגישים חם."]
  },
  {
    id: "r4",
    title: "סלט קפרזה קל",
    ingredients: ["2 עגבניות אדומות", "200 גרם מוצרלה פרוסה", "עלים טריים של בזיליקום", "2 כפות שמן זית", "מלח ופלפל"],
    instructions: ["פורסים 2 עגבניות ו-200 גרם מוצרלה לפרוסות דקות.", "מסדרים על צלחת לסירוגין ומניחים עלי בזיליקום טריים.", "מטפטפים 2 כפות שמן זית, ומתבלים במלח ופלפל לפי הטעם."]
  },
  {
    id: "r_eng",
    title: "Garlic Butter Shrimp (English)",
    ingredients: ["500g Shrimp", "4 cloves Garlic, minced", "50g Butter", "Lemon juice", "Parsley", "Salt and Pepper"],
    instructions: ["Melt butter in a large pan over medium heat.", "Add minced garlic and sauté for 1 minute until fragrant.", "Add shrimp and cook until they turn pink.", "Season with salt, pepper, lemon juice, and chopped parsley."]
  },
  {
    id: "r_fr",
    title: "Omelette aux Fines Herbes (Français)",
    ingredients: ["3 Oeufs", "Beurre", "Ciboulette", "Persil", "Sel et Poivre"],
    instructions: ["Battez les oeufs dans un bol avec du sel et du poivre.", "Hachez finement les herbes et ajoutez-les aux oeufs.", "Faites fondre le beurre dans une poêle.", "Versez les oeufs et faites cuire doucement."]
  }
];

function initializeRecipeDatabase() {
  const existing = localStorage.getItem(LOCAL_STORAGE_RECIPES_KEY);
  
  // אם אין כלום או שהמאגר ריק מדי, נטען את ברירת המחדל
  if (!existing || JSON.parse(existing).length < 2) {
    localStorage.setItem(LOCAL_STORAGE_RECIPES_KEY, JSON.stringify(sampleRecipes));
  }
}

initializeRecipeDatabase();

export function getRecipes() {
  const raw = localStorage.getItem(LOCAL_STORAGE_RECIPES_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveRecipes(recipes) {
  localStorage.setItem(LOCAL_STORAGE_RECIPES_KEY, JSON.stringify(recipes));
}

export function addRecipe(recipe) {
  const recipes = getRecipes();
  recipes.push(recipe);
  saveRecipes(recipes);
}

export function getRecipeById(id) {
  return getRecipes().find((r) => r.id === id) || null;
}