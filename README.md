# Lustre Hair Atelier — WhatsApp-first booking site

A beautiful, single-page website for a hairdressing venture. Designed to get more calls — clients browse the portfolio and book via WhatsApp. No database, no backend, no emails. Just HTML, CSS, and Motion UI animations.

## Features
- **Hero section** with call-to-action to WhatsApp
- **Services** — each with a direct WhatsApp booking link
- **Portfolio gallery** with image/video support, category filters, and a Motion-powered lightbox
- **WhatsApp-first contact** — floating button, click-to-chat, and an inquiry form that opens WhatsApp with pre-filled details
- **Rongai, Nairobi** location with click-to-call and Google Maps directions
- **Motion UI animations** — scroll reveals, staggered entrances, micro-interactions
- Fully responsive, mobile-friendly

## Tech stack
- Static HTML + custom CSS (no framework)
- [Motion](https://motion.dev) for animations (via CDN)
- Vanilla JavaScript (ES modules)
- Google Fonts: Playfair Display + Manrope

## Quick start
Open `index.html` directly in your browser. No build step, no server needed.

## Deploy
It's a static site — deploy anywhere:
- **Netlify**: drag-and-drop the folder, or connect this GitHub repo
- **Vercel**: same
- **GitHub Pages**: enable in repo settings

## Customising for your friend
Edit these in `index.html` / `script.js`:
- Phone/WhatsApp number: `254700000000` (update `WHATSAPP_NUMBER` in `script.js` and all `wa.me` links)
- Location: `Rongai, Nairobi` (update address, map link, footer)
- Services & portfolio items: `services` and `galleryItems` arrays in `script.js`
- Colours: `:root` variables in `styles/style.css`

## Project structure
```
index.html             # Single-page site
styles/style.css       # Design system + animations
script.js              # Motion interactions, data, rendering
assets/favicon.svg     # Salon favicon
README.md
DESIGN.md
```
