// Saved data (localStorage) and small helpers.
const KEY = "readdaily";

export function getState() {
  const empty = { books: [], streakDates: {}, notes: [] };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return empty;
  }
}

// Read, change, write.
export function update(change) {
  const state = getState();
  change(state);
  localStorage.setItem(KEY, JSON.stringify(state));
}

export const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);

export const formatDate = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const escapeHTML = (text) =>
  String(text ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export function addNote(bookId, date, content) {
  if (content.trim()) {
    update((s) => s.notes.push({ id: newId(), bookId, date, content: content.trim() }));
  }
}

export const $ = (id) => document.getElementById(id);
export const show = (id) => $(id).classList.remove("hidden");
export const hide = (id) => $(id).classList.add("hidden");
