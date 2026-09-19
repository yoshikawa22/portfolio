/* ── Reveal scroll classique ─────────────────────── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.14 });

document.querySelectorAll('.reveal').forEach((el, i) => {
  el.style.transitionDelay = `${Math.min(i * 45, 260)}ms`;
  revealObserver.observe(el);
});

/* ── Magnétique ──────────────────────────────────── */
document.querySelectorAll('.magnetic').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const b = el.getBoundingClientRect();
    el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * 0.18}px,${(e.clientY - b.top - b.height / 2) * 0.18}px)`;
  });
  el.addEventListener('pointerleave', () => { el.style.transform = ''; });
});

/* ── Parallaxe image projet ──────────────────────── */
document.querySelectorAll('.project-image').forEach((img) => {
  img.addEventListener('pointermove', (e) => {
    const b   = img.getBoundingClientRect();
    const x   = (e.clientX - b.left) / b.width  - 0.5;
    const y   = (e.clientY - b.top)  / b.height - 0.5;
    img.querySelector('img').style.transform = `scale(1.06) translate(${x * 10}px,${y * 10}px)`;
  });
  img.addEventListener('pointerleave', () => { img.querySelector('img').style.transform = ''; });
});

/* ════════════════════════════════════════════════════════
   STICKY STACK  —  inspiré de sitemovento.vercel.app
   ════════════════════════════════════════════════════════ */
(function stickyStack() {
  const SCALE  = 0.91;   // scale de recul de la section précédente
  const SHADE  = 0.55;   // opacité max du voile sombre

  const pins = Array.from(document.querySelectorAll('.stack-pin'));
  const data = pins.map((pin, i) => ({
    inner : pin.querySelector('.stack-inner'),
    shade : pin.querySelector('.stack-shade'),
    next  : pins[i + 1] || document.querySelector('.stack-last'),
  })).filter(d => d.inner && d.shade && d.next);

  let raf = false;
  const apply = () => {
    raf = false;
    const vh = window.innerHeight || 1;
    for (const { inner, shade, next } of data) {
      const p = Math.min(1, Math.max(0, 1 - next.getBoundingClientRect().top / vh));
      inner.style.transform  = p > 0 ? `scale(${1 - (1 - SCALE) * p})` : '';
      inner.style.willChange = p > 0 ? 'transform' : '';
      shade.style.opacity    = String(SHADE * p);
      inner.style.visibility = p >= 1 ? 'hidden' : '';
    }
  };
  const queue = () => { if (!raf) { raf = true; requestAnimationFrame(apply); } };
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  apply();
})();

/* ════════════════════════════════════════════════════════
   SPLIT-TEXT REVEAL  —  mots & lignes masqués
   ════════════════════════════════════════════════════════ */
function fireReveal(scope) {
  // rv-label, rv-copy, rv-note sont dans le scope (section)
  scope.classList.add('rv-ready');
}

const rvObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      fireReveal(e.target);
      rvObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('#section-profil, #projets').forEach(s => rvObserver.observe(s));

const calendarGrid = document.querySelector('[data-calendar-grid]');
const chosenDate = document.querySelector('[data-chosen-date]');
const timeSlots = document.querySelector('[data-time-slots]');
const bookingSubmit = document.querySelector('[data-booking-submit]');
const calendarTitle = document.querySelector('[data-calendar-title]');
const previousMonth = document.querySelector('[data-calendar-prev]');
const nextMonth = document.querySelector('[data-calendar-next]');
const weekdayTimes = ['09:00', '10:30', '14:00', '16:30'];
const saturdayTimes = ['11:00', '12:00', '12:45'];
const today = new Date();
today.setHours(0, 0, 0, 0);
let calendarMonth = today.getMonth();
let calendarYear = today.getFullYear();
const earliestCalendarMonth = today.getMonth();
const earliestCalendarYear = today.getFullYear();
const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

if (calendarGrid) {
  const renderCalendar = () => {
    calendarGrid.innerHTML = '';
    calendarTitle.textContent = `${monthNames[calendarMonth]} ${calendarYear}`;
    previousMonth.disabled = calendarYear === earliestCalendarYear && calendarMonth === earliestCalendarMonth;
    const firstDay = new Date(calendarYear, calendarMonth, 1).getDay() || 7;
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    for (let index = 1; index < firstDay; index += 1) {
      const empty = document.createElement('span');
      empty.className = 'calendar-day empty';
      calendarGrid.append(empty);
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      const candidateDate = new Date(calendarYear, calendarMonth, day);
      const isAvailable = candidateDate >= today && candidateDate.getDay() !== 0;
      button.className = `calendar-day${isAvailable ? ' available' : ''}`;
      button.textContent = day;
      button.disabled = !isAvailable;
      if (isAvailable) button.addEventListener('click', () => selectDay(day, button));
      calendarGrid.append(button);
    }
  };

  const selectDay = (day, button) => {
    document.querySelectorAll('.calendar-day.selected').forEach((item) => item.classList.remove('selected'));
    button.classList.add('selected');
    chosenDate.textContent = `${day} ${monthNames[calendarMonth].toLowerCase()} ${calendarYear}`;
    timeSlots.innerHTML = '';
    const selectedDate = new Date(calendarYear, calendarMonth, day);
    const times = selectedDate.getDay() === 6 ? saturdayTimes : weekdayTimes;
    times.forEach((time) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.textContent = time;
      slot.addEventListener('click', () => {
        document.querySelectorAll('.time-slots button.selected').forEach((item) => item.classList.remove('selected'));
        slot.classList.add('selected');
        bookingSubmit.classList.remove('disabled');
        bookingSubmit.href = `mailto:attobratmockeybrice@gmail.com?subject=Rendez-vous%20du%20${day}%20${monthNames[calendarMonth]}%20${calendarYear}%20%C3%A0%20${time}`;
      });
      timeSlots.append(slot);
    });
  };

  previousMonth.addEventListener('click', () => {
    if (calendarYear === earliestCalendarYear && calendarMonth === earliestCalendarMonth) return;
    calendarMonth -= 1;
    if (calendarMonth < 0) { calendarMonth = 11; calendarYear -= 1; }
    renderCalendar();
  });
  nextMonth.addEventListener('click', () => {
    calendarMonth += 1;
    if (calendarMonth > 11) { calendarMonth = 0; calendarYear += 1; }
    renderCalendar();
  });
  renderCalendar();
}

