/* Lustre Hair — small, human interactions.
   Motion used sparingly: lightbox, subtle fade-in, mobile menu. Nothing gratuitous. */

import { animate } from 'motion';

(function () {
  const WHATSAPP = '254700000000';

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
      <article class="service-item">
        <div class="service-mark">${s.icon}</div>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <a href="https://wa.me/${WHATSAPP}?text=Hi%20Lustre,%20I%20want%20to%20book%20a%20${encodeURIComponent(s.name)}.%20Please%20share%20your%20prices%20and%20availability." class="btn btn--rose" style="width:100%;">Message me</a>
      </article>
    `).join('');
  }

  function renderGallery() {
    const grid = $('#gallery-grid');
    grid.innerHTML = gallery.map((g) => {
      const media = g.src
        ? `<img src="${g.src}" alt="${g.title}" loading="lazy" />`
        : `<div class="placeholder">Add your photo: ${g.title}</div>`;
      return `
        <div class="gallery-item" data-id="${g.id}">
          <div class="gallery-media">${media}</div>
          <h4>${g.title}</h4>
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
    const media = el.querySelector('img, .placeholder');
    const title = el.querySelector('h4').textContent;
    const src = media.tagName === 'IMG' ? media.src : '';
    lightboxContent.innerHTML = src
      ? `<img src="${src}" alt="${title}" />`
      : `<div class="placeholder">${title}</div>`;
    lightboxCaption.textContent = title;
    lightbox.classList.add('open');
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
      lightbox.classList.remove('open');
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
    const copy = $('.hero-copy');
    const portrait = $('.portrait-frame');
    animate(copy, { opacity: [0, 1], y: [14, 0] }, { duration: 0.5, delay: 0.1, easing: [0.23, 1, 0.32, 1] });
    animate(portrait, { opacity: [0, 1], y: [14, 0] }, { duration: 0.5, delay: 0.25, easing: [0.23, 1, 0.32, 1] });
  }

  /* ---------- Mobile menu ---------- */
  const hamburger = $('#hamburger');
  const navList = $('#nav-list');
  if (hamburger && navList) {
    let open = false;
    hamburger.addEventListener('click', () => {
      open = !open;
      hamburger.setAttribute('aria-expanded', String(open));
      if (open) {
        navList.style.display = 'flex';
        navList.style.flexDirection = 'column';
        navList.style.position = 'absolute';
        navList.style.top = 'var(--header-h)';
        navList.style.left = '0';
        navList.style.right = '0';
        navList.style.background = 'var(--white)';
        navList.style.padding = '1.5rem';
        navList.style.borderTop = '1px solid var(--line)';
        navList.style.boxShadow = 'var(--shadow-sm)';
        navList.style.gap = '1rem';
        animate(navList, { opacity: [0, 1], y: [-10, 0] }, { duration: 0.25 });
      } else {
        animate(navList, { opacity: [1, 0], y: [0, -10] }, { duration: 0.2 }).then(() => {
          navList.style.display = 'none';
        });
      }
    });
  }

  /* ---------- Init ---------- */
  renderServices();
  renderGallery();
  revealHero();

})();
