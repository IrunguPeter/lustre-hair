/* Lustre Hair Atelier — Motion-powered interactions.
   Vanilla JS + Motion (https://motion.dev) for scroll reveals, stagger entrances, and micro-interactions. */

import { animate } from 'motion';

(function () {
  const WHATSAPP_NUMBER = '254700000000';

  /* ---------- Helpers ---------- */
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function fmtDateShort(iso) {
    const d = new Date(iso + 'T00:00:00Z');
    return d.toLocaleDateString('en-KE', { weekday: 'short', month: 'short', day: 'numeric' });
  }

  function waText(extra) {
    const base = `Hi Lustre Hair Atelier, I'd like to book a hair appointment.\n`;
    return encodeURIComponent(base + (extra || ''));
  }

  function waUrl(extra) {
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${waText(extra)}`;
  }

  /* ---------- Data ---------- */
  const services = [
    { id: 1, name: 'Haircut & Style', icon: '✂️', desc: 'Wash, cut and blow-dry for women or men.' },
    { id: 2, name: 'Blow Dry', icon: '💇‍♀️', desc: 'Smooth, voluminous blow-dry and finish.' },
    { id: 3, name: 'Color & Highlights', icon: '🎨', desc: 'Full color or foil highlights with toner.' },
    { id: 4, name: 'Braids & Protective Styles', icon: '🧶', desc: 'Box braids, cornrows, twists and locs maintenance.' },
    { id: 5, name: 'Keratin Treatment', icon: '✨', desc: 'Smoothing keratin treatment for frizz-free shine.' },
    { id: 6, name: 'Bridal Hair', icon: '💍', desc: 'Full bridal styling including trial consultation.' },
    { id: 7, name: "Kids Haircut", icon: '👧', desc: 'Gentle haircut for children under 12.' },
  ];

  const galleryItems = [
    { id: 1, title: 'Box Braids', category: 'braids', type: 'image', src: 'https://images.unsplash.com/photo-1593069927751-0652beb95a92?w=800&q=80' },
    { id: 2, title: 'Color & Highlights', category: 'color', type: 'image', src: 'https://images.unsplash.com/photo-1522336513872-228d08d44357?w=800&q=80' },
    { id: 3, title: 'Bridal Updo', category: 'bridal', type: 'image', src: 'https://images.unsplash.com/photo-1534526772-e39e001e68dc?w=800&q=80' },
    { id: 4, title: 'Keratin Smooth', category: 'keratin', type: 'image', src: 'https://images.unsplash.com/photo-1556228578-0d85b5f0a756?w=800&q=80' },
    { id: 5, title: 'Kids Haircut', category: 'kids', type: 'image', src: 'https://images.unsplash.com/photo-1590433361561-b9e67c1b291a?w=800&q=80' },
    { id: 6, title: 'Twist Out', category: 'braids', type: 'image', src: 'https://images.unsplash.com/photo-1572549317878-d970e173f9b5?w=800&q=80' },
    { id: 7, title: 'Balayage', category: 'color', type: 'image', src: 'https://images.unsplash.com/photo-1533483377288-53961e6ff61c?w=800&q=80' },
    { id: 8, title: 'Blow-out', category: 'cut', type: 'image', src: 'https://images.unsplash.com/photo-1534788548237-0a997589f2d0?w=800&q=80' },
  ];

  /* ---------- Render ---------- */
  function renderServices() {
    const grid = $('#services-grid');
    grid.innerHTML = services.map((s) => `
      <article class="service-card" data-id="${s.id}">
        <div class="service-mark">${s.icon}</div>
        <h3>${s.name}</h3>
        <p>${s.desc}</p>
        <a href="${waUrl(`Service: ${s.name}`)}" class="btn btn--rose" style="width:100%;margin-top:auto;">Book via WhatsApp</a>
      </article>
    `).join('');
  }

  function renderGallery() {
    const grid = $('#gallery-grid');
    grid.innerHTML = galleryItems.map((g) => {
      const media = g.type === 'video'
        ? `<video loop muted playsinline poster="${g.src}"><source src="${g.src}" type="video/mp4"></video>`
        : `<img src="${g.src}" alt="${g.title}" loading="lazy" />`;
      return `
        <div class="gallery-item" data-id="${g.id}" data-category="${g.category}">
          <div class="gallery-media">
            ${media}
            ${g.type === 'video' ? '<span class="video-badge">Video</span>' : ''}
          </div>
          <h4>${g.title}</h4>
          <span class="category">${g.category}</span>
        </div>
      `;
    }).join('');
  }

  /* ---------- Scroll Reveal (Motion) ---------- */
  function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = Number(el.dataset.revealDelay || 0);
          const stagger = Number(el.dataset.revealStagger || 0);

          animate(el, {
            opacity: [0, 1],
            y: [20, 0],
          }, {
            duration: 0.6,
            delay,
            easing: [0.23, 1, 0.32, 1],
          });

          el.style.visibility = 'visible';
          observer.unobserve(el);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    $$('[data-reveal]').forEach((el) => {
      el.style.visibility = 'hidden';
      observer.observe(el);
    });
  }

  /* ---------- Staggered Entrances ---------- */
  function initStaggeredGrids() {
    // Service cards stagger
    $$('.service-card').forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(12px)';
    });

    const observer2 = new IntersectionObserver((entries) => {
      entries.forEach((entry, idx) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const i = Array.from(el.parentNode.children).indexOf(el);
          animate(el, {
            opacity: [0, 1],
            y: [16, 0],
          }, {
            duration: 0.5,
            delay: i * 0.08,
            easing: [0.23, 1, 0.32, 1],
          });
          observer2.unobserve(el);
        }
      });
    }, { threshold: 0.1 });

    $$('.service-card, .gallery-item').forEach((el) => observer2.observe(el));
  }

  /* ---------- Lightbox (Motion) ---------- */
  const lightbox = $('#lightbox');
  const lightboxContent = $('#lightbox-content');
  const lightboxCaption = $('#lightbox-caption');
  const lightboxClose = $('#lightbox-close');

  function openLightbox(el) {
    const src = el.querySelector('img, video').src;
    const title = el.querySelector('h4').textContent;
    lightboxContent.innerHTML = el.querySelector('img')
      ? `<img src="${src}" alt="${title}" />`
      : `<video controls playsinline src="${src}"></video>`;
    lightboxCaption.textContent = title;
    lightbox.classList.add('open');

    animate(lightbox, { opacity: [0, 1] }, { duration: 0.25 });
    animate(lightboxContent, {
      scale: [0.9, 1],
      opacity: [0, 1],
      y: [12, 0],
    }, { duration: 0.4, easing: [0.23, 1, 0.32, 1] });
  }

  function closeLightbox() {
    animate(lightboxContent, {
      scale: [1, 0.9],
      opacity: [1, 0],
      y: [0, 12],
    }, { duration: 0.25 }).then(() => {
      lightbox.classList.remove('open');
      lightboxContent.innerHTML = '';
    });
    animate(lightbox, { opacity: [1, 0] }, { duration: 0.2 });
  }

  $('#gallery-grid').addEventListener('click', (e) => {
    const item = e.target.closest('.gallery-item');
    if (item) openLightbox(item);
  });

  lightboxClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---------- Gallery Filters ---------- */
  $$('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      $$('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.category;

      $$('.gallery-item').forEach((item, i) => {
        const show = cat === 'all' || item.dataset.category === cat;
        animate(item, {
          opacity: show ? [0.4, 1] : [1, 0.4],
          scale: show ? [0.95, 1] : [1, 0.95],
        }, {
          duration: 0.3,
          delay: i * 0.03,
          easing: [0.23, 1, 0.32, 1],
        });
        item.style.display = show ? 'flex' : 'none';
      });
    });
  });

  /* ---------- Navbar Scroll Effect ---------- */
  const header = $('#site-header');
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    const scrolled = window.scrollY;
    if (scrolled > 40) {
      header.style.boxShadow = '0 4px 20px rgba(20, 16, 22, 0.08)';
    } else {
      header.style.boxShadow = 'none';
    }

    // Hide/show header on scroll
    if (scrolled > lastScroll && scrolled > 100) {
      header.style.transform = 'translateY(-100%)';
    } else {
      header.style.transform = 'translateY(0)';
    }
    lastScroll = scrolled;
  });
  header.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';

  /* ---------- Inquiry Form -> WhatsApp ---------- */
  const form = $('#inquiry-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn.textContent;

      // Animate button state
      animate(btn, { scale: [1, 0.95, 1] }, { duration: 0.2 });
      btn.textContent = 'Sending...';
      btn.disabled = true;

      const name = $('#inq-name').value.trim();
      const phone = $('#inq-phone').value.trim();
      const service = $('#inq-service').value;
      const date = $('#inq-date').value;
      const notes = $('#inq-notes').value.trim();

      const extra =
        `Name: ${name}\n` +
        `Phone: ${phone}\n` +
        `Service: ${service}\n` +
        `Preferred date: ${date || 'Not specified'}\n` +
        `Notes: ${notes || 'None'}`;

      setTimeout(() => {
        window.open(waUrl(extra), '_blank');
        btn.textContent = originalText;
        btn.disabled = false;
        form.reset();
      }, 600);
    });
  }

  /* ---------- Mobile Menu ---------- */
  const hamburger = $('#hamburger');
  const navList = $('#nav-list'); // will add id in HTML
  if (hamburger && navList) {
    let open = false;
    hamburger.addEventListener('click', () => {
      open = !open;
      hamburger.setAttribute('aria-expanded', String(open));
      if (open) {
        animate(navList, {
          opacity: [0, 1],
          y: [-12, 0],
        }, { duration: 0.3 });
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
      } else {
        animate(navList, {
          opacity: [1, 0],
          y: [0, -12],
        }, { duration: 0.2 }).then(() => {
          navList.style.display = 'none';
        });
      }
    });
  }

  /* ---------- Init ---------- */
  renderServices();
  renderGallery();
  initScrollReveal();
  initStaggeredGrids();

  // Reveal hero elements on load
  animate($('#hero')?.querySelector('.kicker'), {
    opacity: [0, 1], y: [12, 0],
  }, { duration: 0.6, delay: 0.1, easing: [0.23, 1, 0.32, 1] });
  animate($('#hero')?.querySelector('h1'), {
    opacity: [0, 1], y: [16, 0],
  }, { duration: 0.6, delay: 0.25, easing: [0.23, 1, 0.32, 1] });
  animate($('#hero')?.querySelector('p'), {
    opacity: [0, 1], y: [16, 0],
  }, { duration: 0.6, delay: 0.4, easing: [0.23, 1, 0.32, 1] });
  animate($('#hero')?.querySelector('.hero-actions'), {
    opacity: [0, 1], y: [16, 0],
  }, { duration: 0.6, delay: 0.55, easing: [0.23, 1, 0.32, 1] });
  animate($('#hero')?.querySelector('.hero-visual'), {
    opacity: [0, 1], y: [20, 0],
  }, { duration: 0.8, delay: 0.3, easing: [0.23, 1, 0.32, 1] });

})();
