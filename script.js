/* =====================================================================
   בלה גבריאלוב — interactions
   ===================================================================== */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ----- Year in footer ----- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ----- Header scrolled state ----- */
  const header = document.getElementById('siteHeader');
  let lastScroll = 0;
  const onScroll = () => {
    const y = window.scrollY;
    header?.classList.toggle('scrolled', y > 24);
    lastScroll = y;
  };
  document.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ----- Mobile drawer ----- */
  const burger = document.getElementById('hamburger');
  const drawer = document.getElementById('mobileNav');
  const setDrawer = (open) => {
    if (!burger || !drawer) return;
    burger.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('no-scroll', open);
  };
  burger?.addEventListener('click', () => {
    const open = burger.getAttribute('aria-expanded') !== 'true';
    setDrawer(open);
  });
  drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setDrawer(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') setDrawer(false);
  });

  /* ----- Scroll reveal ----- */
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -50px 0px' });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
  }

  /* ----- Stat counters ----- */
  const counters = document.querySelectorAll('.stat-num[data-count]');
  const animateCount = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const duration = 1500;
    const start = performance.now();
    const startVal = 0;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(startVal + (target - startVal) * eased).toLocaleString('he-IL');
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ('IntersectionObserver' in window && !reduceMotion) {
    const co = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          co.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => co.observe(el));
  } else {
    counters.forEach(el => { el.textContent = parseInt(el.dataset.count, 10).toLocaleString('he-IL'); });
  }

  /* ----- Parallax orbs in hero ----- */
  if (!reduceMotion) {
    const hero = document.querySelector('.hero');
    const orbs = document.querySelectorAll('.hero-visual .orb, .hero-rings');
    const onMove = (clientX, clientY) => {
      if (!hero) return;
      const rect = hero.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width - 0.5;
      const y = (clientY - rect.top) / rect.height - 0.5;
      orbs.forEach((o, i) => {
        const depth = (i + 1) * 8;
        o.style.transform = `translate(${x * depth}px, ${y * depth}px)`;
      });
    };
    hero?.addEventListener('mousemove', e => onMove(e.clientX, e.clientY));
    // Scroll-based parallax
    let raf = null;
    const onScrollParallax = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        document.querySelectorAll('.orb-a').forEach(el => el.style.translate = `0 ${y * 0.15}px`);
        document.querySelectorAll('.orb-b').forEach(el => el.style.translate = `0 ${y * 0.08}px`);
        document.querySelectorAll('.hero-rings').forEach(el => el.style.translate = `0 ${y * -0.1}px`);
        raf = null;
      });
    };
    document.addEventListener('scroll', onScrollParallax, { passive: true });
  }

  /* ----- 3D tilt (cards & portrait) ----- */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach(el => {
      const onPointer = (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - y) * 8;
        const ry = (x - 0.5) * 10;
        el.style.transform = `perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`;
        el.style.setProperty('--mx', `${x * 100}%`);
        el.style.setProperty('--my', `${y * 100}%`);
      };
      const reset = () => { el.style.transform = ''; };
      el.addEventListener('pointermove', onPointer);
      el.addEventListener('pointerleave', reset);
      el.addEventListener('blur', reset);
    });
  }

  /* ----- Magnetic CTA ----- */
  if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-magnetic]').forEach(el => {
      const onMove = (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = `translate(${x * 0.18}px, ${y * 0.25}px)`;
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ----- Cursor follower ----- */
  const blob = document.querySelector('.cursor-blob');
  if (blob && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion) {
    let mx = -100, my = -100, bx = -100, by = -100;
    document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });
    const tick = () => {
      bx += (mx - bx) * 0.18;
      by += (my - by) * 0.18;
      blob.style.transform = `translate3d(${bx - 14}px, ${by - 14}px, 0)`;
      requestAnimationFrame(tick);
    };
    tick();
    document.querySelectorAll('a, button, [data-tilt], summary').forEach(el => {
      el.addEventListener('mouseenter', () => blob.classList.add('lg'));
      el.addEventListener('mouseleave', () => blob.classList.remove('lg'));
    });
  }

  /* ----- Smooth scroll for anchor links ----- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
      const id = link.getAttribute('href');
      if (id === '#' || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 70;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ----- FAQ — only one open at a time ----- */
  const faqDetails = document.querySelectorAll('.faq-list details');
  faqDetails.forEach(d => {
    d.addEventListener('toggle', () => {
      if (d.open) {
        faqDetails.forEach(o => { if (o !== d) o.open = false; });
      }
    });
  });

  /* ----- Form ----- */
  const form = document.querySelector('.contact-form');
  if (form) {
    const status = form.querySelector('.form-status');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const phone = (data.get('phone') || '').toString().trim();
      const consent = form.querySelector('#f-consent').checked;
      if (!name || !phone) {
        status.textContent = 'אנא מלאי שם וטלפון.';
        status.style.color = '#7B2D26';
        return;
      }
      if (!consent) {
        status.textContent = 'נא לאשר את תיבת הסכמה ליצירת קשר.';
        status.style.color = '#7B2D26';
        return;
      }
      // Build WhatsApp message — works without a backend
      const service = (data.get('service') || '').toString();
      const msg = (data.get('message') || '').toString();
      const text = `שלום בלה,%0Aשמי ${encodeURIComponent(name)}%0Aטלפון: ${encodeURIComponent(phone)}` +
                   (service ? `%0Aמתעניינת ב: ${encodeURIComponent(service)}` : '') +
                   (msg ? `%0A%0A${encodeURIComponent(msg)}` : '');
      const url = `https://wa.me/972500000000?text=${text}`;
      status.textContent = 'מעבירה אותך לוואטסאפ…';
      status.style.color = '#7B2D26';
      setTimeout(() => { window.open(url, '_blank', 'noopener'); }, 400);
    });
  }

  /* ----- Marquee duplication for seamless loop ----- */
  document.querySelectorAll('.marquee-track').forEach(track => {
    track.innerHTML = track.innerHTML + track.innerHTML;
  });
})();
