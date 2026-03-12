const LOCAL_STORAGE_RECIPES_KEY = "recipes";

const sampleRecipes = [
  {
    id: "r1",
    title: "שקשוקה ירוקה",
    ingredients: ["3 ביצים", "1 בצל קטן, קצוץ", "1 פלפל ירוק, פרוס", "2 כפות שמן זית", "מלח ופלפל לפי הטעם", "חופן פטרוזיליה קצוצה"],
    instructions: ["מחממים 2 כפות שמן זית במחבת על אש בינונית.", "מטגנים בצל קטן קצוץ עד שקיפות, מוסיפים פלפל ירוק פרוס ומטגנים עוד 2 דקות.", "מוסיפים 3 ביצים לכלי ומערבבים עד שהן מתגבשות, מתבלים במלח ופלפל לפי הטעם.", "מפזרים חופן פטרוזיליה קצוצה ומגישים חם."]
  },
  {
    id: "r2",
    title: "פסטה בפסטו ביתי",
    ingredients: ["400 גרם פסטה", "1/2 כוס עלי בזיליקום", "1/4 כוס שמן זית", "2 כפות גבינת פרמזן מגוררת", "1 שן שום", "חופן צנובר"],
    instructions: ["מבשלים 400 גרם פסטה לפי הוראות האריזה, מסננים ושומרים כוס ממי הבישול.", "במעבד מזון טוחנים חצי כוס בזיליקום, שן שום אחת, חופן צנובר, רבע כוס שמן זית ו-2 כפות גבינת פרמזן עד שמתקבל ממרח.", "מערבבים את הפסטו עם הפסטה החמה, מוסיפים מעט ממי הבישול לפי הצורך."]
  },
  {
    id: "r3",
    title: "מרק עדשים כתומות",
    ingredients: ["1 כוס עדשים כתומות", "1 גזר קצוץ", "1 בצל קצוץ", "2 שיני שום כתושות", "1 כף מחית עגבניות", "מלח, פלפל, כורכום"],
    instructions: ["משרים כוס אחת של עדשים כתומות במים קרים למשך 5 דקות ומסננים.", "בסיר מחממים מעט שמן, ומטגנים בצל קצוץ וגזר קצוץ עד לריכוך.", "מוסיפים שום ותבלינים, את העדשים ו-4 כוסות מים, ומבשלים כ-20 דקות."]
  },
  {
    id: "r4",
    title: "סלט קפרזה קל",
    ingredients: ["2 עגבניות אדומות", "200 גרם מוצרלה פרוסה", "עלים טריים של בזיליקום", "2 כפות שמן זית", "מלח ופלפל"],
    instructions: ["פורסים 2 עגבניות ו-200 גרם מוצרלה לפרוסות דקות.", "מסדרים על צלחת לסירוגין ומניחים עלי בזיליקום טריים.", "מטפטפים 2 כפות שמן זית, ומתבלים במלח ופלפל לפי הטעם."]
  },
  {
    id: "r5",
    title: "פנקייקים מהירים",
    ingredients: ["1 כוס קמח", "1 כף סוכר", "1 ביצה", "1 כוס חלב", "1 כף שמן", "קורט מלח"],
    instructions: ["מערבבים את כל המצרכים בקערה עד לקבלת בלילה חלקה.", "מחממים מחבת עם מעט שמן ויוצקים רבע כוס בלילה לכל פנקייק.", "הופכים כשמופיעות בועות ומשחימים מהצד השני."]
  },
  {
    id: "r_eng",
    title: "Garlic Butter Shrimp (English)",
    ingredients: ["500g Shrimp", "4 cloves Garlic, minced", "50g Butter", "Lemon juice", "Parsley", "Salt and Pepper"],
    instructions: ["Melt butter in a large pan over medium heat.", "Add minced garlic and sauté for 1 minute until fragrant.", "Add shrimp and cook until they turn pink."]
  },
  {
    id: "r_fr",
    title: "Omelette aux Fines Herbes (Français)",
    ingredients: ["3 Oeufs", "Beurre", "Ciboulette", "Persil", "Sel et Poivre"],
    instructions: ["Battez les oeufs dans un bol avec du sel et du poivre.", "Hachez finement les herbes et ajoutez-les aux oeufs.", "Faites fondre le beurre dans une poêle et versez les oeufs."]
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
