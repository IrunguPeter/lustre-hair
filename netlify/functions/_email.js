/* Lustre Hair Atelier — Resend email helper.
   Sends booking confirmation emails to the client and a notification to the salon. */

import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = process.env.FROM_EMAIL || 'Lustre Hair Atelier <bookings@lustrehair.co.ke>';
const SALON_EMAIL = process.env.SALON_EMAIL || 'hello@lustrehair.co.ke';

function fmtMoney(ksh) {
  return 'KSh ' + Number(ksh).toLocaleString();
}

function fmtDateShort(iso) {
  const d = new Date(iso + 'T00:00:00Z');
  return d.toLocaleDateString('en-KE', { weekday: 'long', month: 'long', day: 'numeric' });
}

function fmtTime(t) {
  const [h, m] = String(t).split(':').map(Number);
  const ampm = h >= 12 ? 'pm' : 'am';
  const hh = h % 12 || 12;
  return `${hh}:${String(m).padStart(2, '0')} ${ampm}`;
}

function servicePrice(serviceId) {
  const prices = { 1: 2500, 2: 1800, 3: 8500, 4: 6000, 5: 12000, 6: 15000, 7: 1200 };
  return prices[serviceId] || 0;
}

function serviceName(serviceId) {
  const names = {
    1: 'Haircut & Style',
    2: 'Blow Dry',
    3: 'Color & Highlights',
    4: 'Braids & Protective Styles',
    5: 'Keratin Treatment',
    6: 'Bridal Hair',
    7: "Kids Haircut",
  };
  return names[serviceId] || 'Service';
}

function stylistName(stylistId) {
  const names = { 1: 'Aisha Njeri', 2: 'Wanjiku Muthoni', 3: 'Naliaka Otieno' };
  return names[stylistId] || 'Stylist';
}

function clientEmailHtml(b) {
  const price = servicePrice(b.serviceId);
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>Your Lustre booking is confirmed</title>
    </head>
    <body style="margin:0;padding:0;font-family:'Manrope', system-ui, sans-serif;background:#fbfaf7;color:#141016;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;padding:32px 16px;">
        <tr>
          <td align="center" style="padding-bottom:24px;">
            <div style="width:48px;height:48px;border-radius:12px;background:#b56f7e;display:inline-flex;align-items:center;justify-content:center;font-size:22px;color:#fff;">✂</div>
          </td>
        </tr>
        <tr>
          <td style="background:#fff;border:1px solid #e7dccf;border-radius:20px;padding:32px;text-align:center;">
            <h1 style="font-family:'Playfair Display', Georgia, serif;font-size:26px;margin:0 0 10px;color:#141016;">Your appointment is booked ✨</h1>
            <p style="font-size:15px;color:#7a6b6d;margin:0 0 24px;">Hi ${b.customerName}, your Lustre Hair Atelier appointment is confirmed. We can't wait to see you.</p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3eee8;border-radius:14px;margin:0 0 24px;">
              <tr>
                <td style="padding:16px;">
                  <table role="presentation" width="100%">
                    <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Service</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${serviceName(b.serviceId)}</td></tr>
                    <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Stylist</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${stylistName(b.stylistId)}</td></tr>
                    <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Date</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${fmtDateShort(b.bookingDate)}</td></tr>
                    <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Time</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${fmtTime(b.startTime)} – ${fmtTime(b.endTime)}</td></tr>
                    <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Total</td><td style="font-size:16px;font-weight:800;color:#b56f7e;" align="right">${fmtMoney(price)}</td></tr>
                  </table>
                </td>
              </tr>
            </table>

            <p style="font-size:14px;color:#7a6b6d;margin:0 0 20px;">Location: Muthithi Road, Westlands, Nairobi<br/>Questions? WhatsApp us: <a href="https://wa.me/254700000000" style="color:#b56f7e;text-decoration:underline;">+254 700 000 000</a></p>

            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td align="center">
                  <a href="https://wa.me/254700000000?text=Hi%20Lustre,%20I%20have%20a%20booking%20confirmation%20for%20${encodeURIComponent(fmtDateShort(b.bookingDate))}%20at%20${encodeURIComponent(fmtTime(b.startTime))}.%20Name:%20${encodeURIComponent(b.customerName)}" style="display:inline-block;background:#b56f7e;color:#fff;text-decoration:none;padding:14px 28px;border-radius:12px;font-weight:700;font-size:15px;">Message on WhatsApp</a>
                </td>
              </tr>
            </table>

            <p style="font-size:12px;color:#a69696;margin-top:28px;">Lustre Hair Atelier &middot; Westlands, Nairobi</p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

function salonNotificationHtml(b) {
  const price = servicePrice(b.serviceId);
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>New booking at Lustre</title>
    </head>
    <body style="margin:0;padding:0;font-family:'Manrope', system-ui, sans-serif;background:#fbfaf7;color:#141016;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;padding:32px 16px;">
        <tr>
          <td align="center" style="padding-bottom:24px;">
            <div style="width:48px;height:48px;border-radius:12px;background:#b56f7e;display:inline-flex;align-items:center;justify-content:center;font-size:22px;color:#fff;">✂</div>
          </td>
        </tr>
        <tr>
          <td style="background:#fff;border:1px solid #e7dccf;border-radius:20px;padding:32px;">
            <h1 style="font-family:'Playfair Display', Georgia, serif;font-size:22px;margin:0 0 10px;color:#141016;">New booking received</h1>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Client</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${b.customerName}</td></tr>
              <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Phone</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${b.customerPhone}</td></tr>
              ${b.customerEmail ? `<tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Email</td><td style="font-size:16px;color:#141016;" align="right">${b.customerEmail}</td></tr>` : ''}
              <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Service</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${serviceName(b.serviceId)}</td></tr>
              <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Stylist</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${stylistName(b.stylistId)}</td></tr>
              <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Date &amp; time</td><td style="font-size:16px;font-weight:700;color:#141016;" align="right">${fmtDateShort(b.bookingDate)} at ${fmtTime(b.startTime)}</td></tr>
              <tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Total</td><td style="font-size:16px;font-weight:800;color:#b56f7e;" align="right">${fmtMoney(price)}</td></tr>
              ${b.notes ? `<tr><td style="font-size:13px;color:#7a6b6d;text-transform:uppercase;letter-spacing:0.1em;padding-bottom:4px;">Notes</td><td style="font-size:14px;color:#141016;" align="right">${b.notes}</td></tr>` : ''}
            </table>
            <p style="font-size:12px;color:#a69696;margin-top:28px;">Lustre Hair Atelier &middot; Westlands, Nairobi</p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
}

export async function sendBookingEmails(booking) {
  if (!process.env.RESEND_API_KEY) {
    console.warn('RESEND_API_KEY not set — skipping emails');
    return { sent: false };
  }

  const results = [];

  // 1) Confirmation to client (only if they provided an email)
  if (booking.customerEmail) {
    try {
      const r = await resend.emails.send({
        from: FROM_EMAIL,
        to: [booking.customerEmail],
        subject: `Your Lustre booking is confirmed — ${fmtDateShort(booking.bookingDate)}`,
        html: clientEmailHtml(booking),
      });
      results.push({ to: booking.customerEmail, id: r.data?.id });
    } catch (err) {
      console.error('Resend client email error:', err);
      results.push({ to: booking.customerEmail, error: err.message });
    }
  }

  // 2) Notification to salon
  try {
    const r = await resend.emails.send({
      from: FROM_EMAIL,
      to: [SALON_EMAIL],
      subject: `New Lustre booking — ${stylistName(booking.stylistId)} · ${fmtDateShort(booking.bookingDate)}`,
      html: salonNotificationHtml(booking),
    });
    results.push({ to: SALON_EMAIL, id: r.data?.id });
  } catch (err) {
    console.error('Resend salon email error:', err);
    results.push({ to: SALON_EMAIL, error: err.message });
  }

  return { sent: true, results };
}
