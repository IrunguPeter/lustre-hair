# Lustre Hair Atelier — Online booking system

A beautiful, ready-to-use booking system for a hairdressing venture. Clients pick a service, choose a stylist, select an available date/time and confirm — with WhatsApp integration and an admin dashboard to manage appointments.

## Features
- Public booking page with multi-step wizard (service → stylist → date & time → details → confirm)
- Real-time availability: slots are blocked when a stylist is already booked
- KSh pricing (Kenya-focused) with WhatsApp confirmation
- Admin dashboard: list, confirm, complete, cancel and delete bookings
- Works offline-first via `localStorage`; connects to Postgres via Vercel serverless API when deployed
- Mobile-responsive, accessible, no build step

## Tech stack
- Static HTML + custom CSS (no framework), vanilla JavaScript
- Google Fonts: Playfair Display + Manrope
- API: Netlify Functions (`netlify/functions/`) with `pg` (Postgres)
- Deploy target: Netlify (+ Postgres)

## Quick start (local preview)

Open `index.html` directly in your browser — the booking wizard works immediately using browser `localStorage` (no server needed). Bookings persist in the browser until cleared.

To try the admin dashboard, open `admin/index.html` and enter the admin token (default: `lustre-admin-dev`).

## Deploy to Netlify

1. `cd lustre-hair`
2. Copy `.env.local.example` to `.env.local` and set `DATABASE_URL`, `ADMIN_TOKEN`, `CSRF_TOKEN`.
3. Create the database tables by running `api/schema.sql` against your Postgres database.
4. Install Netlify CLI: `npm install -g netlify-cli`
5. `netlify dev` to test locally, or connect your GitHub repo to Netlify and deploy.

The API routes (all under `/api/bookings`):
- `POST /api/bookings` — create a booking (public)
- `GET /api/bookings?date=&stylistId=&status=` — list bookings (admin)
- `GET /api/bookings?action=availability&date=&stylistId=&serviceId=` — free time slots (public)
- `PATCH /api/bookings?id=` — update booking status (admin)
- `DELETE /api/bookings?id=` — cancel a booking (admin)

Set environment variables in your Netlify site dashboard (Site settings → Environment variables):
- `DATABASE_URL` — your Postgres connection string
- `ADMIN_TOKEN` — secret for the admin dashboard
- `CSRF_TOKEN` — secret for state-changing admin requests
- `RESEND_API_KEY` — your Resend API key (from https://resend.com/api-keys)
- `FROM_EMAIL` — sender address (must be a verified domain in Resend)
- `SALON_EMAIL` — where new-booking notifications go

When a client books, they receive a styled confirmation email and the salon gets a notification email. If `RESEND_API_KEY` is not set, the booking still saves — emails are just skipped.

## Project structure
```
index.html             # Public booking page
styles/style.css       # Shared design system + admin table styles
script.js              # Booking wizard logic
assets/favicon.svg     # Salon favicon
netlify.toml           # Netlify config + redirects
netlify/functions/_db.js           # Postgres helper
netlify/functions/_auth.js         # Simple admin token auth
netlify/functions/bookings.js      # Booking + availability API (Netlify Function)
api/schema.sql         # Database schema + seed data
admin/index.html       # Admin dashboard
admin/styles/admin.css
admin/script.js
```

## Customising for your friend
Edit the `services` and `stylists` arrays in `script.js`, the phone/WhatsApp number (`254700000000`) across HTML files, and the salon address/hours in the footer and `schema.sql`. Colours live in `:root` in `styles/style.css`.
