let menuVisible = false;

// Ocultar o mostrar el menú
function mostrarOcultarMenu() {
  document.getElementById("nav").classList.toggle("responsive");
  menuVisible = !menuVisible;
}

// Ocultar menú tras seleccionar una opción
function seleccionar() {
  document.getElementById("nav").classList.remove("responsive");
  menuVisible = false;
}

// Enviar formulario de comentarios
document.getElementById('feedback-form').addEventListener('submit', function(event) {
  event.preventDefault();
  alert('¡Comentarios enviados!');
});

// Variables para calendario y eventos
const calendar = document.querySelector(".calendar"),
  date = document.querySelector(".date"),
  daysContainer = document.querySelector(".days"),
  prev = document.querySelector(".prev"),
  next = document.querySelector(".next"),
  todayBtn = document.querySelector(".today-btn"),
  dateInput = document.querySelector(".date-input"),
  eventDay = document.querySelector(".event-day"),
  eventDate = document.querySelector(".event-date"),
  eventsContainer = document.querySelector(".events"),
  addEventBtn = document.querySelector(".add-event"),
  addEventWrapper = document.querySelector(".add-event-wrapper"),
  addEventTitle = document.querySelector(".event-name"),
  addEventFrom = document.querySelector(".event-time-from"),
  addEventTo = document.querySelector(".event-time-to"),
  addEventSubmit = document.querySelector(".add-event-btn"),
  addEventCloseBtn = document.querySelector(".add-event-close-btn");

let today = new Date();
let activeDay;
let month = today.getMonth();
let year = today.getFullYear();
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
let eventsArr = JSON.parse(localStorage.getItem("events")) || [];

initCalendar();

function initCalendar() {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const prevLastDay = new Date(year, month, 0);
  const prevDays = prevLastDay.getDate();
  const lastDate = lastDay.getDate();
  const day = firstDay.getDay();
  const nextDays = 7 - lastDay.getDay() - 1;

  date.innerHTML = `${months[month]} ${year}`;
  let days = "";

  for (let x = day; x > 0; x--) {
    days += `<div class="day prev-date">${prevDays - x + 1}</div>`;
  }

  for (let i = 1; i <= lastDate; i++) {
    const event = eventsArr.some(event => event.day === i && event.month === month + 1 && event.year === year);
    const todayClass = i === today.getDate() && year === today.getFullYear() && month === today.getMonth() ? "today active" : "";
    const eventClass = event ? "event" : "";

    days += `<div class="day ${todayClass} ${eventClass}">${i}</div>`;
  }

  for (let j = 1; j <= nextDays; j++) {
    days += `<div class="day next-date">${j}</div>`;
  }
  
  daysContainer.innerHTML = days;
  addDayListeners();
}

prev.addEventListener("click", () => changeMonth(-1));
next.addEventListener("click", () => changeMonth(1));
todayBtn.addEventListener("click", () => {
  today = new Date();
  month = today.getMonth();
  year = today.getFullYear();
  initCalendar();
});

dateInput.addEventListener("input", formatDateInput);
document.addEventListener("click", (e) => {
  if (!addEventWrapper.contains(e.target) && e.target !== addEventBtn) {
    addEventWrapper.classList.remove("active");
  }
});
addEventBtn.addEventListener("click", () => addEventWrapper.classList.toggle("active"));
addEventCloseBtn.addEventListener("click", () => addEventWrapper.classList.remove("active"));
addEventSubmit.addEventListener("click", addNewEvent);

// Funciones auxiliares
function changeMonth(value) {
  month += value;
  if (month < 0) month = 11, year--;
  if (month > 11) month = 0, year++;
  initCalendar();
}

function addDayListeners() {
  document.querySelectorAll(".day").forEach(day => {
    day.addEventListener("click", (e) => {
      const dayNumber = Number(e.target.innerHTML);
      getActiveDay(dayNumber);
      updateEvents(dayNumber);
      activeDay = dayNumber;
      document.querySelectorAll(".day").forEach(d => d.classList.remove("active"));
      e.target.classList.add("active");
    });
  });
}

function formatDateInput() {
  dateInput.value = dateInput.value.replace(/[^0-9/]/g, "").slice(0, 7);
  if (dateInput.value.length === 2) dateInput.value += "/";
}

function getActiveDay(day) {
  const dateObj = new Date(year, month, day);
  const dayName = dateObj.toString().split(" ")[0];
  eventDay.innerHTML = dayName;
  eventDate.innerHTML = `${day} ${months[month]} ${year}`;
}

function updateEvents(day) {
  const events = eventsArr.filter(event => event.day === day && event.month === month + 1 && event.year === year);
  eventsContainer.innerHTML = events.length
    ? events.map(event => `<div class="event"><h3>${event.title}</h3><span>${event.time}</span></div>`).join("")
    : `<div class="no-event"><h3>No Events</h3></div>`;
  saveEvents();
}

function addNewEvent() {
  const title = addEventTitle.value.trim();
  const timeFrom = addEventFrom.value.trim();
  const timeTo = addEventTo.value.trim();

  if (!title || !timeFrom || !timeTo) {
    alert("Please fill all the fields");
    return;
  }

  const newEvent = { title, time: `${convertTime(timeFrom)} - ${convertTime(timeTo)}` };
  let eventAdded = false;

  eventsArr.forEach(event => {
    if (event.day === activeDay && event.month === month + 1 && event.year === year) {
      event.events.push(newEvent);
      eventAdded = true;
    }
  });

  if (!eventAdded) {
    eventsArr.push({ day: activeDay, month: month + 1, year, events: [newEvent] });
  }

  addEventWrapper.classList.remove("active");
  updateEvents(activeDay);
}

function convertTime(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${minutes} ${period}`;
}

function saveEvents() {
  localStorage.setItem("events", JSON.stringify(eventsArr));
}
