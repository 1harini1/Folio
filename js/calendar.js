// calendar.js
// Handles calendar rendering + streak logic

import { getState, saveState } from "./store.js";
import { formatDate } from "./utils.js";
import { openNoteModal } from "./notes.js";


let currentDate = new Date();

/* =========================
   INIT
   ========================= */

export function initCalendar() {
  renderCalendar();
  attachMonthControls();
  updateStreak();
}

/* =========================
   RENDER CALENDAR
   ========================= */

function renderCalendar() {
  const grid = document.getElementById("calendar-grid");
  const monthLabel = document.getElementById("calendar-month");
  if (!grid || !monthLabel) return;

  grid.innerHTML = "";

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  monthLabel.textContent = currentDate.toLocaleString("default", {
    month: "long",
    year: "numeric"
  });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  // Empty cells before month starts
  for (let i = 0; i < firstDay; i++) {
    const cell = document.createElement("div");
    cell.className = "calendar-day inactive";
    grid.appendChild(cell);
  }

  // Month days
  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement("div");
    cell.className = "calendar-day";
    cell.textContent = day;

    const dateStr = formatDate(new Date(year, month, day));
    cell.dataset.date = dateStr;

    markDayState(cell, dateStr);

    cell.addEventListener("click", () => {
  const todayStr = formatDate(new Date());
  if (dateStr > todayStr) return; // 🚫 block future dates

  const state = getState();
  const alreadyRead = state.streakDates[dateStr];

  if (alreadyRead) {
    removeRead(dateStr);
    cell.classList.remove("read");
    updateStreak();
    return;
  }

  toggleRead(dateStr);
  markDayState(cell, dateStr);
  updateStreak();
  openNoteModal(dateStr);
});




    grid.appendChild(cell);
  }
}

/* =========================
   DAY STATES
   ========================= */

function markDayState(cell, dateStr) {
  const { streakDates } = getState();

  cell.classList.remove("read", "today");

  if (streakDates[dateStr]) {
    cell.classList.add("read");
  }

  if (dateStr === formatDate(new Date())) {
    cell.classList.add("today");
  }
}


function toggleRead(dateStr) {
  const state = getState();
  state.streakDates[dateStr] = true;
  saveState(state);
}

/* =========================
   STREAK CALCULATION
   ========================= */

function updateStreak() {
  const { streakDates } = getState();
  let streak = 0;

  let date = new Date();
  while (true) {
    const key = formatDate(date);
    if (streakDates[key]) {
      streak++;
      date.setDate(date.getDate() - 1);
    } else {
      break;
    }
  }

  const streakEl = document.getElementById("streak-count");
  if (streakEl) {
    streakEl.textContent = streak;
  }
}

/* =========================
   MONTH CONTROLS
   ========================= */

function attachMonthControls() {
  const prev = document.getElementById("prev-month");
  const next = document.getElementById("next-month");

  if (prev) {
    prev.addEventListener("click", () => {
      currentDate.setMonth(currentDate.getMonth() - 1);
      renderCalendar();
    });
  }

  if (next) {
    next.addEventListener("click", () => {
      currentDate.setMonth(currentDate.getMonth() + 1);
      renderCalendar();
    });
  }
}


function removeRead(dateStr) {
  const state = getState();
  delete state.streakDates[dateStr];
  saveState(state);
}



