/* Anadrone design concept, Style 1: Cinematic.
   Small vanilla JS: header state, mega menu, mobile drawer, image fallback, demo form. */
(function () {
  'use strict';

  var header = document.querySelector('[data-header]');

  /* 1. Header turns solid after a short scroll */
  function updateHeader() {
    if (header) header.classList.toggle('is-solid', window.scrollY > 24);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* 2. Mega menu and dropdowns: open on hover and on keyboard focus, close on Escape */
  var panelItems = Array.prototype.slice.call(document.querySelectorAll('[data-panel]'));
  var suppressFocusOpen = false;

  function setOpen(item, open) {
    var trigger = item.querySelector('[data-panel-trigger]');
    item.classList.toggle('is-open', open);
    if (trigger) trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (header) {
      header.classList.toggle('has-open-panel', panelItems.some(function (i) {
        return i.classList.contains('is-open');
      }));
    }
  }

  function closeAll(except) {
    panelItems.forEach(function (i) { if (i !== except) setOpen(i, false); });
  }

  panelItems.forEach(function (item) {
    var trigger = item.querySelector('[data-panel-trigger]');
    var timer;

    function open() {
      clearTimeout(timer);
      closeAll(item);
      setOpen(item, true);
    }

    item.addEventListener('mouseenter', open);
    item.addEventListener('mouseleave', function () {
      timer = setTimeout(function () {
        if (!item.querySelector(':focus-visible')) setOpen(item, false);
      }, 150);
    });
    item.addEventListener('focusin', function () {
      if (!suppressFocusOpen) open();
    });
    item.addEventListener('focusout', function (e) {
      if (!item.contains(e.relatedTarget)) setOpen(item, false);
    });
    item.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && item.classList.contains('is-open')) {
        e.preventDefault();
        setOpen(item, false);
        suppressFocusOpen = true;
        trigger.focus();
        suppressFocusOpen = false;
      }
    });
  });

  /* 3. Mobile drawer with focus trap and Escape to close */
  var toggle = document.querySelector('[data-drawer-toggle]');
  var drawer = document.querySelector('[data-drawer]');
  var backdrop = document.querySelector('[data-drawer-backdrop]');

  if (toggle && drawer && backdrop) {
    var closeBtn = drawer.querySelector('[data-drawer-close]');

    var focusables = function () {
      return Array.prototype.slice.call(
        drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter(function (el) { return el.offsetParent !== null; });
    };

    var onKey = function (e) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
        return;
      }
      if (e.key !== 'Tab') return;
      var items = focusables();
      if (!items.length) return;
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    var openDrawer = function () {
      backdrop.hidden = false;
      drawer.classList.add('is-open');
      requestAnimationFrame(function () { backdrop.classList.add('is-open'); });
      toggle.setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
      document.addEventListener('keydown', onKey);
      closeBtn.focus();
    };

    var closeDrawer = function (returnFocus) {
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () { backdrop.hidden = true; }, 300);
      if (returnFocus) toggle.focus();
    };

    toggle.addEventListener('click', openDrawer);
    closeBtn.addEventListener('click', function () { closeDrawer(true); });
    backdrop.addEventListener('click', function () { closeDrawer(true); });

    var desktop = window.matchMedia('(min-width: 80em)');
    var onChange = function (e) { if (e.matches) closeDrawer(false); };
    if (desktop.addEventListener) desktop.addEventListener('change', onChange);
    else if (desktop.addListener) desktop.addListener(onChange);
  }

  /* Accordion groups inside the drawer */
  document.querySelectorAll('[data-acc]').forEach(function (btn) {
    var panel = document.getElementById(btn.getAttribute('aria-controls'));
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (panel) panel.hidden = open;
    });
  });

  /* 4. Hotlinked image fallback: if an image fails, show a labelled placeholder instead */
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
    if (img.loading !== 'lazy' && img.complete && img.naturalWidth === 0) markFailed(img);
  });

  /* "Coming in full build" links point to # and should not jump to the top */
  document.querySelectorAll('a[href="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });

  /* 5. Demo enquiry form: never sends anything */
  var form = document.querySelector('[data-demo-form]');
  if (form) {
    var status = form.querySelector('[data-form-status]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      status.textContent = 'Demo only, not connected. Your enquiry has not been sent anywhere.';
      form.reset();
      status.focus();
    });
  }
})();
