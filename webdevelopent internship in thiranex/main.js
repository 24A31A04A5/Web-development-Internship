/**
 * KSC Portfolio — main.js  v2.0
 * ─────────────────────────────────────────────────
 * 1. Theme toggle (light / dark) + localStorage
 * 2. Mobile nav toggle (aria-expanded, Escape key)
 * 3. Scroll-reveal with staggered animation delays
 * 4. Project filter (aria-pressed state)
 * 5. Contact form: inline validation + error handling
 * 6. Character counter for textarea
 * 7. Smooth anchor scroll + focus management
 */

(function () {
  'use strict';

  /* ─── 1. THEME TOGGLE ───────────────────────── */
  const root        = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');

  // Read saved theme or fall back to system preference
  function getInitialTheme() {
    const saved = localStorage.getItem('ksc-theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
      );
    }
    localStorage.setItem('ksc-theme', theme);
  }

  // Apply on page load immediately (before paint)
  applyTheme(getInitialTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') || 'dark';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* ─── 2. MOBILE NAV TOGGLE ─────────────────── */
  const navToggle  = document.querySelector('.nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      const next   = !isOpen;
      navToggle.setAttribute('aria-expanded', String(next));
      navToggle.setAttribute(
        'aria-label',
        next ? 'Close navigation menu' : 'Open navigation menu'
      );
      primaryNav.classList.toggle('open', next);
    });

    // Close when a nav link is clicked (mobile)
    primaryNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', closeNav);
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('open')) {
        closeNav();
        navToggle.focus();
      }
    });

    // Close when clicking outside header
    document.addEventListener('click', (e) => {
      if (!navToggle.closest('.header-inner').contains(e.target)) {
        closeNav();
      }
    });

    function closeNav() {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open navigation menu');
      primaryNav.classList.remove('open');
    }
  }

  /* ─── 3. SCROLL REVEAL ──────────────────────── */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el    = entry.target;
            const delay = el.style.getPropertyValue('--reveal-delay') || '0s';

            // Apply stagger delay then add visible class
            el.style.transitionDelay = delay;
            el.classList.add('visible');
            revealObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: show all immediately (no IntersectionObserver or reduced-motion)
    revealEls.forEach(el => el.classList.add('visible'));
  }

  // Respect reduced-motion preference
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ─── 4. PROJECT FILTER ─────────────────────── */
  const filterBtns  = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.full-card[data-category]');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        filterBtns.forEach(b => {
          b.setAttribute('aria-pressed', 'false');
          b.classList.remove('active');
        });
        btn.setAttribute('aria-pressed', 'true');
        btn.classList.add('active');

        let visibleCount = 0;
        projectCards.forEach(card => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.dataset.hidden = match ? 'false' : 'true';

          // Re-trigger reveal animation for newly shown cards
          if (match) {
            visibleCount++;
            card.classList.remove('visible');
            requestAnimationFrame(() => {
              requestAnimationFrame(() => card.classList.add('visible'));
            });
          }
        });

        // Announce to screen readers
        const heading = document.getElementById('proj-list-heading');
        if (heading) {
          heading.textContent = filter === 'all'
            ? 'All projects'
            : `${btn.textContent.trim()} projects (${visibleCount} result${visibleCount !== 1 ? 's' : ''})`;
        }
      });
    });
  }

  /* ─── 5. CONTACT FORM VALIDATION ───────────── */
  const form = document.getElementById('contact-form');

  if (form) {
    const fields = {
      name:    document.getElementById('name'),
      email:   document.getElementById('email'),
      subject: document.getElementById('subject'),
      message: document.getElementById('message'),
    };

    const errorEls = {
      name:    document.getElementById('name-error'),
      email:   document.getElementById('email-error'),
      subject: document.getElementById('subject-error'),
      message: document.getElementById('message-error'),
    };

    const errorSummary = document.getElementById('error-summary');
    const errorList    = document.getElementById('error-list');
    const formSuccess  = document.getElementById('form-success');
    const submitStatus = document.getElementById('submit-status');
    const charCount    = document.getElementById('char-count');

    /* ── 6. Character counter ─────────────────── */
    if (fields.message && charCount) {
      fields.message.addEventListener('input', () => {
        const len = fields.message.value.length;
        const min = 20;
        charCount.textContent = `${len} / ${min}`;
        charCount.style.color = len >= min
          ? 'var(--color-success)'
          : 'var(--color-error)';
      });
    }

    /* ── Inline validation on blur / input ───── */
    Object.keys(fields).forEach(key => {
      const field = fields[key];
      if (!field) return;
      field.addEventListener('blur', () => validateField(key));
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) validateField(key);
      });
    });

    function validateField(key) {
      const field = fields[key];
      const errEl = errorEls[key];
      if (!field || !errEl) return true;

      let message = '';

      if (key === 'name') {
        if (!field.value.trim())
          message = 'Full name is required.';
        else if (field.value.trim().length < 2)
          message = 'Name must be at least 2 characters.';
      }

      if (key === 'email') {
        if (!field.value.trim())
          message = 'Email address is required.';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()))
          message = 'Please enter a valid email address.';
      }

      if (key === 'subject') {
        if (!field.value) message = 'Please select a subject.';
      }

      if (key === 'message') {
        if (!field.value.trim())
          message = 'Message is required.';
        else if (field.value.trim().length < 20)
          message = `Message must be at least 20 characters (currently ${field.value.trim().length}).`;
      }

      if (message) {
        showFieldError(field, errEl, message);
        return false;
      }
      clearFieldError(field, errEl);
      return true;
    }

    function showFieldError(field, errEl, message) {
      field.classList.add('error');
      field.setAttribute('aria-invalid', 'true');
      errEl.textContent = message;
      errEl.removeAttribute('hidden');
    }

    function clearFieldError(field, errEl) {
      field.classList.remove('error');
      field.removeAttribute('aria-invalid');
      errEl.textContent = '';
      errEl.setAttribute('hidden', '');
    }

    /* ── Submit ──────────────────────────────── */
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      const results  = Object.keys(fields).map(key => validateField(key));
      const allValid = results.every(Boolean);

      if (!allValid) {
        const errors = [];
        Object.keys(fields).forEach(key => {
          const errEl = errorEls[key];
          if (errEl && !errEl.hasAttribute('hidden') && errEl.textContent) {
            errors.push({ key, message: errEl.textContent });
          }
        });

        errorList.innerHTML = errors
          .map(err => `<li><a href="#${err.key}">${err.message}</a></li>`)
          .join('');

        errorSummary.removeAttribute('hidden');
        errorSummary.focus();
        submitStatus.textContent = 'Form has errors. Please review and correct them.';
        return;
      }

      errorSummary.setAttribute('hidden', '');
      errorList.innerHTML = '';

      const submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      submitStatus.textContent = 'Sending your message…';

      // Simulate async submission (replace with real fetch in production)
      setTimeout(() => {
        form.setAttribute('hidden', '');
        formSuccess.removeAttribute('hidden');
        formSuccess.focus();
        submitStatus.textContent = 'Message sent successfully.';
      }, 1200);
    });
  }

  /* ─── 7. SMOOTH ANCHOR SCROLL + FOCUS ──────── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (target.tabIndex < 0) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

})();
