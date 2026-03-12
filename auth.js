const USERS_KEY = "appUsers";
const SESSION_USER_KEY = "currentUser";

// --- פונקציות עזר ---

export function getUsers() {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : [];
}

export function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function findUser(username) {
    return getUsers().find((u) => u.username === username);
}

// --- ניהול משתמש נוכחי ---

export function getCurrentUser() {
    return sessionStorage.getItem(SESSION_USER_KEY);
}

export function getCurrentUserData() {
    const username = getCurrentUser();
    if (!username) return null;
    return findUser(username);
}

// --- לוגיקת התחברות ורישום ---

export function registerUser(username, password) {
    const trimmedUser = (username || "").trim();
    const trimmedPass = (password || "").trim();
    
    if (!trimmedUser || !trimmedPass) {
        return { success: false, message: "יש למלא שם משתמש וסיסמה" };
    }

    const existing = findUser(trimmedUser);
    if (existing) {
        return { success: false, message: "המשתמש כבר קיים" };
    }

    const users = getUsers();
    users.push({
        username: trimmedUser,
        password: trimmedPass,
        settings: {
            theme: "light",
            delaySec: 3,
            rate: 1,
            voiceUri: ""
        }
    });

    saveUsers(users);
    return { success: true };
}

export function loginUser(username, password) {
    const trimmedUser = (username || "").trim();
    const trimmedPass = (password || "").trim();

    const existing = findUser(trimmedUser);
    if (!existing || existing.password !== trimmedPass) {
        return { success: false, message: "שם משתמש או סיסמה שגויים" };
    }

    sessionStorage.setItem(SESSION_USER_KEY, trimmedUser);
    return { success: true };
}

export function logout() {
    sessionStorage.removeItem(SESSION_USER_KEY);
}

// --- עדכון הגדרות ---

export function updateCurrentUserSettings(settings) {
    const username = getCurrentUser();
    if (!username) return;

    const users = getUsers();
    const idx = users.findIndex((u) => u.username === username);
    
    if (idx !== -1) {
        // מיזוג ההגדרות החדשות עם הקיימות
        users[idx].settings = { ...users[idx].settings, ...settings };
        saveUsers(users);
        
        // עדכון ויזואלי מיידי של מצב לילה אם שונה
        if (settings.theme) {
            document.body.classList.toggle("dark-mode", settings.theme === "dark");
        }
    }
}