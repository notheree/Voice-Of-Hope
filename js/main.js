/* ============================================================
   VOICES OF HOPE OUTREACH FOUNDATION — main.js
   All interactive behaviour for the static site.
   ============================================================ */

'use strict';

/* ── 1. Header: Scroll shadow ────────────────────────────── */
(function initHeaderScroll() {
  var header = document.getElementById('site-header');
  if (!header) return;
  window.addEventListener('scroll', function () {
    header.classList.toggle('scrolled', window.scrollY > 48);
  }, { passive: true });
}());

/* ── 2. Mobile Navigation ────────────────────────────────── */
(function initMobileNav() {
  var hamburger  = document.querySelector('.hamburger');
  var mobileMenu = document.getElementById('mobile-menu');
  if (!hamburger || !mobileMenu) return;

  function close() {
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
  }

  function open() {
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
  }

  hamburger.addEventListener('click', function () {
    var isOpen = this.getAttribute('aria-expanded') === 'true';
    isOpen ? close() : open();
  });

  // Close when clicking outside
  document.addEventListener('click', function (e) {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) close();
  });

  // Close when a link is clicked
  mobileMenu.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', close);
  });

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
}());

/* ── 3. Active Nav Link ──────────────────────────────────── */
(function setActiveNavLink() {
  var page = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(function (link) {
    var href = link.getAttribute('href') || '';
    // Strip any hash/query
    var base = href.split('#')[0].split('?')[0];
    if (base === page || (page === '' && base === 'index.html')) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
}());

/* ── 4. Scroll-triggered Fade Animations ────────────────── */
(function initScrollAnimations() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // Make everything visible immediately
    document.querySelectorAll('.fade-up, .fade-left, .fade-right').forEach(function (el) {
      el.style.opacity = '1';
      el.style.transform = 'none';
    });
    return;
  }

  var els = document.querySelectorAll('.fade-up, .fade-left, .fade-right');
  if (!els.length) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  els.forEach(function (el) { observer.observe(el); });
}());

/* ── 5. Animated Stat Counters ───────────────────────────── */
(function initCounters() {
  var counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;

  // Show final values immediately if reduced-motion
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    counters.forEach(function (el) {
      el.textContent = Number(el.dataset.count).toLocaleString() + (el.dataset.suffix || '');
    });
    return;
  }

  function animateCounter(el) {
    var target   = parseInt(el.dataset.count, 10);
    var suffix   = el.dataset.suffix || '';
    var duration = 1800;
    var start    = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      // Ease-out cubic
      var eased   = 1 - Math.pow(1 - progress, 3);
      var current = Math.floor(eased * target);
      el.textContent = current.toLocaleString() + suffix;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString() + suffix;
      }
    }

    requestAnimationFrame(step);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach(function (el) { observer.observe(el); });
}());

/* ── 6. Testimonials Carousel ───────────────────────────── */
(function initCarousel() {
  var track  = document.querySelector('.testimonial-track');
  if (!track) return;

  var cards       = Array.from(track.children);
  var dotsWrap    = document.querySelector('.slider-dots');
  var prevBtn     = document.querySelector('.slider-btn--prev');
  var nextBtn     = document.querySelector('.slider-btn--next');
  var current     = 0;
  var spv         = getSPV();  // slides per view
  var total       = Math.ceil(cards.length / spv);
  var autoTimer   = null;

  function getSPV() {
    if (window.innerWidth < 640)  return 1;
    if (window.innerWidth < 1024) return 2;
    return 3;
  }

  function goTo(idx) {
    current = (idx + total) % total;
    var cardWidth = cards[0].offsetWidth + 24; // 24 = gap (--space-6)
    track.style.transform   = 'translateX(-' + (current * cardWidth * spv) + 'px)';
    track.style.transition  = 'transform 0.5s ease';
    updateDots();
    updateAriaLabels();
  }

  function next() { goTo(current + 1); }
  function prev() { goTo(current - 1); }

  function buildDots() {
    if (!dotsWrap) return;
    dotsWrap.innerHTML = '';
    for (var i = 0; i < total; i++) {
      var dot = document.createElement('button');
      dot.className = 'slider-dot' + (i === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Slide ' + (i + 1) + ' of ' + total);
      (function (idx) {
        dot.addEventListener('click', function () { goTo(idx); });
      }(i));
      dotsWrap.appendChild(dot);
    }
  }

  function updateDots() {
    if (!dotsWrap) return;
    dotsWrap.querySelectorAll('.slider-dot').forEach(function (d, i) {
      d.classList.toggle('active', i === current);
    });
  }

  function updateAriaLabels() {
    cards.forEach(function (card, i) {
      var visible = (i >= current * spv) && (i < (current + 1) * spv);
      card.setAttribute('aria-hidden', String(!visible));
    });
  }

  function startAuto() {
    stopAuto();
    autoTimer = setInterval(next, 5500);
  }

  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = null; }
  }

  if (prevBtn) prevBtn.addEventListener('click', function () { stopAuto(); prev(); startAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { stopAuto(); next(); startAuto(); });

  // Pause on hover/focus
  track.addEventListener('mouseenter', stopAuto);
  track.addEventListener('mouseleave', startAuto);
  track.addEventListener('focusin',    stopAuto);
  track.addEventListener('focusout',   startAuto);

  // Touch support
  var touchX = 0;
  track.addEventListener('touchstart', function (e) { touchX = e.changedTouches[0].clientX; }, { passive: true });
  track.addEventListener('touchend',   function (e) {
    var diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { stopAuto(); diff > 0 ? next() : prev(); startAuto(); }
  });

  // Keyboard
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft')  { stopAuto(); prev(); startAuto(); }
    if (e.key === 'ArrowRight') { stopAuto(); next(); startAuto(); }
  });

  // Resize
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var newSPV = getSPV();
      if (newSPV !== spv) {
        spv     = newSPV;
        total   = Math.ceil(cards.length / spv);
        current = 0;
        track.style.transform = 'translateX(0)';
        buildDots();
      }
    }, 200);
  });

  buildDots();
  updateAriaLabels();
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) startAuto();
}());

/* ── 7. Accordion ───────────────────────────────────────── */
(function initAccordion() {
  document.querySelectorAll('.accordion-trigger').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var expanded = this.getAttribute('aria-expanded') === 'true';
      var panelId  = this.getAttribute('aria-controls');
      var panel    = document.getElementById(panelId);

      // Close all in this accordion group
      var group = this.closest('.accordion');
      if (group) {
        group.querySelectorAll('.accordion-trigger').forEach(function (t) {
          t.setAttribute('aria-expanded', 'false');
        });
        group.querySelectorAll('.accordion-panel').forEach(function (p) {
          p.classList.remove('open');
        });
      }

      // Toggle this item
      if (!expanded && panel) {
        this.setAttribute('aria-expanded', 'true');
        panel.classList.add('open');
      }
    });
  });
}());

/* ── 8. Donation Tier Selector ───────────────────────────── */
(function initDonationTiers() {
  var tiers      = document.querySelectorAll('.donation-tier');
  var amountField = document.getElementById('donation-amount');
  var customInput = document.getElementById('donation-custom');
  if (!tiers.length) return;

  tiers.forEach(function (tier) {
    tier.addEventListener('click', function () {
      tiers.forEach(function (t) { t.classList.remove('selected'); });
      this.classList.add('selected');
      if (amountField) amountField.value = this.dataset.amount;
      if (customInput) customInput.value = '';
    });

    tier.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.click();
      }
    });
  });

  if (customInput) {
    customInput.addEventListener('input', function () {
      tiers.forEach(function (t) { t.classList.remove('selected'); });
      if (amountField) amountField.value = this.value;
    });
  }
}());

/* ── 9. Form Validation ──────────────────────────────────── */
(function initForms() {
  /**
   * Validates a single field. Returns true if valid.
   */
  function validateField(field) {
    var errEl   = document.getElementById(field.id + '-error');
    var val     = field.value.trim();
    var valid   = true;
    var message = '';

    if (field.required && !val) {
      valid   = false;
      message = 'This field is required.';
    } else if (val) {
      if (field.type === 'email') {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          valid   = false;
          message = 'Please enter a valid email address.';
        }
      } else if (field.type === 'tel') {
        if (!/^[\d\s\-\+\(\)]{7,20}$/.test(val)) {
          valid   = false;
          message = 'Please enter a valid phone number.';
        }
      }
    }

    field.classList.toggle('error', !valid);
    field.setAttribute('aria-invalid', String(!valid));

    if (errEl) {
      errEl.textContent = message;
      errEl.classList.toggle('visible', !valid);
    }

    return valid;
  }

  function validateForm(form) {
    var allValid = true;
    form.querySelectorAll('[required]').forEach(function (f) {
      if (!validateField(f)) allValid = false;
    });
    // Focus first invalid field
    if (!allValid) {
      var first = form.querySelector('.error');
      if (first) first.focus();
    }
    return allValid;
  }

  function handleSubmit(form) {
    var successMsg  = form.querySelector('.form-success-msg');
    var errorBanner = form.querySelector('.form-error-banner');
    var submitBtn   = form.querySelector('[type="submit"]');
    var origText    = submitBtn ? (submitBtn.dataset.origText || submitBtn.textContent) : '';

    if (submitBtn) {
      submitBtn.disabled    = true;
      submitBtn.textContent = 'Sending…';
      if (!submitBtn.dataset.origText) submitBtn.dataset.origText = origText;
    }

    /*
     * TODO: Replace this simulated submission with a real form service.
     * Suggested options:
     *   • Resend (resend.com) — serverless email via API route
     *   • Formspree (formspree.io) — just change `action` to your endpoint
     *   • Netlify Forms — add netlify attribute and data-netlify="true"
     *
     * Example Formspree:
     *   fetch('https://formspree.io/f/YOUR_ID', {
     *     method: 'POST',
     *     headers: { 'Content-Type': 'application/json' },
     *     body: JSON.stringify(Object.fromEntries(new FormData(form)))
     *   })
     */
    setTimeout(function () {
      if (successMsg) {
        successMsg.classList.add('visible');
        form.reset();
        // Remove error states
        form.querySelectorAll('.error').forEach(function (f) { f.classList.remove('error'); });
      }
      if (submitBtn) {
        submitBtn.disabled    = false;
        submitBtn.textContent = submitBtn.dataset.origText;
      }
    }, 1200);
  }

  document.querySelectorAll('form[data-validate]').forEach(function (form) {
    // Real-time field validation
    form.querySelectorAll('input, textarea, select').forEach(function (field) {
      field.addEventListener('blur', function () { validateField(this); });
      field.addEventListener('input', function () {
        if (this.classList.contains('error')) validateField(this);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Check honeypot
      var hp = form.querySelector('.hp-field');
      if (hp && hp.value) return; // bot detected — silently discard

      if (validateForm(this)) handleSubmit(this);
    });
  });
}());

/* ── 10. Smooth Anchor Scroll ───────────────────────────── */
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id     = this.getAttribute('href').slice(1);
      var target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      // Move focus for accessibility
      if (!target.getAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
        target.addEventListener('blur', function () {
          this.removeAttribute('tabindex');
        }, { once: true });
      }
      target.focus({ preventScroll: true });
    });
  });
}());

/* ── 11. Year in copyright ───────────────────────────────── */
(function updateYear() {
  document.querySelectorAll('.js-year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
}());
