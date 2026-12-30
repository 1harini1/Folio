// Reading calendar, streak and the daily note.
import { getState, update, formatDate, addNote, $, show, hide } from "./store.js";

let month = new Date();
month.setDate(1); // avoids skipping short months when stepping
let noteDate = null;

function renderStreak() {
  const { streakDates } = getState();
  let streak = 0;
  for (const d = new Date(); streakDates[formatDate(d)]; d.setDate(d.getDate() - 1)) streak++;
  $("streak-count").textContent = streak;
}

function renderCalendar() {
  const { streakDates } = getState();
  const year = month.getFullYear(), m = month.getMonth();
  const today = formatDate();
  $("calendar-month").textContent = month.toLocaleString("default", { month: "long", year: "numeric" });

  let html = '<div class="calendar-day inactive"></div>'.repeat(new Date(year, m, 1).getDay());
  for (let day = 1; day <= new Date(year, m + 1, 0).getDate(); day++) {
    const date = formatDate(new Date(year, m, day));
    const classes = ["calendar-day", streakDates[date] && "read", date === today && "today"].filter(Boolean);
    html += `<div class="${classes.join(" ")}" data-date="${date}">${day}</div>`;
  }
  $("calendar-grid").innerHTML = html;
}

// Click a day to mark it as read, click again to unmark.
function toggleDay(cell) {
  const { date } = cell.dataset;
  if (!date || date > formatDate()) return;

  const marked = getState().streakDates[date];
  update((s) => (marked ? delete s.streakDates[date] : (s.streakDates[date] = true)));
  cell.classList.toggle("read", !marked);
  renderStreak();
  if (!marked) openNote(date);
}

function openNote(date) {
  noteDate = date;
  $("note-text").value = "";
  const select = $("note-book");
  select.replaceChildren(new Option("No book selected", ""));
  getState().books
    .filter((b) => b.status === "reading")
    .forEach((b) => select.add(new Option(b.title, b.id)));
  show("note-modal");
}

export function initCalendar() {
  const step = (n) => () => {
    month.setMonth(month.getMonth() + n);
    renderCalendar();
  };
  $("prev-month").onclick = step(-1);
  $("next-month").onclick = step(1);
  $("calendar-grid").onclick = (e) => toggleDay(e.target);

  $("save-note").onclick = () => {
    addNote($("note-book").value || null, noteDate, $("note-text").value);
    hide("note-modal");
  };
  $("cancel-note").onclick = $("close-note").onclick = () => hide("note-modal");

  renderCalendar();
  renderStreak();
}
