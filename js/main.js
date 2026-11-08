/* ============================================================
   VOICES OF HOPE OUTREACH FOUNDATION — main.js
   All interactive behaviour for the static site.
   ============================================================ */

'use strict';

document.body.classList.add('is-ready');

/* ── 0. Back-to-top button ─────────────────────────────── */
(function initBackToTop() {
  var button = document.querySelector('.back-to-top');
  if (!button) return;

  function toggleVisibility() {
    button.classList.toggle('visible', window.scrollY > 360);
  }

  toggleVisibility();
  window.addEventListener('scroll', toggleVisibility, { passive: true });
  button.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
}());

/* ── 0a. Keep floating help clear of footer controls ───── */
(function initFloatingHelpVisibility() {
  var floatingHelp = document.querySelector('.floating-help');
  var footer = document.querySelector('.site-footer');
  if (!floatingHelp || !footer || !('IntersectionObserver' in window)) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var footerVisible = entry.isIntersecting;
      floatingHelp.classList.toggle('is-obscured', footerVisible);
      floatingHelp.setAttribute('aria-hidden', String(footerVisible));
      if (footerVisible) {
        floatingHelp.setAttribute('inert', '');
      } else {
        floatingHelp.removeAttribute('inert');
      }
    });
  });

  observer.observe(footer);
}());

/* ── 0b. Generic reveal animations ─────────────────────── */
(function initRevealObserver() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.visibilityState === 'hidden') {
    document.querySelectorAll('.reveal, .fade-up, .fade-left, .fade-right, .image-reveal').forEach(function (el) {
      el.classList.add('visible');
      el.style.opacity = '1';
      el.style.transform = 'none';
      el.style.transition = 'none';
    });
    return;
  }

  var revealItems = document.querySelectorAll('.reveal, .fade-up, .fade-left, .fade-right, .image-reveal');
  if (!revealItems.length) return;

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -20px 0px' });

  revealItems.forEach(function (item) {
    observer.observe(item);
  });

  window.setTimeout(function () {
    revealItems.forEach(function (item) {
      var bounds = item.getBoundingClientRect();
      if (bounds.top < window.innerHeight && bounds.bottom > 0) {
        item.classList.add('visible');
        observer.unobserve(item);
      }
    });
  }, 350);
}());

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
  var accordionButtons = document.querySelectorAll('.mobile-accordion-button');
  if (!hamburger || !mobileMenu) return;

  function closeAllAccordions() {
    accordionButtons.forEach(function (button) {
      button.setAttribute('aria-expanded', 'false');
      var panel = button.nextElementSibling;
      if (panel) {
        panel.hidden = true;
        panel.classList.remove('open');
        panel.setAttribute('aria-hidden', 'true');
      }
    });
  }

  accordionButtons.forEach(function (button) {
    var panel = button.nextElementSibling;
    if (!panel) return;

    button.addEventListener('click', function () {
      var isExpanded = button.getAttribute('aria-expanded') === 'true';

      accordionButtons.forEach(function (otherButton) {
        if (otherButton === button) return;
        var otherPanel = otherButton.nextElementSibling;
        if (!otherPanel) return;
        otherButton.setAttribute('aria-expanded', 'false');
        otherPanel.classList.remove('open');
        otherPanel.hidden = true;
        otherPanel.setAttribute('aria-hidden', 'true');
      });

      if (isExpanded) {
        button.setAttribute('aria-expanded', 'false');
        panel.classList.remove('open');
        panel.hidden = true;
        panel.setAttribute('aria-hidden', 'true');
      } else {
        button.setAttribute('aria-expanded', 'true');
        panel.hidden = false;
        panel.classList.add('open');
        panel.setAttribute('aria-hidden', 'false');
      }
    });
  });

  function close() {
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('mobile-menu-open');
    closeAllAccordions();
  }

  function open() {
    closeAllAccordions();
    hamburger.setAttribute('aria-expanded', 'true');
    mobileMenu.classList.add('open');
    mobileMenu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('mobile-menu-open');
  }

  closeAllAccordions();

  hamburger.addEventListener('click', function () {
    var isOpen = this.getAttribute('aria-expanded') === 'true';
    isOpen ? close() : open();
  });

  document.addEventListener('click', function (e) {
    if (!hamburger.contains(e.target) && !mobileMenu.contains(e.target)) close();
  });

  mobileMenu.querySelectorAll('a, button').forEach(function (el) {
    el.addEventListener('click', function () {
      if (el.classList.contains('mobile-accordion-button')) return;
      close();
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
}());

/* ── 3. Dropdown Navigation (desktop + keyboard) ───────── */
(function initDropdownNav() {
  var items = document.querySelectorAll('.nav-item.has-dropdown');
  if (!items.length) return;

  function closeDropdown(item) {
    item.classList.remove('open');
    var toggle = item.querySelector('.nav-dropdown-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
  }

  function openDropdown(item) {
    items.forEach(function (other) {
      if (other !== item) closeDropdown(other);
    });
    item.classList.add('open');
    var toggle = item.querySelector('.nav-dropdown-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
  }

  items.forEach(function (item) {
    var toggle = item.querySelector('.nav-dropdown-toggle');
    if (!toggle) return;

    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      var isOpen = item.classList.contains('open');
      if (isOpen) {
        closeDropdown(item);
      } else {
        openDropdown(item);
      }
    });

    toggle.addEventListener('keydown', function (e) {
      var links = item.querySelectorAll('.dropdown-link');
      if (e.key === 'ArrowDown' && links.length) {
        e.preventDefault();
        openDropdown(item);
        links[0].focus();
      }
      if (e.key === 'Escape') {
        closeDropdown(item);
        toggle.focus();
      }
    });

    item.querySelectorAll('.dropdown-link').forEach(function (link, index, links) {
      link.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          var next = links[index + 1] || links[0];
          next.focus();
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          var prev = links[index - 1] || links[links.length - 1];
          prev.focus();
        }
        if (e.key === 'Escape') {
          closeDropdown(item);
          toggle.focus();
        }
      });
    });
  });

  document.addEventListener('click', function (event) {
    items.forEach(function (item) {
      if (!item.contains(event.target)) closeDropdown(item);
    });
  });
}());

/* ── 5. Active Nav Link ──────────────────────────────────── */
(function setActiveNavLink() {
  var page = window.location.pathname.split('/').pop() || 'index.html';
  if (page && !/\.[a-z0-9]+$/i.test(page)) page += '.html';

  document.querySelectorAll('.nav-link[href], .mobile-nav-link, .dropdown-link, .mobile-subnav-link').forEach(function (link) {
    var href = link.getAttribute('href') || '';
    // Strip any hash/query
    var base = href.split('#')[0].split('?')[0];
    var samePage = base === page || (page === 'index.html' && !base);
    if (!samePage) return;

    var hashIndex = href.indexOf('#');
    var parentItem = link.closest('.nav-item.has-dropdown');
    var parentToggle = parentItem && parentItem.querySelector('.nav-dropdown-toggle');
    if (parentToggle) parentToggle.classList.add('active');

    if (hashIndex >= 0) {
      var linkHash = href.slice(hashIndex);
      if (window.location.hash === linkHash) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'location');
      }
    } else {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    }
  });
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

      if (!validateForm(this)) return;

      // Never simulate a successful submission. A real, approved server endpoint
      // and its security/privacy controls must be configured before enabling intake.
      var status = form.querySelector('[role="status"]');
      if (status) {
        status.textContent = 'This form is not connected to a submission service. Your information has not been sent.';
      }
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

/* ── 12. HOPE chatbot ───────────────────────────────────── */
(function initHopeChat() {
  var widget = document.getElementById('chat-widget');
  if (!widget) return;

  var chatPanel = document.getElementById('chat-panel');
  var launcher = widget.querySelector('.chat-launcher');
  var closeButton = widget.querySelector('.chat-close');
  var thread = document.getElementById('chat-thread');
  var form = document.getElementById('chat-form');
  var input = document.getElementById('chat-input');
  var suggestions = widget.querySelectorAll('.chat-suggestion');
  if (!chatPanel || !launcher || !thread || !input) return;

  function addMessage(role, message) {
    if (!thread) return;
    var bubble = document.createElement('div');
    bubble.className = 'chat-message ' + role;
    bubble.textContent = message;
    thread.appendChild(bubble);
    thread.scrollTop = thread.scrollHeight;
  }

  function getReply(query) {
    var text = (query || '').toLowerCase();

    if (!text.trim()) {
      return 'I can help with our programmes, support services, community resources and contact details. What would you like to know?';
    }

    if (/(hello|hi|hey|good morning|good afternoon)/.test(text)) {
      return 'Hello, welcome to Voices of Hope. I can help with our programmes, community support, ways to volunteer and how to get in touch.';
    }

    if (/(what is voices of hope|who are you|about voices of hope|what do you do)/.test(text)) {
      return 'Voices of Hope Outreach Foundation is a community-led organisation supporting people and families through recovery, mental health education, youth empowerment, HIV awareness and outreach. We focus on practical support, hope and long-term connection.';
    }

    if (/(program|programme|service|what programmes|what programs|offer)/.test(text)) {
      return 'We offer Youth Empowerment, Substance Abuse Prevention and Recovery, HIV Awareness and Community Health, Mental Health and Wellness, and Community Outreach. You can explore them on our website or ask me for more detail about any one of them.';
    }

    if (/(youth|empowerment)/.test(text)) {
      return 'Our Youth Empowerment work helps young people build confidence, leadership skills and healthy decision-making through mentoring, education and supportive community engagement.';
    }

    if (/(substance|recovery|addiction|abuse)/.test(text)) {
      return 'Our prevention and recovery support focuses on education, community care, practical resources and compassionate referral pathways for individuals and families affected by substance use.';
    }

    if (/(hiv|health|awareness)/.test(text)) {
      return 'We provide HIV awareness, education, stigma reduction and connection to health resources within the community, with a focus on dignity and informed support.';
    }

    if (/(mental health|wellness|support)/.test(text)) {
      return 'Our mental health and wellness work includes education, coping strategies, resource connection and whole-person support designed to reduce stigma and encourage healthier communities.';
    }

    if (/(volunteer|partner|donate|get involved|support our mission)/.test(text)) {
      return 'You can get involved by volunteering, becoming a partner, or supporting our mission through outreach and community initiatives. We also welcome conversations about donations and collaboration.';
    }

    if (/(support|where can i find support|crisis|hotline|help now|need help)/.test(text)) {
      return 'If you need support right now, please contact local crisis or health services immediately. The site includes crisis resources and hotlines, and we can help point you to the right place for immediate support.';
    }

    if (/(contact|email|phone|team|reach out)/.test(text)) {
      return 'You can reach the Voices of Hope team through the contact page on this site or by email at info@voicesofhopeoutreach.org. For urgent support, please use the crisis resource links provided on the Resources page.';
    }

    if (/(medical|diagnose|medication|treatment)/.test(text)) {
      return 'I can share general information and point you toward appropriate community resources, but I am not a clinician and I cannot diagnose conditions or recommend medication. For medical or mental health concerns, please contact a qualified professional or emergency service.';
    }

    if (/(danger|emergency|suicide|self-harm|violence)/.test(text)) {
      return 'If someone is in immediate danger or you are in crisis, contact emergency services or a local crisis line now. In the U.S., call or text 988 for the Suicide & Crisis Lifeline, or call 911 for emergency help.';
    }

    return 'I can help with our mission, programmes, support resources and how to get involved. If you want a specific answer, try asking about Youth Empowerment, recovery support, volunteering, crisis help or contact information.';
  }

  function setChatOpen(isOpen, restoreFocus) {
    chatPanel.classList.toggle('open', isOpen);
    chatPanel.setAttribute('aria-hidden', String(!isOpen));
    chatPanel.inert = !isOpen;
    launcher.setAttribute('aria-expanded', String(isOpen));
    launcher.setAttribute('aria-label', isOpen ? 'Close HOPE chat assistant' : 'Open HOPE chat assistant');

    if (isOpen) {
      window.setTimeout(function () {
        if (chatPanel.classList.contains('open')) input.focus();
      }, 120);
    } else if (restoreFocus) {
      launcher.focus();
    }
  }

  function toggleChat() {
    setChatOpen(!chatPanel.classList.contains('open'), false);
  }

  function submitPrompt(userQuestion) {
    if (!userQuestion || !userQuestion.trim()) return;

    addMessage('user', userQuestion.trim());
    input.value = '';

    var response = getReply(userQuestion);
    window.setTimeout(function () {
      addMessage('bot', response);
    }, 350);
  }

  if (launcher) {
    launcher.addEventListener('click', toggleChat);
  }

  if (closeButton) {
    closeButton.addEventListener('click', function () {
      setChatOpen(false, true);
    });
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      submitPrompt(input.value);
    });
  }

  suggestions.forEach(function (suggestion) {
    suggestion.addEventListener('click', function () {
      submitPrompt(this.dataset.question || suggestion.textContent.trim());
      if (!chatPanel.classList.contains('open')) {
        setChatOpen(true, false);
      }
      input.focus();
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && chatPanel.classList.contains('open')) {
      setChatOpen(false, true);
    }
  });

  document.addEventListener('click', function (event) {
    if (chatPanel.classList.contains('open') && !widget.contains(event.target)) {
      setChatOpen(false, false);
    }
  });
}());

/* ── 13. Cookie consent management ───────────────────────── */
(function initCookieConsent() {
  var STORAGE_KEY = 'voices_of_hope_cookie_consent';
  var consent = {
    necessary: true,
    analytics: false,
    functionality: false,
    marketing: false,
    timestamp: null
  };

  function safeLocalStorageGet() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch (e) {
      return null;
    }
  }

  function safeLocalStorageSet(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getConsent() {
    var saved = safeLocalStorageGet();
    if (!saved) return null;
    return Object.assign({}, consent, saved);
  }

  function setConsent(nextConsent) {
    var payload = Object.assign({}, consent, nextConsent, {
      necessary: true,
      timestamp: new Date().toISOString()
    });
    return safeLocalStorageSet(payload);
  }

  function showBanner() {
    var banner = document.getElementById('cookie-banner');
    if (banner) {
      banner.hidden = false;
      banner.classList.remove('hidden');
      banner.setAttribute('aria-live', 'polite');
    }
  }

  function hideBanner() {
    var banner = document.getElementById('cookie-banner');
    if (banner) {
      banner.hidden = true;
      banner.classList.add('hidden');
    }
  }

  function ensureFooterSettingsLink() {
    var footerLegal = document.querySelector('.footer-legal');
    if (!footerLegal) return;

    if (footerLegal.querySelector('[data-cookie-settings]')) return;

    var settingsLink = document.createElement('a');
    settingsLink.href = 'cookie-policy.html';
    settingsLink.className = 'footer-legal-link';
    settingsLink.textContent = 'Cookie Settings';
    settingsLink.setAttribute('data-cookie-settings', 'true');
    settingsLink.setAttribute('role', 'button');
    settingsLink.addEventListener('click', function (event) {
      event.preventDefault();
      openPreferencesPanel();
    });
    footerLegal.appendChild(settingsLink);
  }

  function ensureCookiePolicyLink() {
    var legal = document.querySelector('.footer-legal');
    if (!legal) return;

    var policyLink = legal.querySelector('a[href="cookie-policy.html"]');
    if (policyLink) return;

    var link = document.createElement('a');
    link.href = 'cookie-policy.html';
    link.className = 'footer-legal-link';
    link.textContent = 'Cookie Policy';
    legal.insertBefore(link, legal.firstChild);
  }

  function openPreferencesPanel() {
    var panel = document.getElementById('cookie-panel');
    if (!panel) return;
    panel.hidden = false;
    panel.classList.add('open');
    document.body.classList.add('cookie-modal-open');
  }

  function closePreferencesPanel() {
    var panel = document.getElementById('cookie-panel');
    if (!panel) return;
    panel.hidden = true;
    panel.classList.remove('open');
    document.body.classList.remove('cookie-modal-open');
  }

  function applyToggleState() {
    var analytics = document.getElementById('cookie-analytics');
    var functionality = document.getElementById('cookie-functionality');
    var marketing = document.getElementById('cookie-marketing');

    if (!analytics || !functionality || !marketing) return;

    analytics.checked = Boolean(getConsent() && getConsent().analytics);
    functionality.checked = Boolean(getConsent() && getConsent().functionality);
    marketing.checked = Boolean(getConsent() && getConsent().marketing);
  }

  function renderBannerIfNeeded() {
    var saved = getConsent();
    if (!saved) {
      showBanner();
      return;
    }
    hideBanner();
  }

  function bindBannerActions() {
    var banner = document.getElementById('cookie-banner');
    if (!banner) return;

    var rejectButton = banner.querySelector('[data-cookie-action="reject-all"]');
    var customizeButton = banner.querySelector('[data-cookie-action="customize"]');

    if (rejectButton) {
      rejectButton.addEventListener('click', function () {
        setConsent({ analytics: false, functionality: false, marketing: false });
        hideBanner();
        closePreferencesPanel();
      });
    }

    if (customizeButton) {
      customizeButton.addEventListener('click', function () {
        openPreferencesPanel();
      });
    }
  }

  function bindPanelActions() {
    var panel = document.getElementById('cookie-panel');
    if (!panel) return;

    var closeButton = panel.querySelector('[data-cookie-close]');
    var saveButton = panel.querySelector('[data-cookie-action="save"]');
    var resetButton = panel.querySelector('[data-cookie-action="reset"]');

    if (closeButton) {
      closeButton.addEventListener('click', function () {
        closePreferencesPanel();
      });
    }

    if (saveButton) {
      saveButton.addEventListener('click', function () {
        var current = getConsent() || consent;
        var next = {
          necessary: true,
          analytics: document.getElementById('cookie-analytics').checked,
          functionality: document.getElementById('cookie-functionality').checked,
          marketing: document.getElementById('cookie-marketing').checked
        };

        setConsent(next);
        hideBanner();
        closePreferencesPanel();
      });
    }

    if (resetButton) {
      resetButton.addEventListener('click', function () {
        document.getElementById('cookie-analytics').checked = false;
        document.getElementById('cookie-functionality').checked = false;
        document.getElementById('cookie-marketing').checked = false;
      });
    }

    panel.addEventListener('click', function (event) {
      if (event.target === panel) {
        closePreferencesPanel();
      }
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && panel && !panel.hidden) {
        closePreferencesPanel();
      }
    });
  }

  function injectCookieBanner() {
    if (document.getElementById('cookie-banner') || document.getElementById('cookie-panel')) return;

    var banner = document.createElement('div');
    banner.id = 'cookie-banner';
    banner.className = 'cookie-banner';
    banner.hidden = true;
    banner.innerHTML = [
      '<div class="cookie-banner-inner">',
      '  <div class="cookie-banner-copy">',
      '    <h2>Cookie preferences</h2>',
      '    <p>This site does not currently run analytics or marketing trackers. Your preference choice is stored in this browser\'s local storage; see the Cookie Policy for details.</p>',
      '  </div>',
      '  <div class="cookie-banner-actions">',
      '    <button class="btn btn-outline-white btn-sm" type="button" data-cookie-action="customize">Customise</button>',
      '    <button class="btn btn-gold btn-sm" type="button" data-cookie-action="reject-all">Continue with optional services off</button>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(banner);

    var panel = document.createElement('div');
    panel.id = 'cookie-panel';
    panel.className = 'cookie-panel';
    panel.hidden = true;
    panel.innerHTML = [
      '<div class="cookie-panel-backdrop" aria-hidden="true"></div>',
      '<div class="cookie-panel-card" role="dialog" aria-modal="true" aria-labelledby="cookie-settings-title">',
      '  <div class="cookie-panel-header">',
      '    <div>',
      '      <p class="eyebrow">Privacy settings</p>',
      '      <h2 id="cookie-settings-title">Cookie preferences</h2>',
      '    </div>',
      '    <button class="cookie-close" type="button" data-cookie-close aria-label="Close cookie settings"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button>',
      '  </div>',
      '  <div class="cookie-panel-body">',
      '    <div class="cookie-setting">',
      '      <div>',
      '        <strong>Preference record</strong>',
      '        <p>The site stores your consent choices and timestamp in browser local storage. This is not a cookie and can be cleared in your browser settings.</p>',
      '      </div>',
      '      <label class="cookie-toggle">',
      '        <input type="checkbox" id="cookie-necessary" checked disabled>',
      '        <span class="toggle-slider" aria-hidden="true"></span>',
      '      </label>',
      '    </div>',
      '    <div class="cookie-setting">',
      '      <div>',
      '        <strong>Analytics services (not active)</strong>',
      '        <p>No analytics service is currently connected. This choice only records your preference; it does not activate a service.</p>',
      '      </div>',
      '      <label class="cookie-toggle">',
      '        <input type="checkbox" id="cookie-analytics">',
      '        <span class="toggle-slider" aria-hidden="true"></span>',
      '      </label>',
      '    </div>',
      '    <div class="cookie-setting">',
      '      <div>',
      '        <strong>Optional functionality services (not active)</strong>',
      '        <p>No optional functionality service is currently connected. This choice only records your preference; it does not activate a service.</p>',
      '      </div>',
      '      <label class="cookie-toggle">',
      '        <input type="checkbox" id="cookie-functionality">',
      '        <span class="toggle-slider" aria-hidden="true"></span>',
      '      </label>',
      '    </div>',
      '    <div class="cookie-setting">',
      '      <div>',
      '        <strong>Marketing services (not active)</strong>',
      '        <p>No marketing or campaign-tracking service is currently connected. This choice only records your preference; it does not activate a service.</p>',
      '      </div>',
      '      <label class="cookie-toggle">',
      '        <input type="checkbox" id="cookie-marketing">',
      '        <span class="toggle-slider" aria-hidden="true"></span>',
      '      </label>',
      '    </div>',
      '  </div>',
      '  <div class="cookie-panel-footer">',
      '    <button class="btn btn-outline btn-sm" type="button" data-cookie-action="reset">Reset</button>',
      '    <button class="btn btn-gold btn-sm" type="button" data-cookie-action="save">Save preferences</button>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(panel);
  }

  injectCookieBanner();
  bindBannerActions();
  bindPanelActions();
  ensureFooterSettingsLink();
  ensureCookiePolicyLink();
  applyToggleState();
  renderBannerIfNeeded();
}());
