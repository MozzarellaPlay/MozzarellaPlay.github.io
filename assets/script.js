/* MozzarellaPlay — interactions */
(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Current year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Header state ---------- */
  const header = document.getElementById('header');
  let ticking = false;

  const updateHeader = () => {
    if (header) header.classList.toggle('is-scrolled', (window.scrollY || 0) > 24);
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateHeader);
    }
  }, { passive: true });
  updateHeader();

  /* ---------- Mobile menu ---------- */
  const burger = document.getElementById('burger');
  const navMenu = document.getElementById('navMenu');

  const setMenu = (open) => {
    if (!burger || !navMenu) return;
    navMenu.classList.toggle('is-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
    document.body.classList.toggle('no-scroll', open);
  };

  if (burger && navMenu) {
    burger.addEventListener('click', () => setMenu(!navMenu.classList.contains('is-open')));
    navMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setMenu(false);
    });
    document.addEventListener('click', (e) => {
      if (!navMenu.classList.contains('is-open')) return;
      if (!navMenu.contains(e.target) && !burger.contains(e.target)) setMenu(false);
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 920) setMenu(false);
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- App filters ---------- */
  const filterButtons = document.querySelectorAll('.filter');
  const appCards = document.querySelectorAll('.app');
  const filterStatus = document.getElementById('filterStatus');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });

      let shown = 0;

      appCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;

        if (match) {
          card.hidden = false;
          card.classList.add('is-visible');
          card.classList.remove('is-in');
          void card.offsetWidth;
          card.classList.add('is-in');
          shown += 1;
        } else {
          card.hidden = true;
          card.classList.remove('is-in');
        }
      });

      if (filterStatus) {
        filterStatus.textContent = `Показано приложений: ${shown}`;
      }
    });
  });

  /* ---------- Mascot easter egg ---------- */
  const mascot = document.getElementById('mascot');
  const speech = document.getElementById('speech');
  const barkPhrases = [
    'Гав! Выбирай игру 👇',
    'Гав-гав! Это я придумал игры 🎮',
    'Лучшие приложения — внизу 😉',
    'Я — самый сырный корги! 🧀'
  ];
  let barkIndex = 0;
  let booTimer = null;
  let popTimer = null;

  if (mascot && speech) {
    mascot.addEventListener('click', () => {
      barkIndex = (barkIndex + 1) % barkPhrases.length;
      speech.textContent = barkPhrases[barkIndex];

      mascot.classList.remove('is-boo');
      speech.classList.remove('is-pop');
      void speech.offsetWidth;
      mascot.classList.add('is-boo');
      speech.classList.add('is-pop');

      window.clearTimeout(booTimer);
      window.clearTimeout(popTimer);
      booTimer = window.setTimeout(() => mascot.classList.remove('is-boo'), 650);
      popTimer = window.setTimeout(() => speech.classList.remove('is-pop'), 450);
    });
  }

  /* ---------- Copy e-mail ---------- */
  const copyBtn = document.getElementById('copyEmail');
  const copyLabel = document.getElementById('copyLabel');
  const copyToast = document.getElementById('copyToast');

  const fallbackCopy = (text) => new Promise((resolve, reject) => {
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      if (ok) resolve();
      else reject(new Error('copy failed'));
    } catch (err) {
      reject(err);
    }
  });

  const copyWithTimeout = (text, ms) => Promise.race([
    navigator.clipboard.writeText(text).then(() => true),
    new Promise((resolve) => window.setTimeout(() => resolve(false), ms))
  ]).catch(() => false);

  if (copyBtn) {
    const email = copyBtn.dataset.email || '';
    let labelTimer = null;

    copyBtn.addEventListener('click', async () => {
      let ok = false;

      if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
        ok = await copyWithTimeout(email, 800);
      }

      if (!ok) {
        try {
          await fallbackCopy(email);
          ok = true;
        } catch (err) {
          ok = false;
        }
      }

      if (copyToast) {
        copyToast.textContent = ok
          ? `Почта скопирована: ${email}`
          : `Не удалось скопировать — адрес: ${email}`;
        copyToast.classList.add('is-visible');
      }

      if (ok && copyLabel) {
        copyLabel.textContent = 'Скопировано ✓';
        window.clearTimeout(labelTimer);
        labelTimer = window.setTimeout(() => {
          copyLabel.textContent = 'Скопировать';
          if (copyToast) copyToast.classList.remove('is-visible');
        }, 2800);
      }
    });
  }
})();
