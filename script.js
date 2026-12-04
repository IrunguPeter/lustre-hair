/* Lustre Hair — small, human interactions.
   Subtle Motion only: lightbox, gentle fade-in, mobile menu. Nothing gratuitous. */

import { animate } from 'motion';

(function () {
  const WHATSAPP = '254706184903';

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  /* ---------- Data ---------- */
  const services = [
    { name: 'Haircut & Style', icon: '✂️', desc: 'Wash, cut and blow-dry for women or men.' },
    { name: 'Blow Dry', icon: '💇‍♀️', desc: 'Smooth, voluminous blow-dry and finish.' },
    { name: 'Color & Highlights', icon: '🎨', desc: 'Full colour or foil highlights with toner.' },
    { name: 'Braids & Protective Styles', icon: '🧶', desc: 'Box braids, cornrows, twists and locs maintenance.' },
    { name: 'Keratin Treatment', icon: '✨', desc: 'Smoothing keratin treatment for frizz-free shine.' },
    { name: 'Bridal Hair', icon: '💍', desc: 'Full bridal styling including trial consultation.' },
    { name: "Kids Haircut", icon: '👧', desc: 'Gentle haircut for children under 12.' },
  ];

  const gallery = [
    { id: 1, title: 'Box braids', type: 'image', src: '' },
    { id: 2, title: 'Colour & highlights', type: 'image', src: '' },
    { id: 3, title: 'Bridal updo', type: 'image', src: '' },
    { id: 4, title: 'Keratin smooth', type: 'image', src: '' },
    { id: 5, title: 'Kids haircut', type: 'image', src: '' },
    { id: 6, title: 'Twist out', type: 'image', src: '' },
    { id: 7, title: 'Balayage', type: 'image', src: '' },
    { id: 8, title: 'Blow-out', type: 'image', src: '' },
  ];

  /* ---------- Render ---------- */
  function renderServices() {
    const list = $('#services-list');
    list.innerHTML = services.map((s) => `
      <article class="bg-background rose-border rounded-xl p-6 shadow-sm flex items-start justify-between mb-0">
        <div class="flex flex-col">
          <div class="text-3xl mb-3">${s.icon}</div>
          <h3 class="font-headline text-headline-md text-on-surface mb-2">${s.name}</h3>
          <p class="font-body text-body-md text-on-surface-variant mb-4">${s.desc}</p>
        </div>
        <a href="https://wa.me/${WHATSAPP}?text=Hi%20Lustre,%20I%20want%20to%20book%20a%20${encodeURIComponent(s.name)}.%20Please%20share%20your%20prices%20and%20availability." class="bg-primary text-on-primary font-label-md text-label-md py-3 px-6 rounded text-center shadow-sm w-full">
          Message me
        </a>
      </article>
    `).join('');
  }

  function renderGallery() {
    const grid = $('#gallery-grid');
    grid.innerHTML = gallery.map((g) => {
      const media = g.src
        ? `<img src="${g.src}" alt="${g.title}" loading="lazy" class="absolute inset-0 w-full h-full object-cover" />`
        : `<div class="absolute inset-0 bg-surface-container flex items-center justify-center"><span class="text-on-surface-variant text-sm font-headline italic">Add your photo: ${g.title}</span></div>`;
      return `
        <div class="gallery-item" data-id="${g.id}">
          <div class="rounded-xl overflow-hidden rose-border relative h-[200px] shadow-sm group">${media}</div>
          <h4 class="font-headline text-headline-sm text-on-surface mt-3 mb-1">${g.title}</h4>
        </div>
      `;
    }).join('');
  }

  /* ---------- Lightbox ---------- */
  const lightbox = $('#lightbox');
  const lightboxContent = $('#lightbox-content');
  const lightboxCaption = $('#lightbox-caption');
  const lightboxClose = $('#lightbox-close');

  function openLightbox(el) {
    const media = el.querySelector('img');
    const title = el.querySelector('h4').textContent;
    const src = media ? media.src : '';
    lightboxContent.innerHTML = src
      ? `<img src="${src}" alt="${title}" class="max-w-full max-h-[60vh] rounded-xl shadow-2xl" />`
      : `<div class="bg-surface-container flex items-center justify-center h-[60vh] rounded-xl shadow-2xl"><span class="text-on-surface-variant text-headline-md font-headline italic">${title}</span></div>`;
    lightboxCaption.textContent = title;
    lightbox.classList.remove('hidden');
    document.body.style.overflow = 'hidden';

    animate(lightbox, { opacity: [0, 1] }, { duration: 0.2 });
    animate(lightboxContent, {
      scale: [0.94, 1],
      opacity: [0, 1],
      y: [12, 0],
    }, { duration: 0.35, easing: [0.23, 1, 0.32, 1] });
  }

  function closeLightbox() {
    animate(lightboxContent, {
      scale: [1, 0.94],
      opacity: [1, 0],
      y: [0, 12],
    }, { duration: 0.2 }).then(() => {
      lightbox.classList.add('hidden');
      lightboxContent.innerHTML = '';
      document.body.style.overflow = '';
    });
    animate(lightbox, { opacity: [1, 0] }, { duration: 0.15 });
  }

  $('#gallery-grid').addEventListener('click', (e) => {
    const item = e.target.closest('.gallery-item');
    if (item) openLightbox(item);
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---------- Subtle entrance ---------- */
  function revealHero() {
    animate($('.font-display.text-\[3rem\]'), { opacity: [0, 1], y: [14, 0] }, { duration: 0.5, delay: 0.1, easing: [0.23, 1, 0.32, 1] });
    animate($('.h-\[420px\]'), { opacity: [0, 1], y: [14, 0] }, { duration: 0.5, delay: 0.25, easing: [0.23, 1, 0.32, 1] });
  }

  /* ---------- Mobile menu ---------- */
  const hamburger = $('button[aria-label="Menu"]');
  if (hamburger) {
    // Simple toggle - could expand into full overlay
    hamburger.addEventListener('click', () => {
      alert('Menu coming soon — for now, use WhatsApp to book directly.');
    });
  }

  /* ---------- Init ---------- */
  renderServices();
  renderGallery();
  revealHero();

})();
