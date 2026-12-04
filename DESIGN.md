# Lustre Hair Atelier — design notes

## Visual direction
Warm, feminine, elegant — designed for a hairdressing venture. The UI avoids "generated" flatness by using:
- A curated palette of dusty rose, warm gold, cream and deep ink
- Serif headings (Playfair Display) paired with a clean sans-serif (Manrope)
- Soft shadows, rounded cards and subtle radial gradient accents
- A bespoke SVG logomark and stylist initials avatars (no external image dependencies)

## Colour tokens (`:root`)
| Token | Value | Use |
|-------|-------|-----|
| `--ink` | `#141016` | Headings, primary text |
| `--rose` | `#b56f7e` | Primary actions, accents |
| `--gold` | `#c9a227` | Total price, secondary accent |
| `--cream` | `#fbfaf7` | Page background |
| `--paper` | `#f3eee8` | Cards, sections |
| `--line` | `#e7dccf` | Borders |

## Key UI patterns
- **Booking wizard** — 5 steps (service, stylist, date & time, details, confirm) in a centred modal overlay
- **Availability** — 30-minute grid from 09:00–18:00; slots blocked by existing bookings for that stylist/date
- **Admin dashboard** — bookings table with status pills (pending/confirmed/completed/cancelled), inline status update and delete
- **WhatsApp float button** — clients can message the salon directly with a pre-filled booking summary

## Responsive
Single column below 640px; stacked wizard buttons; full-width inputs.

## Deployment note
The frontend works offline via `localStorage`. When deployed to Vercel with Postgres configured, `api/bookings` persists data server-side and powers availability checks. Set `ADMIN_TOKEN` before deploying.
