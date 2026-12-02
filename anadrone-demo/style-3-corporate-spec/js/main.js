/* Anadrone design concept, Style 3: Corporate spec-sheet.
   Small vanilla JS: header border, mobile nav, side navigation highlight, accordions,
   single-family print, datasheet topic preselect, image fallback, demo form. */
(function () {
  'use strict';

  /* 1. Sticky header: only a 1px bottom border changes on scroll */
  var header = document.querySelector('[data-header]');
  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 4);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* 2. Mobile navigation: simple disclosure panel */
  var toggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-nav]');
  if (toggle && nav) {
    var setNav = function (open, returnFocus) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open && returnFocus) toggle.focus();
    };
    toggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'), false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) setNav(false, true);
    });
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (a && a.getAttribute('href') !== '#') setNav(false, false);
    });
    var desktop = window.matchMedia('(min-width: 75em)');
    var onChange = function (e) { if (e.matches) setNav(false, false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* 3. In-page side navigation highlights the section currently in view */
  document.querySelectorAll('[data-sidenav]').forEach(function (side) {
    var links = Array.prototype.slice.call(side.querySelectorAll('a[href^="#"]'));
    var map = {};
    var targets = [];
    links.forEach(function (a) {
      var el = document.getElementById(a.getAttribute('href').slice(1));
      if (el) { map[el.id] = a; targets.push(el); }
    });
    if (!targets.length) return;

    function setCurrent(id) {
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      if (map[id]) map[id].setAttribute('aria-current', 'true');
    }
    setCurrent(targets[0].id);

    function pick() {
      var line = window.innerHeight * 0.3;
      var current = targets[0];
      targets.forEach(function (t) {
        if (t.getBoundingClientRect().top <= line) current = t;
      });
      setCurrent(current.id);
    }
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { pick(); ticking = false; });
    }, { passive: true });
    window.addEventListener('hashchange', pick);
    pick();
  });

  /* 4. Accordions (buttons are natively keyboard accessible: Enter and Space) */
  document.querySelectorAll('.acc__btn').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    if (!panel) return;
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.hidden = open;
    });
  });

  /* 5. Print one family as a one-page datasheet */
  document.querySelectorAll('[data-print]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var family = btn.closest('[data-family]');
      if (!family) return;
      family.classList.add('is-printing');
      document.body.classList.add('print-one');
      var done = function () {
        family.classList.remove('is-printing');
        document.body.classList.remove('print-one');
        window.removeEventListener('afterprint', done);
      };
      window.addEventListener('afterprint', done);
      window.print();
    });
  });

  /* 6. Datasheet requests arrive as contact.html?topic=...#enquiry: preselect the topic */
  var topic = document.getElementById('f-topic');
  if (topic && location.search) {
    var m = location.search.match(/[?&]topic=([^&]+)/);
    if (m) {
      var wanted = decodeURIComponent(m[1].replace(/\+/g, ' '));
      Array.prototype.forEach.call(topic.options, function (o) {
        if (o.value === wanted) topic.value = wanted;
      });
    }
  }

  /* 7. Hotlinked image fallback: if an image fails, show a labelled placeholder */
  function markFailed(img) {
    var box = img.closest('[data-label]');
    img.hidden = true;
    if (box && !box.querySelector('.ph__label')) {
      var label = document.createElement('span');
      label.className = 'ph__label';
      label.textContent = box.getAttribute('data-label');
      box.classList.add('ph');
      box.appendChild(label);
    }
  }
  document.querySelectorAll('[data-label] img').forEach(function (img) {
    img.addEventListener('error', function () { markFailed(img); });
    if (img.complete && img.naturalWidth === 0 && img.currentSrc) markFailed(img);
  });

  /* "Coming in full build" links point to # and should not jump to the top */
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* 8. Demo enquiry form: never sends anything */
  var form = document.querySelector('[data-demo-form]');
  if (form) {
    var status = form.querySelector('[data-form-status]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      status.textContent = 'Demo only, not connected. Your enquiry has not been sent anywhere.';
      form.reset();
      status.focus();
    });
  }
})();
