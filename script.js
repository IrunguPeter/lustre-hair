/* Lustre Hair Atelier — booking wizard logic.
   Works offline using localStorage, and posts to /api/bookings when deployed. */

(function () {
  const API_BASE = ''; // same origin, e.g. https://lustrehair.co.ke/api/bookings
  const STORAGE_KEY = 'lustre_bookings_v1';

  /* ---------- Data ---------- */
  const services = [
    { id: 1, name: 'Haircut & Style', duration: 45, price: 2500, icon: '✂️', desc: 'Wash, cut and blow-dry for women or men.' },
    { id: 2, name: 'Blow Dry', duration: 45, price: 1800, icon: '💇‍♀️', desc: 'Smooth, voluminous blow-dry and finish.' },
    { id: 3, name: 'Color & Highlights', duration: 180, price: 8500, icon: '🎨', desc: 'Full color or foil highlights with toner.' },
    { id: 4, name: 'Braids & Protective Styles', duration: 240, price: 6000, icon: '🧶', desc: 'Box braids, cornrows, twists and locs maintenance.' },
    { id: 5, name: 'Keratin Treatment', duration: 150, price: 12000, icon: '✨', desc: 'Smoothing keratin treatment for frizz-free shine.' },
    { id: 6, name: 'Bridal Hair', duration: 240, price: 15000, icon: '💍', desc: 'Full bridal styling including trial consultation.' },
    { id: 7, name: "Kids Haircut", duration: 30, price: 1200, icon: '👧', desc: 'Gentle haircut for children under 12.' },
  ];

  const stylists = [
    { id: 1, name: 'Aisha Njeri', role: 'Senior Stylist', bio: 'Braids, protective styles & natural hair specialist with 8+ years of experience.', color: '#b56f7e', initials: 'AN' },
    { id: 2, name: 'Wanjiku Muthoni', role: 'Master Colorist', bio: 'Color, highlights, balayage and blow-outs. Bridal hair specialist.', color: '#8e5566', initials: 'WM' },
    { id: 3, name: 'Naliaka Otieno', role: 'Creative Stylist', bio: 'Short cuts, fades, kids haircuts and creative styling.', color: '#c9a227', initials: 'NO' },
  ];

  const OPEN_TIME = '09:00';
  const CLOSE_TIME = '18:00';
  const SLOT_MIN = 30;

  /* ---------- State ---------- */
  const state = {
    serviceId: null,
    stylistId: null,
    date: null,
    time: null,
    endTime: null,
    name: '',
    phone: '',
    email: '',
    notes: '',
    viewYear: null,
    viewMonth: null,
  };

  /* ---------- Helpers ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function fmtMoney(ksh) {
    return 'KSh ' + ksh.toLocaleString();
  }

  function fmtTime(t) {
    // t = 'HH:MM' -> '9:30 am'
    const [h, m] = t.split(':').map(Number);
    const ampm = h >= 12 ? 'pm' : 'am';
    const hh = h % 12 || 12;
    return `${hh}:${String(m).padStart(2, '0')} ${ampm}`;
  }

  function fmtDateShort(iso) {
    const d = new Date(iso + 'T00:00:00Z');
    return d.toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function todayISO() {
    const d = new Date();
    return d.toISOString().slice(0, 10);
  }

  function timeToMinutes(t) {
    const [h, m] = String(t).split(':').map(Number);
    return h * 60 + m;
  }

  function minutesToTime(min) {
    const h = String(Math.floor(min / 60)).padStart(2, '0');
    const m = String(min % 60).padStart(2, '0');
    return `${h}:${m}`;
  }

  function overlaps(aStart, aEnd, bStart, bEnd) {
    return aStart < bEnd && aEnd > bStart;
  }

  /* ---------- Storage / API ---------- */
  function loadBookings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function saveBooking(b) {
    const bookings = loadBookings();
    bookings.push(b);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings)); } catch (e) { /* ignore quota */ }
    return b;
  }

  function getBookingsFor(date, stylistId) {
    return loadBookings().filter((b) => b.bookingDate === date && b.stylistId == stylistId && b.status !== 'cancelled');
  }

  async function postBookingToAPI(b) {
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stylist_id: b.stylistId,
          service_id: b.serviceId,
          customer_name: b.customerName,
          customer_phone: b.customerPhone,
          customer_email: b.customerEmail || null,
          booking_date: b.bookingDate,
          start_time: b.startTime,
          notes: b.notes || null,
        }),
      });
      if (!res.ok) throw new Error('API rejected booking');
      return await res.json();
    } catch (e) {
      // API not configured / offline — localStorage copy remains the record
      console.warn('Booking saved locally (API unavailable):', e.message);
      return { id: b.id, local: true };
    }
  }

  /* ---------- Rendering ---------- */
  function renderServices() {
    const grid = $('#services-grid');
    grid.innerHTML = services.map((s) => `
      <article class="service-card" data-id="${s.id}">
        <div class="service-mark">${s.icon}</div>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <div class="service-footer">
          <span class="price">${fmtMoney(s.price)}</span>
          <span class="duration">${s.duration} min</span>
        </div>
      </article>
    `).join('');
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.service-card');
      if (!card) return;
      selectService(Number(card.dataset.id));
    });
  }

  function selectService(id) {
    state.serviceId = id;
    const s = services.find((x) => x.id === id);
    $$('.service-card').forEach((c) => {
      c.classList.toggle('choice--selected', Number(c.dataset.id) === id);
    });
    // scroll stylists into view
    const el = $('#stylists');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  function avatarSVG(stylist) {
    return `
      <svg viewBox="0 0 120 120" aria-hidden="true" style="width:120px;height:120px;">
        <defs>
          <radialGradient id="g-${stylist.id}" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stop-color="${stylist.color}" stop-opacity="0.35"/>
            <stop offset="100%" stop-color="${stylist.color}"/>
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="58" fill="url(#g-${stylist.id})"/>
        <circle cx="60" cy="60" r="20" fill="#ffffff" opacity="0.9"/>
        <text x="60" y="66" text-anchor="middle" font-family="Playfair Display, serif" font-weight="800" font-size="22" fill="#ffffff">${stylist.initials}</text>
      </svg>
    `;
  }

  function renderStylists() {
    const grid = $('#stylists-grid');
    grid.innerHTML = stylists.map((st) => `
      <article class="stylist-card" data-id="${st.id}">
        <div class="stylist-photo">${avatarSVG(st)}</div>
        <div class="stylist-info">
          <h3>${st.name}</h3>
          <div class="role">${st.role}</div>
          <p>${st.bio}</p>
          <div class="stylist-meta">
            <span>📍 Westlands, Nairobi</span>
            <span>•</span>
            <span>${OPEN_TIME} – ${CLOSE_TIME}</span>
          </div>
        </div>
      </article>
    `).join('');
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('.stylist-card');
      if (!card) return;
      selectStylist(Number(card.dataset.id));
    });
  }

  function selectStylist(id) {
    state.stylistId = id;
    $$('.stylist-card').forEach((c) => {
      c.classList.toggle('choice--selected', Number(c.dataset.id) === id);
    });
    const el = $('#panel-3');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    initCalendar();
  }

  function renderChoiceGrids() {
    // service choices (panel 1)
    const sg = $('#service-choices');
    sg.innerHTML = services.map((s) => `
      <label class="choice" data-id="${s.id}">
        <input type="radio" name="service" value="${s.id}" />
        <span class="choice-mark">${s.icon}</span>
        <span class="choice-title">${s.name}</span>
        <span class="choice-sub">${fmtMoney(s.price)} &middot; ${s.duration} min</span>
      </label>
    `).join('');
    sg.addEventListener('change', (e) => {
      const id = Number(e.target.value);
      if (id) selectService(id);
    });

    // stylist choices (panel 2)
    const stg = $('#stylist-choices');
    stg.innerHTML = stylists.map((st) => `
      <label class="choice" data-id="${st.id}" style="text-align:left;">
        <input type="radio" name="stylist" value="${st.id}" />
        <div style="display:flex;gap:0.9rem;align-items:center;">
          <div style="width:64px;height:64px;border-radius:18px;background:${st.color};display:grid;place-items:center;color:#fff;font-weight:800;font-size:1.3rem;font-family:Playfair Display,serif;">${st.initials}</div>
          <div>
            <div style="font-weight:700;color:var(--ink);">${st.name}</div>
            <div style="font-size:0.8rem;color:var(--muted);">${st.role}</div>
          </div>
        </div>
        <span class="choice-sub" style="display:block;margin-top:0.4rem;font-size:0.8rem;">${st.bio}</span>
      </label>
    `).join('');
    stg.addEventListener('change', (e) => {
      const id = Number(e.target.value);
      if (id) selectStylist(id);
    });
  }

  /* ---------- Calendar ---------- */
  function initCalendar() {
    const now = new Date();
    if (!state.viewYear) {
      state.viewYear = now.getFullYear();
      state.viewMonth = now.getMonth();
    }
    if (!state.date) state.date = todayISO();
    renderCalendar();
    renderTimes();
  }

  function renderCalendar() {
    const cal = $('#calendar');
    const y = state.viewYear;
    const m = state.viewMonth;
    const first = new Date(y, m, 1);
    const startOffset = first.getDay(); // Sunday = 0
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const today = todayISO();

    const weekdayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    let html = weekdayNames.map((w) => `<div class="calendar-weekday">${w}</div>`).join('');

    // blank leading cells
    for (let i = 0; i < startOffset; i++) html += '<div class="calendar-day"></div>';

    for (let d = 1; d <= daysInMonth; d++) {
      const iso = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isPast = iso < today;
      const isToday = iso === today;
      const isSelected = iso === state.date;
      const cls = ['calendar-day'];
      if (isPast) cls.push('calendar-day--unavailable');
      if (isToday) cls.push('calendar-day--today');
      if (isSelected) cls.push('calendar-day--selected');
      html += `<div class="${cls.join(' ')}" data-iso="${iso}">${d}</div>`;
    }
    cal.innerHTML = html;

    cal.addEventListener('click', (e) => {
      const cell = e.target.closest('.calendar-day[data-iso]');
      if (!cell || cell.classList.contains('calendar-day--unavailable')) return;
      state.date = cell.dataset.iso;
      $$('.calendar-day').forEach((c) => c.classList.remove('calendar-day--selected'));
      cell.classList.add('calendar-day--selected');
      state.time = null;
      renderTimes();
    });
  }

  function setMonth(delta) {
    state.viewMonth += delta;
    if (state.viewMonth < 0) { state.viewMonth = 11; state.viewYear--; }
    if (state.viewMonth > 11) { state.viewMonth = 0; state.viewYear++; }
    renderCalendar();
    renderTimes();
  }

  /* ---------- Time slots ---------- */
  function renderTimes() {
    const grid = $('#times-grid');
    const note = $('#slot-note');
    const empty = $('#slot-note-empty');
    const service = services.find((s) => s.id === state.serviceId);
    const stylist = stylists.find((s) => s.id === state.stylistId);

    grid.innerHTML = '';
    note.style.display = 'none';
    empty.style.display = 'none';

    if (!service || !stylist || !state.date) {
      note.textContent = 'Please choose a service, stylist and date.';
      note.style.display = 'block';
      return;
    }

    const booked = getBookingsFor(state.date, state.stylistId);
    const ranges = booked.map((b) => ({
      start: timeToMinutes(b.startTime),
      end: timeToMinutes(b.endTime),
    }));

    const openMin = timeToMinutes(OPEN_TIME);
    const closeMin = timeToMinutes(CLOSE_TIME);
    const duration = service.duration;

    const slots = [];
    for (let t = openMin; t + duration <= closeMin; t += SLOT_MIN) {
      const end = t + duration;
      const blocked = ranges.some((r) => overlaps(t, end, r.start, r.end));
      slots.push({ time: minutesToTime(t), end: minutesToTime(end), available: !blocked });
    }

    if (slots.length === 0) {
      empty.style.display = 'block';
      return;
    }

    grid.innerHTML = slots.map((s) => `
      <button class="time-slot ${s.available ? '' : 'time-slot--unavailable'}" data-time="${s.time}" data-end="${s.end}" ${!s.available ? 'disabled' : ''}>
        ${fmtTime(s.time)}
      </button>
    `).join('');

    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('.time-slot[data-time]');
      if (!btn || btn.disabled) return;
      state.time = btn.dataset.time;
      state.endTime = btn.dataset.end;
      $$('.time-slot').forEach((b) => b.classList.remove('time-slot--selected'));
      btn.classList.add('time-slot--selected');
    });
  }

  /* ---------- Wizard ---------- */
  const overlay = $('#booking-overlay');
  const modal = $('#booking-modal');
  const panels = $$('.wizard-panel');
  const steps = $$('.wizard-step');
  let currentStep = 1;

  function showStep(n) {
    currentStep = Math.min(Math.max(n, 1), 5);
    panels.forEach((p) => p.classList.toggle('active', Number(p.dataset.step) === currentStep));
    steps.forEach((s) => {
      const num = Number(s.dataset.step);
      s.classList.toggle('active', num === currentStep);
      s.classList.toggle('done', num < currentStep);
    });
    if (currentStep === 3) {
      initCalendar();
    } else if (currentStep === 5) {
      renderConfirm();
    }
    $('#btn-prev').disabled = currentStep === 1;
    $('#btn-next').textContent = currentStep === 5 ? 'Confirm booking' : 'Next';
  }

  function openBooking() {
    overlay.classList.add('open');
    showStep(1);
    // reset transient selections but keep view month
    state.time = null;
  }

  function closeBooking() {
    overlay.classList.remove('open');
  }

  $('#open-booking').addEventListener('click', openBooking);
  $('#open-booking-inline').addEventListener('click', openBooking);
  $('#close-booking').addEventListener('click', closeBooking);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeBooking();
  });

  $('#btn-prev').addEventListener('click', () => showStep(currentStep - 1));
  $('#btn-next').addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    if (currentStep === 5) {
      createBooking();
    } else {
      showStep(currentStep + 1);
    }
  });

  function validateStep(step) {
    switch (step) {
      case 1:
        if (!state.serviceId) { alert('Please choose a service.'); return false; }
        break;
      case 2:
        if (!state.stylistId) { alert('Please choose a stylist.'); return false; }
        break;
      case 3:
        if (!state.date || !state.time) { alert('Please choose a date and time.'); return false; }
        // double-check availability
        const booked = getBookingsFor(state.date, state.stylistId);
        const service = services.find((s) => s.id === state.serviceId);
        const start = timeToMinutes(state.time);
        const end = start + service.duration;
        const clash = booked.some((b) => overlaps(start, end, timeToMinutes(b.startTime), timeToMinutes(b.endTime)));
        if (clash) { alert('That slot is no longer available. Please pick another time.'); renderTimes(); return false; }
        break;
      case 4:
        state.name = $('#input-name').value.trim();
        state.phone = $('#input-phone').value.trim();
        state.email = $('#input-email').value.trim();
        state.notes = $('#input-notes').value.trim();
        if (!state.name || !state.phone) { alert('Please enter your name and phone number.'); return false; }
        break;
    }
    return true;
  }

  /* ---------- Confirm & submit ---------- */
  function renderConfirm() {
    const service = services.find((s) => s.id === state.serviceId);
    const stylist = stylists.find((s) => s.id === state.stylistId);
    const html = `
      <div class="confirm-row"><span class="label">Service</span><span class="value">${service.name}</span></div>
      <div class="confirm-row"><span class="label">Stylist</span><span class="value">${stylist.name}</span></div>
      <div class="confirm-row"><span class="label">Date</span><span class="value">${fmtDateShort(state.date)}</span></div>
      <div class="confirm-row"><span class="label">Time</span><span class="value">${fmtTime(state.time)} – ${fmtTime(state.endTime)}</span></div>
      <div class="confirm-row"><span class="label">Name</span><span class="value">${state.name}</span></div>
      <div class="confirm-row"><span class="label">Phone</span><span class="value">${state.phone}</span></div>
      ${state.email ? `<div class="confirm-row"><span class="label">Email</span><span class="value">${state.email}</span></div>` : ''}
      ${state.notes ? `<div class="confirm-row"><span class="label">Notes</span><span class="value">${state.notes}</span></div>` : ''}
      <div class="confirm-total"><span>Total</span><span>${fmtMoney(service.price)}</span></div>
    `;
    $('#confirm-summary').innerHTML = html;
  }

  function createBooking() {
    const service = services.find((s) => s.id === state.serviceId);
    const booking = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      stylistId: state.stylistId,
      serviceId: state.serviceId,
      customerName: state.name,
      customerPhone: state.phone,
      customerEmail: state.email,
      bookingDate: state.date,
      startTime: state.time,
      endTime: state.endTime,
      status: 'pending',
      notes: state.notes,
      createdAt: new Date().toISOString(),
    };

    saveBooking(booking);
    postBookingToAPI(booking);

    showSuccess(booking);
  }

  function showSuccess(b) {
    const service = services.find((s) => s.id === b.serviceId);
    const stylist = stylists.find((s) => s.id === b.stylistId);
    $('#success-msg').textContent = `Your appointment with ${stylist.name} is confirmed.`;
    $('#success-summary').innerHTML = `
      <div class="confirm-row"><span class="label">Service</span><span class="value">${service.name}</span></div>
      <div class="confirm-row"><span class="label">Stylist</span><span class="value">${stylist.name}</span></div>
      <div class="confirm-row"><span class="label">Date</span><span class="value">${fmtDateShort(b.bookingDate)}</span></div>
      <div class="confirm-row"><span class="label">Time</span><span class="value">${fmtTime(b.startTime)} – ${fmtTime(b.endTime)}</span></div>
      <div class="confirm-total"><span>Total</span><span>${fmtMoney(service.price)}</span></div>
    `;
    const waText = encodeURIComponent(
      `Hi Lustre Hair Atelier, I'd like to confirm my booking:\n` +
      `Service: ${service.name}\n` +
      `Stylist: ${stylist.name}\n` +
      `Date: ${fmtDateShort(b.bookingDate)}\n` +
      `Time: ${fmtTime(b.startTime)} – ${fmtTime(b.endTime)}\n` +
      `Name: ${b.customerName}\n` +
      `Phone: ${b.customerPhone}`
    );
    $('#btn-success-wa').href = `https://wa.me/254700000000?text=${waText}`;

    overlay.classList.remove('open');
    $('#success-overlay').style.display = 'flex';
  }

  $('#btn-success-close').addEventListener('click', () => {
    $('#success-overlay').style.display = 'none';
  });
  $('#btn-success-wa').addEventListener('click', () => {
    $('#success-overlay').style.display = 'none';
  });

  /* ---------- Init ---------- */
  renderServices();
  renderStylists();
  renderChoiceGrids();

  // expose for inline handlers
  window.__lustre = { openBooking, closeBooking };
})();
