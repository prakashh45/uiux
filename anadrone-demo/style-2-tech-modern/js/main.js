/* Anadrone design concept, Style 2: Tech-modern.
   Small vanilla JS: header shadow, dropdowns, mobile sheet, stat counters, tabs, image fallback, demo form. */
(function () {
  'use strict';

  document.documentElement.classList.add('js');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Sticky header gains a shadow on scroll */
  var header = document.querySelector('[data-header]');
  function updateHeader() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* 2. Dropdowns: hover for mouse, click for touch and keyboard, Escape closes */
  var dds = Array.prototype.slice.call(document.querySelectorAll('[data-dd]'));
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)');

  function setOpen(item, open) {
    var btn = item.querySelector('[data-dd-trigger]');
    item.classList.toggle('is-open', open);
    if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  function closeAll(except) {
    dds.forEach(function (d) { if (d !== except) setOpen(d, false); });
  }

  dds.forEach(function (item) {
    var btn = item.querySelector('[data-dd-trigger]');
    var timer;
    btn.addEventListener('click', function () {
      setOpen(item, !item.classList.contains('is-open'));
      closeAll(item);
    });
    item.addEventListener('mouseenter', function () {
      if (!canHover.matches) return;
      clearTimeout(timer);
      closeAll(item);
      setOpen(item, true);
    });
    item.addEventListener('mouseleave', function () {
      if (!canHover.matches) return;
      timer = setTimeout(function () { setOpen(item, false); }, 160);
    });
    item.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !item.contains(e.relatedTarget)) setOpen(item, false);
    });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && item.classList.contains('is-open')) {
        setOpen(item, false);
        btn.focus();
      }
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-dd]')) closeAll(null);
  });

  /* 3. Full-screen mobile sheet with focus trap and Escape to close */
  var toggle = document.querySelector('[data-sheet-toggle]');
  var sheet = document.querySelector('[data-sheet]');
  if (toggle && sheet) {
    var closeBtn = sheet.querySelector('[data-sheet-close]');
    var main = document.getElementById('main');
    var siblings = [header, main, document.querySelector('.site-footer')];

    var focusables = function () {
      return Array.prototype.slice.call(sheet.querySelectorAll('a[href], button:not([disabled])'))
        .filter(function (el) { return el.offsetParent !== null; });
    };
    var onKey = function (e) {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(true); return; }
      if (e.key !== 'Tab') return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    var setInert = function (on) {
      siblings.forEach(function (el) {
        if (!el) return;
        if (on) el.setAttribute('inert', ''); else el.removeAttribute('inert');
      });
    };
    var openSheet = function () {
      sheet.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
      setInert(true);
      document.addEventListener('keydown', onKey);
      closeBtn.focus();
    };
    var closeSheet = function (returnFocus) {
      if (!sheet.classList.contains('is-open')) return;
      sheet.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
      setInert(false);
      document.removeEventListener('keydown', onKey);
      if (returnFocus) toggle.focus();
    };
    toggle.addEventListener('click', openSheet);
    closeBtn.addEventListener('click', function () { closeSheet(true); });
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('a[href]') && !e.target.closest('a[href="#"]')) closeSheet(false);
    });
    var desktop = window.matchMedia('(min-width: 72em)');
    var onChange = function (e) { if (e.matches) closeSheet(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* 4. Stat counters: count up once when scrolled into view. Static final value if reduced motion. */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1400;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased).toLocaleString('en-US') + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (counters.length && !reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { runCounter(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { io.observe(el); });
  }

  /* 5. Tabs with arrow-key support and hash deep links (Products page) */
  var tablist = document.querySelector('[role="tablist"]');
  if (tablist) {
    var tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });

    var select = function (tab, focus) {
      tabs.forEach(function (t, i) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
      if (focus) tab.focus();
    };
    var fromHash = function (scroll) {
      var id = location.hash.replace('#', '');
      var idx = panels.findIndex(function (p) { return p && p.id === id; });
      if (idx < 0) return false;
      select(tabs[idx], false);
      if (scroll) tablist.scrollIntoView({ block: 'start' });
      return true;
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        select(tab, false);
        if (history.replaceState) history.replaceState(null, '', '#' + panels[i].id);
      });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) {
          e.preventDefault();
          select(tabs[next], true);
          if (history.replaceState) history.replaceState(null, '', '#' + panels[next].id);
        }
      });
    });
    if (!fromHash(true)) select(tabs[0], false);
    window.addEventListener('hashchange', function () { fromHash(true); });
  }

  /* 6. Hotlinked image fallback: if an image fails, show a labelled placeholder */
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

  /* 7. Demo enquiry form: never sends anything */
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
