// Navigation, book lists and book pop-ups.
import { initCalendar } from "./calendar.js";
import { getState, update, newId, formatDate, escapeHTML, addNote, $, show, hide } from "./store.js";

const FALLBACK_COVER = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="180"><rect width="120" height="180" fill="#ccc"/><text x="60" y="96" font-family="sans-serif" font-size="18" fill="#666" text-anchor="middle">Book</text></svg>');

const booksWith = (status) => getState().books.filter((b) => b.status === status);

function search(status, inputId) {
  const term = $(inputId).value.trim().toLowerCase();
  return booksWith(status).filter((b) =>
    b.title.toLowerCase().includes(term) || b.author.toLowerCase().includes(term));
}

const coverImg = (book, cls) =>
  `<img src="${escapeHTML(book.cover || FALLBACK_COVER)}" alt="${escapeHTML(book.title)}" class="${cls}" />`;

const titleAndAuthor = (book) => `
  <div class="book-title">${escapeHTML(book.title)}</div>
  <div class="book-author">${escapeHTML(book.author)}</div>`;

/* ---------- Changes ---------- */

function addBook(fields) {
  const id = newId();
  update((s) => s.books.push({ id, startDate: null, endDate: null, rating: null, ...fields }));
  render();
  return id;
}

function changeBook(id, fields) {
  update((s) => Object.assign(s.books.find((b) => b.id === id), fields));
  render();
}

function removeBook(id, question) {
  if (!confirm(question)) return;
  update((s) => (s.books = s.books.filter((b) => b.id !== id)));
  render();
}

const startReading = (id) => changeBook(id, { status: "reading", startDate: formatDate() });

/* ---------- Lists ---------- */

// Fills a list with one element per book, each with its button actions.
function fill(container, books, { tag = "div", className = "", html, actions, empty }) {
  container.innerHTML = books.length ? "" : empty;
  books.forEach((book) => {
    const el = document.createElement(tag);
    el.className = className;
    el.innerHTML = html(book);
    for (const [selector, action] of Object.entries(actions)) {
      el.querySelector(selector).onclick = () => action(book);
    }
    container.append(el);
  });
}

function renderReading() {
  fill($("currently-reading-list"), booksWith("reading"), {
    className: "book-card reading-wide",
    empty: "<p>No books currently reading.</p>",
    html: (b) => `
      <div class="reading-card-inner">
        ${coverImg(b, "book-cover-img")}
        <div class="reading-content">
          ${titleAndAuthor(b)}
          <div class="book-meta">Started: ${escapeHTML(b.startDate || "—")}</div>
          <div class="book-actions">
            <button class="primary-btn small-btn complete-btn">✓ Completed</button>
            <button class="outline-btn small-btn delete-btn">✕ Remove</button>
          </div>
        </div>
      </div>`,
    actions: {
      ".complete-btn": openComplete,
      ".delete-btn": (b) => removeBook(b.id, "Stop reading and remove this book?"),
    },
  });
}

function renderToRead() {
  fill($("to-read-list"), search("to-read", "to-read-search"), {
    className: "book-card",
    empty: "<p>No books in queue.</p>",
    html: (b) => `
      ${coverImg(b, "book-cover-img")}
      <div class="book-info">${titleAndAuthor(b)}</div>
      <div class="tbr-actions">
        <button class="primary-btn start-btn">Start</button>
        <button class="outline-btn remove-btn">Remove</button>
      </div>`,
    actions: {
      ".start-btn": (b) => startReading(b.id),
      ".remove-btn": (b) => removeBook(b.id, "Remove this book from your list?"),
    },
  });
}

function renderCompleted() {
  fill($("completed-table-body"), search("completed", "finished-search"), {
    tag: "tr",
    empty: '<tr><td colspan="6">No completed books yet.</td></tr>',
    html: (b) => `
      <td>
        <div class="completed-book-cell">
          ${coverImg(b, "completed-book-cover")}
          <div class="completed-book-title">${escapeHTML(b.title)}</div>
        </div>
      </td>
      <td>${escapeHTML(b.author)}</td>
      <td>${escapeHTML(b.startDate || "—")}</td>
      <td>${escapeHTML(b.endDate || "—")}</td>
      <td>${"★".repeat(b.rating || 0)}</td>
      <td>
        <button class="text-btn view-notes">Notes</button>
        <button class="text-btn delete-book">Delete</button>
      </td>`,
    actions: {
      ".view-notes": openNotes,
      ".delete-book": (b) => removeBook(b.id, "Remove this book from completed list?"),
    },
  });
}

function render() {
  renderReading();
  renderToRead();
  renderCompleted();
  $("queue-count").textContent = booksWith("to-read").length;
  $("total-completed").textContent = $("year-count").textContent = booksWith("completed").length;
}

/* ---------- Pop-ups ---------- */

// Star rating: returns a function that reads the chosen value.
function stars(containerId, inputId) {
  const all = [...$(containerId).children];
  const set = (value) => {
    $(inputId).value = value || "";
    all.forEach((s) => s.classList.toggle("active", Number(s.dataset.value) <= value));
  };
  all.forEach((s) => (s.onclick = () => set(Number(s.dataset.value))));
  return { reset: () => set(0), value: () => Number($(inputId).value) || null };
}

const completeRating = stars("star-rating", "rating-value");
const addedRating = stars("completed-star-rating", "completed-rating");
const completeModal = $("complete-modal");
const completeDate = completeModal.querySelector("input[type='date']");
const completeText = completeModal.querySelector("textarea");
let completingId = null;

function openComplete(book) {
  completingId = book.id;
  $("complete-book-title").textContent = book.title;
  $("complete-book-author").textContent = book.author;
  $("complete-book-cover").src = book.cover || FALLBACK_COVER;
  completeDate.value = completeText.value = "";
  completeRating.reset();
  show("complete-modal");
}

function saveComplete() {
  const endDate = completeDate.value || formatDate();
  addNote(completingId, endDate, completeText.value);
  changeBook(completingId, { status: "completed", endDate, rating: completeRating.value() });
  hide("complete-modal");
}

function openNotes(book) {
  const notes = getState().notes.filter((n) => n.bookId === book.id);
  $("notes-table-body").innerHTML = notes
    .map((n) => `<tr><td>${escapeHTML(n.date)}</td><td>${escapeHTML(n.content)}</td></tr>`)
    .join("") || '<tr><td colspan="2">No notes for this book</td></tr>';
  show("view-notes-modal");
}

function openStartReading() {
  const queue = booksWith("to-read");
  fill($("start-reading-list"), queue, {
    className: "book-card",
    empty: "<p>No books in queue.</p>",
    html: (b) => `${coverImg(b, "book-cover-img")}<div class="book-info">${titleAndAuthor(b)}</div>`,
    actions: {},
  });
  queue.forEach((book, i) => {
    $("start-reading-list").children[i].onclick = () => {
      startReading(book.id);
      hide("start-reading-modal");
    };
  });
  show("start-reading-modal");
}

// Reads the trimmed values of inputs named `${prefix}-${name}`.
const read = (prefix, ...names) => names.map((n) => $(`${prefix}-${n}`).value.trim());
const clear = (prefix, ...names) => names.forEach((n) => ($(`${prefix}-${n}`).value = ""));

// Returns the uploaded image (shrunk, to save storage space) or the pasted link.
// Returns false if the file can't be opened as an image.
async function chosenCover(prefix) {
  const input = $(`${prefix}-file`);
  const file = input.files[0];
  if (!file) return $(`${prefix}-cover`).value.trim() || null;

  const img = new Image();
  img.src = URL.createObjectURL(file);
  try {
    await img.decode();
    const width = img.naturalWidth || 300, height = img.naturalHeight || 450;
    const scale = Math.min(1, 400 / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff"; // behind transparent images
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } catch {
    input.setCustomValidity("This image can't be opened here. Try a JPG or PNG.");
    input.reportValidity();
    input.onchange = () => input.setCustomValidity("");
    return false;
  } finally {
    URL.revokeObjectURL(img.src);
  }
}

async function saveToRead() {
  const [title, author] = read("add-book", "title", "author");
  if (!title || !author) return;
  const cover = await chosenCover("add-book");
  // the second check stops a double click from adding the book twice
  if (cover === false || !$("add-book-title").value) return;
  addBook({ title, author, cover, status: "to-read" });
  clear("add-book", "title", "author", "cover", "file");
  hide("add-book-modal");
}

async function saveCompleted() {
  const [title, author, start, end, notes] = read("completed", "title", "author", "start", "end", "notes");
  if (!title || !author) return;
  const cover = await chosenCover("completed");
  if (cover === false || !$("completed-title").value) return;
  const id = addBook({
    title, author, cover, status: "completed",
    startDate: start || null, endDate: end || null, rating: addedRating.value(),
  });
  addNote(id, end || formatDate(), notes);
  clear("completed", "title", "author", "cover", "file", "start", "end", "notes");
  hide("add-completed-modal");
}

/* ---------- Wiring ---------- */

const onClick = (id, action) => ($(id).onclick = action);
const closers = (modalId, ...buttonIds) => buttonIds.forEach((id) => onClick(id, () => hide(modalId)));

document.querySelectorAll(".nav-link").forEach((button) => {
  button.onclick = () => {
    document.querySelectorAll(".nav-link").forEach((b) => b.classList.toggle("active", b === button));
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === button.dataset.view));
  };
});

$("to-read-search").oninput = renderToRead;
$("finished-search").oninput = renderCompleted;

onClick("add-book-btn", () => show("add-book-modal"));
onClick("save-add-book", saveToRead);
closers("add-book-modal", "close-add-book", "cancel-add-book");

onClick("add-completed-btn", () => {
  addedRating.reset();
  show("add-completed-modal");
});
onClick("save-add-completed", saveCompleted);
closers("add-completed-modal", "close-add-completed", "cancel-add-completed");

onClick("start-new-book-btn", openStartReading);
closers("start-reading-modal", "close-start-reading", "cancel-start-reading");
closers("view-notes-modal", "close-view-notes");

onClick("complete-save-btn", saveComplete);
completeModal.querySelectorAll(".text-btn").forEach((b) => (b.onclick = () => hide("complete-modal")));

// Broken cover links show a placeholder (once, so it can't loop).
document.addEventListener("error", (e) => {
  if (e.target.tagName === "IMG" && !e.target.classList.contains("logo-icon") && e.target.src !== FALLBACK_COVER) {
    e.target.src = FALLBACK_COVER;
  }
}, true);

render();
initCalendar();
