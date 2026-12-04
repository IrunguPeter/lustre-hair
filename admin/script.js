/* Lustre Hair Atelier — admin dashboard logic.
   Requires x-admin-token header matching ADMIN_TOKEN (default lustre-admin-dev). */

(function () {
  const API = '/api/bookings';
  const tokenStoreKey = 'lustre_admin_token';

  const authBox = $('#auth-box');
  const app = $('#bookings-app');
  const tokenInput = $('#admin-token');
  const btnLogin = $('#btn-login');
  const tbody = $('#bookings-tbody');
  const empty = $('#empty-state');
  const countBadge = $('#count-badge');
  const filterStatus = $('#filter-status');
  const btnRefresh = $('#btn-refresh');

  let token = localStorage.getItem(tokenStoreKey) || '';
  if (token) tokenInput.value = token;

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.from(document.querySelectorAll(sel)); }

  function fmtDateTime(isoDate, time) {
    const d = new Date(isoDate + 'T00:00:00Z');
    return d.toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' }) + ' ' + time;
  }
  function fmtMoney(ksh) { return 'KSh ' + Number(ksh).toLocaleString(); }

  function statusPill(status) {
    const map = {
      pending: 'status--pending',
      confirmed: 'status--confirmed',
      completed: 'status--completed',
      cancelled: 'status--cancelled',
    };
    const label = (status || 'pending').charAt(0).toUpperCase() + (status || 'pending').slice(1);
    return `<span class="status-pill ${map[status] || ''}">${label}</span>`;
  }

  btnLogin.addEventListener('click', () => {
    const t = tokenInput.value.trim();
    if (!t) return alert('Enter the admin token.');
    token = t;
    localStorage.setItem(tokenStoreKey, t);
    authBox.style.display = 'none';
    app.style.display = 'block';
    loadBookings();
  });

  if (token) {
    authBox.style.display = 'none';
    app.style.display = 'block';
    loadBookings();
  }

  async function loadBookings() {
    try {
      const url = new URL(API, location.origin);
      const st = filterStatus.value;
      if (st) url.searchParams.set('status', st);
      const res = await fetch(url, {
        headers: { 'x-admin-token': token },
      });
      if (res.status === 401) {
        alert('Invalid admin token.');
        authBox.style.display = 'block';
        app.style.display = 'none';
        return;
      }
      if (!res.ok) throw new Error('Failed to load bookings');
      const rows = await res.json();
      render(rows);
    } catch (e) {
      console.error(e);
      tbody.innerHTML = `<tr><td colspan="7" style="color:var(--rose-dark);text-align:center;padding:2rem;">Unable to load bookings. Is the API configured?</td></tr>`;
      empty.style.display = 'none';
    }
  }

  function render(rows) {
    countBadge.textContent = rows.length;
    if (!rows.length) {
      tbody.innerHTML = '';
      empty.style.display = 'block';
      return;
    }
    empty.style.display = 'none';
    tbody.innerHTML = rows.map((b) => `
      <tr data-id="${b.id}">
        <td>${fmtDateTime(b.booking_date, b.start_time)}</td>
        <td><strong>${b.customer_name}</strong></td>
        <td>${b.service_name || '—'} <br/><span style="font-size:0.8rem;color:var(--muted);">${b.stylist_name || '—'}</span></td>
        <td>${b.customer_phone}</td>
        <td class="price">${fmtMoney(b.price_ksh || 0)}</td>
        <td>${statusPill(b.status)}</td>
        <td>
          <div class="status-actions">
            <select class="status-select" data-id="${b.id}" value="${b.status}">
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button class="btn-compact danger" data-id="${b.id}" title="Delete">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');

    tbody.addEventListener('change', (e) => {
      if (e.target.matches('.status-select')) {
        updateStatus(e.target.dataset.id, e.target.value);
      }
    });
    tbody.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-id]');
      if (!btn || !btn.matches('button')) return;
      if (btn.classList.contains('danger')) {
        if (confirm('Cancel and delete this booking?')) deleteBooking(btn.dataset.id);
      }
    });
  }

  async function updateStatus(id, status) {
    try {
      const res = await fetch(`${API}?id=${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-token': token,
          'x-csrf-token': token,
        },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Update failed');
      loadBookings();
    } catch (e) {
      console.error(e);
      alert('Could not update status.');
    }
  }

  async function deleteBooking(id) {
    try {
      const res = await fetch(`${API}?id=${id}`, {
        method: 'DELETE',
        headers: {
          'x-admin-token': token,
          'x-csrf-token': token,
        },
      });
      if (!res.ok) throw new Error('Delete failed');
      loadBookings();
    } catch (e) {
      console.error(e);
      alert('Could not delete booking.');
    }
  }

  btnRefresh.addEventListener('click', loadBookings);
  filterStatus.addEventListener('change', loadBookings);
})();
