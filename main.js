/**
 * KSC Portfolio — main.js
 * Responsibilities:
 *  1. Mobile nav toggle (aria-expanded, focus trap)
 *  2. Project filter (aria-pressed state)
 *  3. Contact form: inline validation + accessible error handling
 *  4. Character counter for textarea
 */

(function () {
  'use strict';

  /* ─── 1. MOBILE NAV TOGGLE ─────────────────── */
  const navToggle = document.querySelector('.nav-toggle');
  const primaryNav = document.getElementById('primary-nav');

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      navToggle.setAttribute('aria-label', isOpen ? 'Open navigation menu' : 'Close navigation menu');
      primaryNav.classList.toggle('open', !isOpen);
    });

    // Close nav when a link is clicked (mobile)
    primaryNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', 'Open navigation menu');
        primaryNav.classList.remove('open');
      });
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('open')) {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('open');
        navToggle.focus();
      }
    });

    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!navToggle.contains(e.target) && !primaryNav.contains(e.target)) {
        navToggle.setAttribute('aria-expanded', 'false');
        primaryNav.classList.remove('open');
      }
    });
  }

  /* ─── 2. PROJECT FILTER ─────────────────────── */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.full-card[data-category]');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.dataset.filter;

        // Update aria-pressed on all buttons
        filterBtns.forEach(b => {
          b.setAttribute('aria-pressed', 'false');
          b.classList.remove('active');
        });
        btn.setAttribute('aria-pressed', 'true');
        btn.classList.add('active');

        // Show/hide cards
        let visibleCount = 0;
        projectCards.forEach(card => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.dataset.hidden = match ? 'false' : 'true';
          if (match) visibleCount++;
        });

        // Announce to screen readers
        const liveRegion = document.querySelector('[aria-live="polite"][aria-atomic="false"]');
        if (liveRegion) {
          const label = btn.textContent.trim();
          const heading = liveRegion.querySelector('h2');
          if (heading) {
            heading.textContent = filter === 'all'
              ? 'All projects'
              : `${label} projects (${visibleCount} result${visibleCount !== 1 ? 's' : ''})`;
          }
        }
      });
    });
  }

  /* ─── 3. CONTACT FORM VALIDATION ───────────── */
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

    const errorSummary  = document.getElementById('error-summary');
    const errorList     = document.getElementById('error-list');
    const formSuccess   = document.getElementById('form-success');
    const submitStatus  = document.getElementById('submit-status');
    const charCount     = document.getElementById('char-count');

    // ── Character counter ──
    if (fields.message && charCount) {
      fields.message.addEventListener('input', () => {
        const len = fields.message.value.length;
        const min = 20;
        charCount.textContent = `${len} / ${min}`;
        charCount.style.color = len >= min ? '#6ecb6e' : '#f87e7e';
      });
    }

    // ── Inline validation on blur ──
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
        if (!field.value.trim()) message = 'Full name is required.';
        else if (field.value.trim().length < 2) message = 'Name must be at least 2 characters.';
      }

      if (key === 'email') {
        if (!field.value.trim()) {
          message = 'Email address is required.';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) {
          message = 'Please enter a valid email address.';
        }
      }

      if (key === 'subject') {
        if (!field.value) message = 'Please select a subject.';
      }

      if (key === 'message') {
        if (!field.value.trim()) {
          message = 'Message is required.';
        } else if (field.value.trim().length < 20) {
          message = `Message must be at least 20 characters (currently ${field.value.trim().length}).`;
        }
      }

      if (message) {
        showFieldError(field, errEl, message);
        return false;
      } else {
        clearFieldError(field, errEl);
        return true;
      }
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

    // ── Submit ──
    form.addEventListener('submit', (e) => {
      e.preventDefault();

      // Validate all
      const results = Object.keys(fields).map(key => validateField(key));
      const allValid = results.every(Boolean);

      if (!allValid) {
        // Build error summary
        const errors = [];
        Object.keys(fields).forEach(key => {
          const errEl = errorEls[key];
          if (errEl && !errEl.hasAttribute('hidden') && errEl.textContent) {
            errors.push({ key, message: errEl.textContent });
          }
        });

        errorList.innerHTML = errors.map(err =>
          `<li><a href="#${err.key}">${err.message}</a></li>`
        ).join('');

        errorSummary.removeAttribute('hidden');
        errorSummary.focus();

        submitStatus.textContent = 'Form has errors. Please review and correct them.';
        return;
      }

      // Hide error summary
      errorSummary.setAttribute('hidden', '');
      errorList.innerHTML = '';

      // Simulate submission (replace with real fetch in production)
      const submitBtn = form.querySelector('[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';
      submitStatus.textContent = 'Sending your message…';

      setTimeout(() => {
        form.setAttribute('hidden', '');
        formSuccess.removeAttribute('hidden');
        formSuccess.focus();
        submitStatus.textContent = 'Message sent successfully.';
      }, 1200);
    });
  }

  /* ─── 4. SMOOTH ANCHOR SCROLL WITH FOCUS ─── */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const target = document.querySelector(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Move focus to target for screen reader users
      if (target.tabIndex < 0) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    });
  });

})();
