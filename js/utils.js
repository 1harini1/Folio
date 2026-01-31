// utils.js
// Small, reusable helpers only

/* =========================
   ID GENERATION
   ========================= */

export function generateId() {
  return (
    Date.now().toString(36) +
    Math.random().toString(36).substring(2, 9)
  );
}


/* =========================
   DATE HELPERS
   ========================= */

// Returns YYYY-MM-DD
export function formatDate(date = new Date()) {
  return date.toISOString().split("T")[0];
}

// Alias for clarity in other files
export function today() {
  return formatDate(new Date());
}

/* =========================
   SAFE TEXT
   ========================= */

export function escapeHTML(str = "") {
  return str
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function formatDMY(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr);
  return `${d.getDate().toString().padStart(2,"0")}/${
    (d.getMonth()+1).toString().padStart(2,"0")
  }/${d.getFullYear()}`;
}

