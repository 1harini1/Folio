// app.js — entry point only

import { initCalendar } from "./calendar.js";
import { initNotes } from "./notes.js";
import { initStore } from "./store.js";
import {
  renderBooks,
  openStartReadingModal,
  addToRead
} from "./books.js";

document.addEventListener("DOMContentLoaded", () => {
  // CORE INIT (DO NOT TOUCH ORDER)
  initStore();
  initNavigation();
  initCalendar();
  renderBooks();
  initNotes();
  const toReadSearch = document.getElementById("to-read-search");

  toReadSearch?.addEventListener("input", (e) => {
    const value = e.target.value.toLowerCase();
    renderToRead(value);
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
    renderBooks();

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
