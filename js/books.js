// books.js
// Handles book CRUD + rendering

import { getState, saveState } from "./store.js";
import { generateId, today, escapeHTML } from "./utils.js";
import { openNotesForBook } from "./notes.js";

const FALLBACK_COVER = "https://via.placeholder.com/120x180?text=Book";

// Remember the active search filters so add/delete/etc. re-renders
// don't silently clear whatever the user was searching for.
let toReadSearchTerm = "";
let completedSearchTerm = "";

/* =========================
   PUBLIC
   ========================= */

export function renderBooks() {
  renderToRead(toReadSearchTerm);
  renderCurrentlyReading();
  renderCompleted(completedSearchTerm);
  updateQueueCount();
  updateTotalCompleted();
}

/* =========================
   ADD TO READ
   ========================= */

export function addToRead(title, author, cover) {
  if (!title || !author) return;

  const state = getState();

  state.books.push({
    id: generateId(),
    title,
    author,
    cover: cover?.trim() || null,
    status: "to-read",
    startDate: null,
    endDate: null,
    rating: null
  });

  saveState(state);
  renderBooks();
}

/* =========================
   TO READ (LATER)
   ========================= */

// Exported: app.js's search box calls this directly. Previously this
// function existed but was never exported, so the search box threw a
// ReferenceError as soon as you typed in it.
export function renderToRead(searchTerm = "") {
  toReadSearchTerm = searchTerm;

  const list = document.getElementById("to-read-list");
  if (!list) return;

  const { books } = getState();
  const term = searchTerm.toLowerCase();
  const toRead = books.filter(b =>
    b.status === "to-read" &&
    (b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term))
  );

  list.innerHTML = "";

  if (toRead.length === 0) {
    list.innerHTML = "<p>No books in queue.</p>";
    return;
  }

  toRead.forEach(book => {
    const card = document.createElement("div");
    card.className = "book-card";

    card.innerHTML = `
      <img
        src="${escapeHTML(book.cover || FALLBACK_COVER)}"
        alt="${escapeHTML(book.title)}"
        onerror="this.src='${FALLBACK_COVER}'"
        class="book-cover-img"
      />
      <div class="book-info">
        <div class="book-title">${escapeHTML(book.title)}</div>
        <div class="book-author">${escapeHTML(book.author)}</div>
      </div>
      <div class="tbr-actions">
        <button class="primary-btn tbr-btn start-btn">Start</button>
        <button class="outline-btn tbr-btn remove-btn">Remove</button>
      </div>
    `;

    card.querySelector(".start-btn").addEventListener("click", () => {
      startReading(book.id);
    });

    card.querySelector(".remove-btn").addEventListener("click", () => {
      if (confirm("Remove this book from your list?")) {
        deleteBook(book.id);
      }
    });

    list.appendChild(card);
  });
}

/* =========================
   START READING
   ========================= */

export function startReading(bookId) {
  const state = getState();
  const book = state.books.find(b => b.id === bookId);
  if (!book) return;

  book.status = "reading";
  book.startDate = today();

  saveState(state);
  renderBooks();
}

/* =========================
   CURRENTLY READING
   ========================= */

function renderCurrentlyReading() {
  const list = document.getElementById("currently-reading-list");
  if (!list) return;

  const { books } = getState();
  const reading = books.filter(b => b.status === "reading");

  list.innerHTML = "";

  if (reading.length === 0) {
    list.innerHTML = "<p>No books currently reading.</p>";
    return;
  }

  reading.forEach(book => {
    const card = document.createElement("div");
    card.className = "book-card reading-wide";

    card.innerHTML = `
      <div class="reading-card-inner">
        <img
          src="${escapeHTML(book.cover || FALLBACK_COVER)}"
          alt="${escapeHTML(book.title)}"
          onerror="this.src='${FALLBACK_COVER}'"
          class="book-cover-img"
        />
        <div class="reading-content">
          <div class="book-title">${escapeHTML(book.title)}</div>
          <div class="book-author">${escapeHTML(book.author)}</div>
          <div class="book-meta">Started: ${escapeHTML(book.startDate || "—")}</div>
          <div class="book-actions">
            <button class="primary-btn small-btn complete-btn">✓ Completed</button>
            <button class="outline-btn small-btn delete-btn">✕ Remove</button>
          </div>
        </div>
      </div>
    `;

    card.querySelector(".complete-btn").addEventListener("click", () => {
      openCompleteModal(book.id);
    });

    card.querySelector(".delete-btn").addEventListener("click", () => {
      if (confirm("Stop reading and remove this book?")) {
        deleteBook(book.id);
      }
    });

    list.appendChild(card);
  });
}

/* =========================
   COMPLETED
   ========================= */

// Exported + accepts a search term so the Finished page's search box
// (previously non-functional — it had no code wired to it at all) works.
export function renderCompleted(searchTerm = "") {
  completedSearchTerm = searchTerm;

  const tbody = document.getElementById("completed-table-body");
  if (!tbody) return;

  const { books } = getState();
  const term = searchTerm.toLowerCase();
  const completed = books.filter(b =>
    b.status === "completed" &&
    (b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term))
  );

  tbody.innerHTML = "";

  if (completed.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6">No completed books yet.</td></tr>`;
    return;
  }

  completed.forEach(book => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      <td>
        <div class="completed-book-cell">
          <img
            src="${escapeHTML(book.cover || FALLBACK_COVER)}"
            alt="${escapeHTML(book.title)}"
            onerror="this.src='${FALLBACK_COVER}'"
            class="completed-book-cover"
          />
          <div class="completed-book-title">${escapeHTML(book.title)}</div>
        </div>
      </td>
      <td>${escapeHTML(book.author)}</td>
      <td>${escapeHTML(book.startDate || "—")}</td>
      <td>${escapeHTML(book.endDate || "—")}</td>
      <td>${"★".repeat(book.rating || 0)}</td>
      <td>
        <button class="text-btn view-notes">Notes</button>
        <button class="text-btn delete-book">Delete</button>
      </td>
    `;

    tr.querySelector(".view-notes").addEventListener("click", () => openNotesForBook(book.id));

    tr.querySelector(".delete-book").addEventListener("click", () => {
      if (confirm("Remove this book from completed list?")) {
        deleteBook(book.id);
      }
    });

    tbody.appendChild(tr);
  });
}

/* =========================
   COUNTS
   ========================= */

function updateQueueCount() {
  const el = document.getElementById("queue-count");
  if (!el) return;

  el.textContent = getState().books.filter(b => b.status === "to-read").length;
}

function updateTotalCompleted() {
  const count = getState().books.filter(b => b.status === "completed").length;

  const completedPageCount = document.getElementById("total-completed");
  if (completedPageCount) {
    completedPageCount.textContent = count;
  }

  const topBarCount = document.getElementById("year-count");
  if (topBarCount) {
    topBarCount.textContent = count;
  }
}

/* =========================
   START READING MODAL
   ========================= */

export function openStartReadingModal() {
  const modal = document.getElementById("start-reading-modal");
  const list = document.getElementById("start-reading-list");
  if (!modal || !list) return;

  const { books } = getState();
  const queue = books.filter(b => b.status === "to-read");

  list.innerHTML = "";

  if (queue.length === 0) {
    list.innerHTML = "<p>No books in queue.</p>";
    modal.classList.remove("hidden");
    return;
  }

  queue.forEach(book => {
    const div = document.createElement("div");
    div.className = "book-card";
    div.innerHTML = `
      <div class="book-title">${escapeHTML(book.title)}</div>
      <div class="book-author">${escapeHTML(book.author)}</div>
    `;

    div.addEventListener("click", () => {
      startReading(book.id);
      closeStartReadingModal();
    });

    list.appendChild(div);
  });

  modal.classList.remove("hidden");
}

function closeStartReadingModal() {
  document.getElementById("start-reading-modal")?.classList.add("hidden");
}

function deleteBook(bookId) {
  const state = getState();
  state.books = state.books.filter(b => b.id !== bookId);
  saveState(state);
  renderBooks();
}

/* =========================
   COMPLETE BOOK MODAL
   ========================= */

function openCompleteModal(bookId) {
  const modal = document.getElementById("complete-modal");
  const coverEl = document.getElementById("complete-book-cover");

  const { books } = getState();
  const book = books.find(b => b.id === bookId);
  if (!book) return;

  modal.dataset.bookId = bookId;

  document.getElementById("complete-book-title").textContent = book.title;
  document.getElementById("complete-book-author").textContent = book.author;
  coverEl.src = book.cover?.trim() ? book.cover : FALLBACK_COVER;

  // Reset fields left over from the previous book (previously these
  // carried over between books since nothing cleared them on open).
  const dateInput = modal.querySelector("input[type='date']");
  if (dateInput) dateInput.value = "";
  const reflectionInput = modal.querySelector("textarea");
  if (reflectionInput) reflectionInput.value = "";

  initStarRating("star-rating", "rating-value", 0);

  modal.classList.remove("hidden");
}

// Wires up the Complete Book modal's Save/Cancel buttons exactly once.
// Previously the Save button was bound TWICE (once via
// `document.querySelector("#complete-modal .primary-btn")` and once via
// `document.getElementById("complete-save-btn")` — the same button has
// both that class and that id) which caused every "complete" action to
// run its save logic twice. Star-rating clicks were also double-bound
// (once in the bubble phase, once in the capture phase) in app.js.
// All of that is now consolidated into this single init function.
export function initCompleteModal() {
  const modal = document.getElementById("complete-modal");
  if (!modal) return;

  const saveBtn = document.getElementById("complete-save-btn");
  saveBtn?.addEventListener("click", () => {
    const bookId = modal.dataset.bookId;
    if (!bookId) return;

    const state = getState();
    const book = state.books.find(b => b.id === bookId);
    if (!book) return;

    const dateInput = modal.querySelector("input[type='date']");

    book.status = "completed";
    book.endDate = dateInput?.value || today();
    book.rating = Number(document.getElementById("rating-value").value) || null;

    saveState(state);
    renderBooks();

    modal.classList.add("hidden");
  });

  modal.querySelectorAll(".text-btn").forEach(btn => {
    btn.addEventListener("click", () => modal.classList.add("hidden"));
  });
}

/* =========================
   STAR RATING (shared by Complete modal + Add Completed modal)
   ========================= */

export function initStarRating(containerId, inputId, presetValue = null) {
  const container = document.getElementById(containerId);
  const input = document.getElementById(inputId);
  if (!container || !input) return;

  const stars = container.querySelectorAll("span");
  const preset = presetValue !== null ? presetValue : Number(input.value) || 0;

  input.value = preset || "";
  stars.forEach(s => s.classList.toggle("active", Number(s.dataset.value) <= preset));

  stars.forEach(star => {
    star.onclick = () => {
      const value = Number(star.dataset.value);
      input.value = value;
      stars.forEach(s =>
        s.classList.toggle("active", Number(s.dataset.value) <= value)
      );
    };
  });
}