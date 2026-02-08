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
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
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



