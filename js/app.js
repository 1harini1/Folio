// app.js — entry point only

import { initCalendar } from "./calendar.js";
import { initNotes } from "./notes.js";
import { initStore, getState, saveState } from "./store.js";
import { generateId } from "./utils.js";
import {
  renderBooks,
  renderToRead,
  renderCompleted,
  openStartReadingModal,
  addToRead,
  initStarRating,
  initCompleteModal
} from "./books.js";

document.addEventListener("DOMContentLoaded", () => {
  // CORE INIT (DO NOT TOUCH ORDER)
  initStore();
  initNavigation();
  initCalendar();
  renderBooks();
  initNotes();
  initCompleteModal();

  /* =========================
     SEARCH — TO READ (LATER PAGE)
     ========================= */
  const toReadSearch = document.getElementById("to-read-search");
  toReadSearch?.addEventListener("input", (e) => {
    renderToRead(e.target.value.toLowerCase());
  });

  /* =========================
     SEARCH — FINISHED PAGE
     (previously this box shared the same id as the Later-page search
     box, "to-read-search", so getElementById always grabbed the Later
     one and this box did nothing. Now has its own id: finished-search.)
     ========================= */
  const finishedSearch = document.getElementById("finished-search");
  finishedSearch?.addEventListener("input", (e) => {
    renderCompleted(e.target.value.toLowerCase());
  });

  /* =========================
     ADD BOOK (LATER PAGE)
     ========================= */
  const addBookBtn = document.getElementById("add-book-btn");
  const addBookModal = document.getElementById("add-book-modal");
  const closeAddBookBtn = document.getElementById("close-add-book");
  const cancelAddBookBtn = document.getElementById("cancel-add-book");
  const saveAddBookBtn = document.getElementById("save-add-book");

  addBookBtn?.addEventListener("click", () => {
    addBookModal.classList.remove("hidden");
  });

  closeAddBookBtn?.addEventListener("click", () => {
    addBookModal.classList.add("hidden");
  });

  cancelAddBookBtn?.addEventListener("click", () => {
    addBookModal.classList.add("hidden");
  });

  saveAddBookBtn?.addEventListener("click", () => {
    const title = document.getElementById("add-book-title").value.trim();
    const author = document.getElementById("add-book-author").value.trim();
    const cover = document.getElementById("add-book-cover").value.trim();

    if (!title || !author) return;

    addToRead(title, author, cover || null);

    document.getElementById("add-book-title").value = "";
    document.getElementById("add-book-author").value = "";
    document.getElementById("add-book-cover").value = "";

    addBookModal.classList.add("hidden");
  });

  /* =========================
     START NEW BOOK (READING)
     ========================= */
  const startNewBookBtn = document.getElementById("start-new-book-btn");
  const startReadingModal = document.getElementById("start-reading-modal");
  const closeStartReadingBtn = document.getElementById("close-start-reading");
  const cancelStartReadingBtn = document.getElementById("cancel-start-reading");

  startNewBookBtn?.addEventListener("click", () => {
    openStartReadingModal();
  });

  closeStartReadingBtn?.addEventListener("click", () => {
    startReadingModal.classList.add("hidden");
  });

  cancelStartReadingBtn?.addEventListener("click", () => {
    startReadingModal.classList.add("hidden");
  });

  /* =========================
     ADD COMPLETED BOOK (FINISHED PAGE)
     (previously this whole block sat OUTSIDE the DOMContentLoaded
     callback because of a misplaced `import` statement and an early
     closing brace — meaning it ran at module-evaluation time instead
     of after the DOM was ready, and duplicated save/star logic that
     now lives centrally in books.js)
     ========================= */
  const addCompletedBtn = document.getElementById("add-completed-btn");
  const addCompletedModal = document.getElementById("add-completed-modal");
  const closeAddCompleted = document.getElementById("close-add-completed");
  const cancelAddCompleted = document.getElementById("cancel-add-completed");
  const saveAddCompleted = document.getElementById("save-add-completed");

  addCompletedBtn?.addEventListener("click", () => {
    addCompletedModal.classList.remove("hidden");
    initStarRating("completed-star-rating", "completed-rating", 0);
  });

  closeAddCompleted?.addEventListener("click", () => {
    addCompletedModal.classList.add("hidden");
  });

  cancelAddCompleted?.addEventListener("click", () => {
    addCompletedModal.classList.add("hidden");
  });

  saveAddCompleted?.addEventListener("click", () => {
    const title = document.getElementById("completed-title").value.trim();
    const author = document.getElementById("completed-author").value.trim();

    if (!title || !author) return;

    const state = getState();

    state.books.push({
      id: generateId(),
      title,
      author,
      cover: document.getElementById("completed-cover").value.trim() || null,
      status: "completed",
      startDate: document.getElementById("completed-start").value || null,
      endDate: document.getElementById("completed-end").value || null,
      rating: Number(document.getElementById("completed-rating").value) || null
    });

    saveState(state);
    renderBooks();

    // Reset the form for next time
    document.getElementById("completed-title").value = "";
    document.getElementById("completed-author").value = "";
    document.getElementById("completed-cover").value = "";
    document.getElementById("completed-start").value = "";
    document.getElementById("completed-end").value = "";
    document.getElementById("completed-notes").value = "";
    document.getElementById("completed-rating").value = "";

    addCompletedModal.classList.add("hidden");
  });
});

/* =========================
   VIEW SWITCHING
   ========================= */
function initNavigation() {
  const navButtons = document.querySelectorAll(".nav-link");
  const views = document.querySelectorAll(".view");

  views.forEach(v => v.classList.remove("active"));
  document.getElementById("reading-view")?.classList.add("active");

  navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      navButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const targetView = btn.dataset.view;
      views.forEach(view => {
        view.classList.toggle("active", view.id === targetView);
      });
    });
  });
}