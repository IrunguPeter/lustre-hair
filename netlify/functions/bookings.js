import { withClient, noStoreHeaders, parsePositiveInt, isValidIsoDate, isValidIsoTime } from './_db.js';
import { assertCsrf, requireAdmin } from './_auth.js';
import { sendBookingEmails } from './_email.js';

function timeToMinutes(t) {
  const [h, m] = String(t).split(':').map(Number);
  return h * 60 + m;
}

function generateSlots(open, close, slotMin, bookedRanges, serviceMin) {
  const slots = [];
  let t = timeToMinutes(open);
  const end = timeToMinutes(close);
  while (t + serviceMin <= end) {
    const start = t;
    const finish = t + serviceMin;
    const hh = String(Math.floor(start / 60)).padStart(2, '0');
    const mm = String(start % 60).padStart(2, '0');
    const eh = String(Math.floor(finish / 60)).padStart(2, '0');
    const em = String(finish % 60).padStart(2, '0');
    const blocked = bookedRanges.some((r) => start < r.end && finish > r.start);
    slots.push({ time: `${hh}:${mm}`, end: `${eh}:${em}`, available: !blocked });
    t += slotMin;
  }
  return slots;
}

function json(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: {
      'Content-Type': 'application/json',
      ...noStoreHeaders(),
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  };
}

export default async function handler(event, context) {
  const method = event.httpMethod;
  const qs = event.queryStringParameters || {};
  const rawHeaders = event.headers || {};
  const headers = {};
  for (const [k, v] of Object.entries(rawHeaders)) {
    headers[String(k).toLowerCase()] = v;
  }
  const body = event.body ? JSON.parse(event.body) : {};

  /* CORS preflight */
  if (method === 'OPTIONS') {
    return { statusCode: 204, headers: { ...noStoreHeaders(), 'Content-Length': 0 }, body: '' };
  }

  /* ---- Public: availability ---- */
  if (method === 'GET' && qs.action === 'availability') {
    const date = qs.date;
    const stylistId = parsePositiveInt(qs.stylistId);
    const serviceId = parsePositiveInt(qs.serviceId);
    const slotMin = Number(qs.slotMin || 30);

    if (!date || !isValidIsoDate(date)) return json(400, { error: 'Valid date required (YYYY-MM-DD)' });
    if (!stylistId) return json(400, { error: 'stylistId required' });
    if (!serviceId) return json(400, { error: 'serviceId required' });

    try {
      return await withClient(async (client) => {
        const service = await client.query('SELECT duration_min FROM services WHERE id = $1 AND is_active', [serviceId]);
        if (!service.rows.length) return json(404, { error: 'Service not found' });
        const stylist = await client.query('SELECT working_hours FROM stylists WHERE id = $1 AND is_active', [stylistId]);
        if (!stylist.rows.length) return json(404, { error: 'Stylist not found' });

        const serviceMin = service.rows[0].duration_min;
        const wh = stylist.rows[0].working_hours;
        const open = wh.open || '09:00';
        const close = wh.close || '18:00';

        const booked = await client.query(
          `SELECT start_time, end_time FROM bookings
           WHERE booking_date = $1 AND stylist_id = $2
             AND status NOT IN ('cancelled')`,
          [date, stylistId]
        );
        const ranges = booked.rows.map((r) => ({
          start: timeToMinutes(r.start_time),
          end: timeToMinutes(r.end_time),
        }));

        const slots = generateSlots(open, close, slotMin, ranges, serviceMin);
        return json(200, { date, stylistId, serviceId, serviceMin, slots });
      });
    } catch (err) {
      console.error('availability error:', err);
      return json(500, { error: err.message || 'Internal server error' });
    }
  }

  /* ---- Public: create booking ---- */
  if (method === 'POST') {
    try {
      return await withClient(async (client) => {
        const stylistId = parsePositiveInt(body.stylist_id);
        const serviceId = parsePositiveInt(body.service_id);
        const customerName = String(body.customer_name || '').trim();
        const customerPhone = String(body.customer_phone || '').trim();
        const customerEmail = body.customer_email ? String(body.customer_email).trim() : null;
        const bookingDate = String(body.booking_date || '').trim();
        const startTime = String(body.start_time || '').trim();
        const notes = body.notes ? String(body.notes).trim() : null;

        if (!stylistId || !serviceId || !customerName || !customerPhone || !bookingDate || !startTime) {
          return json(400, { error: 'stylist_id, service_id, customer_name, customer_phone, booking_date and start_time are required' });
        }
        if (!isValidIsoDate(bookingDate)) return json(400, { error: 'booking_date must be a valid YYYY-MM-DD date' });
        if (!isValidIsoTime(startTime)) return json(400, { error: 'start_time must be a valid HH:MM time' });

        const service = await client.query('SELECT duration_min FROM services WHERE id = $1 AND is_active', [serviceId]);
        if (!service.rows.length) return json(404, { error: 'Service not found' });
        const stylist = await client.query('SELECT id FROM stylists WHERE id = $1 AND is_active', [stylistId]);
        if (!stylist.rows.length) return json(404, { error: 'Stylist not found' });

        const serviceMin = service.rows[0].duration_min;
        const startMin = timeToMinutes(startTime);
        const endMin = startMin + serviceMin;

        const overlap = await client.query(
          `SELECT id FROM bookings
           WHERE stylist_id = $1
             AND booking_date = $2
             AND status NOT IN ('cancelled')
             AND start_time < make_time($3, $4, 0)
             AND end_time > make_time($5, $6, 0)
           LIMIT 1`,
          [stylistId, bookingDate, Math.floor(startMin / 60), startMin % 60, Math.floor(endMin / 60), endMin % 60]
        );
        if (overlap.rows.length) {
          return json(409, { error: 'This stylist is already booked for part of that time' });
        }

        const result = await client.query(
          `INSERT INTO bookings (stylist_id, service_id, customer_name, customer_phone, customer_email, booking_date, start_time, end_time, status, notes)
           VALUES ($1,$2,$3,$4,$5,$6,$7, make_time($8,$9,0), 'pending', $10)
           RETURNING id, stylist_id, service_id, customer_name, customer_phone, customer_email,
                     to_char(booking_date, 'YYYY-MM-DD') AS booking_date,
                     to_char(start_time, 'HH24:MI') AS start_time,
                     to_char(end_time, 'HH24:MI') AS end_time,
                     status, notes, created_at`,
          [stylistId, serviceId, customerName, customerPhone, customerEmail, bookingDate,
           Math.floor(startMin / 60), startMin % 60,
           Math.floor(endMin / 60), endMin % 60, notes]
        );
        const created = result.rows[0];
        // Fire off emails (non-blocking — booking is already saved)
        sendBookingEmails({
          ...created,
          customerName,
          customerPhone,
          customerEmail,
          bookingDate,
          startTime: created.start_time,
          endTime: created.end_time,
          notes,
        }).catch((err) => console.error('Email send failed (non-fatal):', err));

        return json(201, created);
      });
    } catch (err) {
      console.error('booking create error:', err);
      return json(500, { error: err.message || 'Internal server error' });
    }
  }

  /* ---- Admin-only: list, update status, delete ---- */
  const adminFail = requireAdmin(headers);
  if (adminFail) return json(adminFail.statusCode, JSON.parse(adminFail.body));
  if (method !== 'GET') {
    const csrfFail = assertCsrf(headers);
    if (csrfFail) return json(csrfFail.statusCode, JSON.parse(csrfFail.body));
  }

  try {
    if (method === 'GET') {
      const date = qs.date;
      const stylistId = parsePositiveInt(qs.stylistId);
      const status = qs.status;
      const limit = parsePositiveInt(qs.limit) || 50;

      return await withClient(async (client) => {
        let sql = `SELECT b.id, b.stylist_id, s.name AS stylist_name,
                          b.service_id, sv.name AS service_name,
                          b.customer_name, b.customer_phone, b.customer_email,
                          to_char(b.booking_date, 'YYYY-MM-DD') AS booking_date,
                          to_char(b.start_time, 'HH24:MI') AS start_time,
                          to_char(b.end_time, 'HH24:MI') AS end_time,
                          b.status, b.notes, b.created_at
                   FROM bookings b
                   LEFT JOIN stylists s ON s.id = b.stylist_id
                   LEFT JOIN services sv ON sv.id = b.service_id
                   WHERE 1=1`;
        const params = [];
        let i = 1;
        if (date) { sql += ` AND b.booking_date = $${i++}`; params.push(date); }
        if (stylistId) { sql += ` AND b.stylist_id = $${i++}`; params.push(stylistId); }
        if (status) { sql += ` AND b.status = $${i++}`; params.push(status); }
        sql += ` ORDER BY b.booking_date DESC, b.start_time DESC LIMIT $${i++}`;
        params.push(limit);
        const result = await client.query(sql, params);
        return json(200, result.rows);
      });
    }

    if (method === 'DELETE') {
      const id = parsePositiveInt(qs.id);
      if (!id) return json(400, { error: 'Booking ID required' });
      return await withClient(async (client) => {
        const deleted = await client.query('DELETE FROM bookings WHERE id = $1 RETURNING id', [id]);
        if (!deleted.rows.length) return json(404, { error: 'Booking not found' });
        return json(200, { success: true });
      });
    }

    if (method === 'PATCH') {
      const id = parsePositiveInt(qs.id);
      const status = String(body.status || '').trim();
      if (!id) return json(400, { error: 'Booking ID required' });
      if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
        return json(400, { error: 'Valid status required (pending, confirmed, completed, cancelled)' });
      }
      return await withClient(async (client) => {
        const updated = await client.query(
          'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING id, status',
          [status, id]
        );
        if (!updated.rows.length) return json(404, { error: 'Booking not found' });
        return json(200, updated.rows[0]);
      });
    }

    return json(405, { error: 'Method not allowed' });

  } catch (err) {
    console.error('bookings API error:', err);
    return json(500, { error: err.message || 'Internal server error' });
  }
}
