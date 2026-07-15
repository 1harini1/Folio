// notes.js
// Handles note creation & viewing

import { getState, saveState } from "./store.js";
import { generateId, escapeHTML } from "./utils.js";

let activeDate = null;

/* =========================
   INIT
   ========================= */
export function initNotes() {
  attachModalActions();
}

/* =========================
   OPEN NOTE MODAL (CALENDAR)
   ========================= */
export function openNoteModal(date) {
  const modal = document.getElementById("note-modal");
  const select = document.getElementById("note-book");
  const textarea = document.getElementById("note-text");

  activeDate = date;
  textarea.value = "";
  populateBookSelect(select);
  modal.classList.remove("hidden");
}

/* =========================
   POPULATE BOOK DROPDOWN
   ========================= */
function populateBookSelect(select) {
  const { books } = getState();
  const readingBooks = books.filter(b => b.status === "reading");

  select.innerHTML = `<option value="">No book selected</option>`;
  readingBooks.forEach(book => {
    const option = document.createElement("option");
    option.value = book.id;
    option.textContent = book.title;
    select.appendChild(option);
  });
}

/* =========================
   SAVE NOTE
   ========================= */
function saveNote() {
  const textarea = document.getElementById("note-text");
  const select = document.getElementById("note-book");
  const content = textarea.value.trim();

  if (!content) {
    closeNoteModal();
    return;
  }

  const state = getState();
  state.notes.push({
    id: generateId(),
    bookId: select.value || null,
    date: activeDate,
    content
  });

  saveState(state);
  closeNoteModal();
}

/* =========================
   NOTE MODAL CONTROLS
   ========================= */
function attachModalActions() {
  document.getElementById("save-note")?.addEventListener("click", saveNote);
  document.getElementById("cancel-note")?.addEventListener("click", closeNoteModal);
  document.getElementById("close-note")?.addEventListener("click", closeNoteModal);

  // Was previously a stray top-level listener outside any init function —
  // moved here so all note-related wiring happens through initNotes().
  document.getElementById("close-view-notes")?.addEventListener("click", () => {
    document.getElementById("view-notes-modal")?.classList.add("hidden");
  });
}

function closeNoteModal() {
  document.getElementById("note-modal")?.classList.add("hidden");
  activeDate = null;
}

/* =========================
   VIEW NOTES (FINISHED PAGE)
   ========================= */
export function openNotesForBook(bookId) {
  const modal = document.getElementById("view-notes-modal");
  const tbody = document.getElementById("notes-table-body");
  const { notes } = getState();
  const bookNotes = notes.filter(n => n.bookId === bookId);

  tbody.innerHTML = "";

  if (bookNotes.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="2">No notes for this book</td>
      </tr>
    `;
  } else {
    bookNotes.forEach(note => {
      const tr = document.createElement("tr");
      // note.date / note.content are user-entered — escape before inserting as HTML
      tr.innerHTML = `
        <td>${escapeHTML(note.date)}</td>
        <td>${escapeHTML(note.content)}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  modal.classList.remove("hidden");
}