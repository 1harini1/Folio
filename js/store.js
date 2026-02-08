// store.js
// Single source of truth for the entire app

const STORAGE_KEY = "readdaily";

/* =========================
   DEFAULT STATE
   ========================= */

const DEFAULT_STATE = {
  books: [],
  streakDates: {},
  notes: []
};

/* =========================
   INIT
   ========================= */

export function initStore() {
  if (!localStorage.getItem(STORAGE_KEY)) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STATE));
  }
}

/* =========================
   READ / WRITE
   ========================= */

export function getState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  try {
    return raw ? JSON.parse(raw) : { ...DEFAULT_STATE };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

/* =========================
   CLEAR (OPTIONAL / DEV)
   ========================= */

export function resetStore() {
  localStorage.removeItem(STORAGE_KEY);
  initStore();
}



