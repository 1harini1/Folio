// books.js
// Handles book CRUD + rendering

const FALLBACK_COVER =
  "https://via.placeholder.com/90x130?text=Book";


import { getState, saveState } from "./store.js";
import { generateId, today } from "./utils.js";
import { openNotesForBook } from "./notes.js";

/* =========================
   PUBLIC
   ========================= */

export function renderBooks() {
  renderToRead();
  renderCurrentlyReading();
  renderCompleted();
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

function renderToRead(searchTerm = "") {
  const list = document.getElementById("to-read-list");
  if (!list) return;

  const { books } = getState();
  const toRead = books.filter(b =>
  b.status === "to-read" &&
  (
    b.title.toLowerCase().includes(searchTerm) ||
    b.author.toLowerCase().includes(searchTerm)
  )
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
  src="${book.cover || 'https://via.placeholder.com/120x180?text=Book'}"
  alt="${book.title}"
  onerror="this.src='https://via.placeholder.com/120x180?text=Book'"
  class="book-cover-img"
/>


  <div class="book-info">
    <div class="book-title">${book.title}</div>
    <div class="book-author">${book.author}</div>
  </div>

  <div class="tbr-actions">
    <button class="primary-btn tbr-btn start-btn">Start</button>
    <button class="outline-btn tbr-btn remove-btn">Remove</button>
  </div>
`;



    card.querySelector(".start-btn")
  .addEventListener("click", () => {
    startReading(book.id);
  });

card.querySelector(".remove-btn")
  .addEventListener("click", () => {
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
  src="${book.cover || 'https://via.placeholder.com/120x180?text=Book'}"
  alt="${book.title}"
  onerror="this.src='https://via.placeholder.com/120x180?text=Book'"
  class="book-cover-img"
/>


    <div class="reading-content">
      <div class="book-title">${book.title}</div>
      <div class="book-author">${book.author}</div>
      <div class="book-meta">Started: ${book.startDate}</div>

      <div class="book-actions">
        <button class="primary-btn small-btn complete-btn">✓ Completed</button>
        <button class="outline-btn small-btn delete-btn">✕ Remove</button>
      </div>
    </div>
  </div>
`;


    card.querySelector(".complete-btn")
      .addEventListener("click", () => {
        openCompleteModal(book.id);
      });

    card.querySelector(".delete-btn")
      .addEventListener("click", () => {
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

function renderCompleted() {
  const tbody = document.getElementById("completed-table-body");
  if (!tbody) return;

  const { books } = getState();
  tbody.innerHTML = "";

  books.filter(b => b.status === "completed").forEach(book => {
    const tr = document.createElement("tr");

    tr.innerHTML = `
      
  <td>
    <div class="completed-book-cell">
      <img
        src="${book.cover || 'https://via.placeholder.com/90x130?text=Book'}"
        alt="${book.title}"
        class="completed-book-cover"
      />
      <div class="completed-book-title">
        ${book.title}
      </div>
    </div>
  </td>

      <td>${book.author}</td>
      <td>${book.startDate || "—"}</td>
      <td>${book.endDate || "—"}</td>
      <td>${"★".repeat(book.rating || 0)}</td>

      <td>
        <button class="text-btn view-notes">Notes</button>
        <button class="text-btn delete-book">Delete</button>
      </td>
    `;

    tr.querySelector(".view-notes")
      .addEventListener("click", () => openNotesForBook(book.id));

    tr.querySelector(".delete-book")
      .addEventListener("click", () => {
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

  el.textContent =
    getState().books.filter(b => b.status === "to-read").length;
}

function updateTotalCompleted() {
  const count =
    getState().books.filter(b => b.status === "completed").length;

  // Completed page number
  const completedPageCount =
    document.getElementById("total-completed");
  if (completedPageCount) {
    completedPageCount.textContent = count;
  }

  // Top bar (📖 year-count)
  const topBarCount =
    document.getElementById("year-count");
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
      <div class="book-title">${book.title}</div>
      <div class="book-author">${book.author}</div>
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
  document
    .getElementById("start-reading-modal")
    ?.classList.add("hidden");
}

function deleteBook(bookId) {
  const state = getState();
  state.books = state.books.filter(b => b.id !== bookId);
  saveState(state);
  renderBooks();
}

function openCompleteModal(bookId) {
  
  

  const modal = document.getElementById("complete-modal");
  const coverEl = document.getElementById("complete-book-cover");

  const { books } = getState();
  const book = books.find(b => b.id === bookId);
  if (!book) return;

  // ✅ REQUIRED for save
  modal.dataset.bookId = bookId;

  document.getElementById("complete-book-title").textContent = book.title;
  document.getElementById("complete-book-author").textContent = book.author;

  coverEl.src = book.cover?.trim()
    ? book.cover
    : FALLBACK_COVER;


  modal.classList.remove("hidden");
}




document.querySelector("#complete-modal .primary-btn")
  ?.addEventListener("click", () => {
    const modal = document.getElementById("complete-modal");
    const bookId = modal.dataset.bookId;
    if (!bookId) return;

    const state = getState();
    const book = state.books.find(b => b.id === bookId);
    if (!book) return;

    const endDate =
      modal.querySelector("input[type='date']").value || today();

    const rating =
      Number(document.getElementById("rating-value").value) || null;

    book.status = "completed";
    book.endDate = endDate;
    book.rating = rating;

    saveState(state);
    renderBooks();

    modal.classList.add("hidden");
  });

  document.querySelectorAll("#complete-modal .text-btn")
  .forEach(btn => {
    btn.addEventListener("click", () => {
      document
        .getElementById("complete-modal")
        .classList.add("hidden");
    });
  });
 document
  .getElementById("complete-save-btn")
  ?.addEventListener("click", () => {
    const modal = document.getElementById("complete-modal");
    const bookId = modal.dataset.bookId;
    if (!bookId) return;

    const state = getState();
    const book = state.books.find(b => b.id === bookId);
    if (!book) return;

    book.status = "completed";
    book.endDate =
      modal.querySelector("input[type='date']").value || today();
    book.rating =
      Number(document.getElementById("rating-value").value) || null;

    saveState(state);
    renderBooks();
    initStarRating("star-rating", "rating-value");
    modal.classList.add("hidden");
  });


export function initStarRating(containerId, inputId) {
  const container = document.getElementById(containerId);
  const input = document.getElementById(inputId);
  if (!container || !input) return;

  const stars = container.querySelectorAll("span");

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





  