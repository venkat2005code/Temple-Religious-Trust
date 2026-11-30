/* Sri Thiruvarul Murugan Devasthanam: theme, direction, menu, darshan status, festival dates, tabs, filters, forms */
(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var NAV_BREAK = 1280;

  /* Theme and direction */
  var themeBtn = $('[data-theme-toggle]');
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next); store.set('theme', next);
  });
  var dirBtn = $('[data-dir-toggle]');
  if (dirBtn) dirBtn.addEventListener('click', function () {
    var next = root.getAttribute('dir') === 'rtl' ? 'ltr' : 'rtl';
    root.setAttribute('dir', next); store.set('dir', next);
  });

  /* Back to top */
  var toTop = $('[data-to-top]');
  var onScroll = function () { if (toTop) toTop.classList.toggle('is-visible', (window.scrollY || 0) > 700); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });

  /* Mobile menu */
  var menuBtn = $('[data-menu-toggle]'), nav = $('[data-nav-list]');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if (menuBtn) menuBtn.addEventListener('click', function () { setMenu(!root.classList.contains('menu-open')); });
  $$('a', nav || document.createElement('div')).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  window.addEventListener('resize', function () { if (window.innerWidth >= NAV_BREAK) setMenu(false); });

  /* Home dropdown: click to open, closes on outside click or Escape */
  $$('[data-dropdown]').forEach(function (dd) {
    var btn = $('[data-dropdown-toggle]', dd);
    function set(open) { dd.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); }
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!dd.classList.contains('is-open')); });
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) set(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { set(false); setMenu(false); } });
  });

  /* ---------- Darshan status: open/closed, current and next pooja ---------- */
  var POOJAS = [
    { at: '05:45', name: 'Suprabhatam' }, { at: '08:00', name: 'Kala Santhi' }, { at: '12:00', name: 'Uchikala' },
    { at: '17:30', name: 'Sayaraksha' }, { at: '19:00', name: 'Irandam kalam' }, { at: '20:30', name: 'Ardhajama' }
  ];
  var OPEN = [['05:30', '12:30'], ['16:00', '21:00']];
  var mins = function (hhmm) { var p = hhmm.split(':'); return +p[0] * 60 + +p[1]; };
  var fmt = function (hhmm) {
    var m = mins(hhmm), h = Math.floor(m / 60), mm = m % 60;
    if (h === 12 && mm === 0) return '12:00 noon';
    return ((h + 11) % 12 + 1) + ':' + (mm < 10 ? '0' : '') + mm + (h < 12 ? ' am' : ' pm');
  };
  var now = new Date(), nowM = now.getHours() * 60 + now.getMinutes();
  var openWin = null, nextOpen = null;
  OPEN.forEach(function (w) {
    if (nowM >= mins(w[0]) && nowM < mins(w[1])) openWin = w;
    if (!nextOpen && nowM < mins(w[0])) nextOpen = w;
  });
  var nextPooja = null, currentPooja = null;
  POOJAS.forEach(function (p) {
    var m = mins(p.at);
    if (nowM >= m && nowM < m + 30) currentPooja = p;
    if (!nextPooja && m > nowM) nextPooja = p;
  });
  var statusText = openWin ? 'Open now, until ' + fmt(openWin[1]) : 'Closed, opens ' + (nextOpen ? fmt(nextOpen[0]) : '5:30 am');
  var nextText = nextPooja ? nextPooja.name + ' pooja at ' + fmt(nextPooja.at) : 'Suprabhatam tomorrow at 5:45 am';

  var dot = $('[data-open-dot]'), st = $('[data-darshan-status]');
  if (dot) dot.classList.toggle('is-open', !!openWin);
  if (st) st.textContent = statusText;
  var nowEl = $('[data-now-pooja]');
  if (nowEl) nowEl.textContent = currentPooja ? 'Now: ' + currentPooja.name + ' pooja' : 'Next: ' + nextText;
  var sText = $('[data-status-text]'), sNext = $('[data-status-next]');
  if (sText) sText.textContent = openWin ? 'Open for darshan until ' + fmt(openWin[1]) : 'Sanctum closed, opens ' + (nextOpen ? fmt(nextOpen[0]) : '5:30 am tomorrow');
  if (sNext) sNext.textContent = currentPooja ? 'In progress: ' + currentPooja.name + ' pooja' : 'Next: ' + nextText;

  $$('[data-dayline] li').forEach(function (li) {
    var m = mins(li.getAttribute('data-at'));
    li.classList.toggle('is-done', m + 30 <= nowM);
    li.classList.toggle('is-next', !!nextPooja && li.getAttribute('data-at') === nextPooja.at);
  });
  var rows = $$('[data-timetable] tr[data-from]'), marked = false;
  rows.forEach(function (tr) {
    if (nowM >= mins(tr.dataset.from) && nowM < mins(tr.dataset.to)) {
      tr.classList.add('is-now'); marked = true;
      $('td:nth-child(2) strong', tr).insertAdjacentHTML('beforeend', '<span class="now-badge">Now</span>');
    }
  });
  if (!marked) rows.some(function (tr) {
    if (mins(tr.dataset.from) > nowM) {
      tr.classList.add('is-now');
      $('td:nth-child(2) strong', tr).insertAdjacentHTML('beforeend', '<span class="now-badge">Next</span>');
      return true;
    }
    return false;
  }) || (rows[1] && (rows[1].classList.add('is-now'), $('td:nth-child(2) strong', rows[1]).insertAdjacentHTML('beforeend', '<span class="now-badge">Tomorrow</span>')));
  var week = $$('.week li');
  if (week.length === 7) week[(now.getDay() + 6) % 7].classList.add('is-today');

  /* ---------- Festival dates ---------- */
  var today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var parse = function (s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var dayDiff = function (a, b) { return Math.round((b - a) / 864e5); };
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var GREAT = [
    { id: 'thaipusam', name: 'Thaipusam', date: '2027-01-22', note: 'Flag hoisting on 13 January.' },
    { id: 'panguni-uttiram', name: 'Panguni Uttiram', date: '2027-03-22', note: 'Thirukalyanam at 10:30 am.' },
    { id: 'vaikasi-visakam', name: 'Vaikasi Visakam', date: '2027-05-20', note: '1,008 paal kudams in the morning.' },
    { id: 'skanda-sashti', name: 'Skanda Sashti', date: '2027-10-30', note: 'Soorasamharam on 4 November.' }
  ];
  var next = null;
  GREAT.forEach(function (f) { if (!next && dayDiff(today, parse(f.date)) >= 0) next = f; });
  if (next) {
    var d = parse(next.date), left = dayDiff(today, d);
    var fl = $('[data-next-fest]');
    if (fl) {
      fl.setAttribute('href', 'festivals.html#' + next.id);
      $('[data-next-fest-name]', fl).textContent = next.name;
      $('[data-next-fest-date]', fl).innerHTML = '<span class="strip__wd">' + DAYS[d.getDay()] + ', </span>' + d.getDate() + ' ' + MONTHS[d.getMonth()] + '<span class="strip__yr"> ' + d.getFullYear() + '</span>';
    }
    var cdName = $('[data-cd-name]'), cdDate = $('[data-cd-date]'), cdDays = $('[data-cd-days]');
    if (cdName) cdName.textContent = next.name;
    if (cdDate) cdDate.textContent = LONG_DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + LONG_MONTHS[d.getMonth()] + ' ' + d.getFullYear() + '. ' + next.note;
    if (cdDays) {
      cdDays.textContent = left;
      cdDays.nextElementSibling.textContent = left === 0 ? 'today' : left === 1 ? 'day to go' : 'days to go';
    }
    var steps = $('.countdown__steps');
    if (steps && next.id !== 'thaipusam') steps.hidden = true;
  }
  $$('[data-countdown]').forEach(function (el) {
    var left = dayDiff(today, parse(el.getAttribute('data-countdown')));
    el.textContent = left > 1 ? left + ' days left to register' : left === 1 ? 'Last day tomorrow' : left === 0 ? 'Last day to register' : 'Registration closed';
  });
  $$('[data-calendar] li').forEach(function (li) {
    var end = parse(li.dataset.end), start = li.dataset.start ? parse(li.dataset.start) : end;
    var status = $('[data-status]', li), dStart = dayDiff(today, start), dEnd = dayDiff(today, end);
    li.classList.toggle('is-done', dEnd < 0);
    if (!status) return;
    if (dEnd < 0) status.textContent = 'Completed';
    else if (dStart <= 0) status.textContent = dStart === 0 && dEnd === 0 ? 'Today' : 'On now';
    else status.textContent = dStart === 1 ? 'Tomorrow' : 'In ' + dStart + ' days';
  });

  /* ---------- Calendar filters, driven by the URL hash ---------- */
  var filters = $('[data-filters]');
  if (filters) {
    var items = $$('[data-calendar] li'), count = $('[data-filter-count]'), empty = $('[data-filter-empty]');
    var apply = function (kind) {
      var shown = 0;
      $$('[data-filter]', filters).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.filter === kind)); });
      items.forEach(function (li) { var ok = kind === 'all' || li.dataset.kind === kind; li.hidden = !ok; if (ok) shown++; });
      if (count) count.textContent = shown + (shown === 1 ? ' date shown' : ' dates shown');
      if (empty) empty.hidden = shown > 0;
    };
    $$('[data-filter]', filters).forEach(function (b) {
      b.addEventListener('click', function () {
        apply(b.dataset.filter);
        if (history.replaceState) history.replaceState(null, '', b.dataset.filter === 'all' ? location.pathname : '#' + b.dataset.filter);
      });
    });
    $$('[data-filter-reset]').forEach(function (b) { b.addEventListener('click', function () { apply('all'); }); });
    var fromHash = function (ev) {
      var h = (location.hash || '').slice(1);
      var hit = h && $('[data-filter="' + h + '"]', filters);
      apply(hit ? h : 'all');
      if (hit) { var target = $('#calendar'); if (target) target.scrollIntoView({ behavior: ev ? 'smooth' : 'auto' }); }
    };
    window.addEventListener('hashchange', fromHash); fromHash();
  }

  /* ---------- Tabs (with optional hash support) ---------- */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    var select = function (tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var rtl = root.getAttribute('dir') === 'rtl';
        var step = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
        if (step) { e.preventDefault(); select(tabs[(i + step + tabs.length) % tabs.length], true); }
      });
    });
    select(tabs[0]);
    if (box.hasAttribute('data-tabs-hash')) {
      var section = box.closest('section');
      var fromHash = function (ev) {
        var h = (location.hash || '').slice(1);
        var hit = h && tabs.filter(function (t) { return t.dataset.tab === h; })[0];
        if (hit) { select(hit); if (section) section.scrollIntoView({ behavior: ev ? 'smooth' : 'auto' }); }
        else if (section && h === section.id) select(tabs[0]);
      };
      window.addEventListener('hashchange', fromHash); fromHash();
    }
  });

  /* ---------- Shared field validation ---------- */
  var setErr = function (field, bad) {
    var wrap = field.closest('.field');
    if (wrap) wrap.classList.toggle('has-error', bad);
    if (field.setAttribute) field.setAttribute('aria-invalid', String(bad));
    return !bad;
  };
  var tomorrow = (function () { var d = new Date(today); d.setDate(d.getDate() + 1); return d; })();
  var iso = function (d) { var m = d.getMonth() + 1, dd = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd; };
  var checkField = function (f) {
    var v = (f.value || '').trim();
    if (!v) return setErr(f, f.required);
    var bad = (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) ||
      (f.type === 'tel' && v.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '').length !== 10) ||
      (f.type === 'date' && v < iso(tomorrow)) ||
      (f.hasAttribute('data-pan') && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(v.toUpperCase()));
    return setErr(f, bad);
  };
  var watch = function (f) {
    f.addEventListener('blur', function () { if (f.value.trim() || f.closest('.has-error')) checkField(f); });
    var live = function () { if (f.closest('.has-error')) checkField(f); };
    f.addEventListener('input', live); f.addEventListener('change', live);
  };

  /* Enquiry form (contact page) */
  $$('form[data-form]').forEach(function (form) {
    var fields = $$('input:not([type="radio"]), select, textarea', form).filter(function (f) { return f.closest('.field'); });
    var date = $('input[type="date"]', form);
    if (date) date.min = iso(tomorrow);
    var params = new URLSearchParams(location.search);
    var type = $('[data-enquiry-type]', form), seva = $('[name="seva"]', form);
    if (type && params.get('type') && $('option[value="' + params.get('type') + '"]', type)) type.value = params.get('type');
    if (seva && params.get('seva')) seva.value = params.get('seva');
    fields.forEach(watch);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      fields.forEach(function (f) { if (!checkField(f) && !first) first = f; });
      if (first) { first.focus(); return; }
      var done = $('[data-form-done]', form);
      if (done) { done.hidden = false; done.focus(); }
      form.reset();
      fields.forEach(function (f) { setErr(f, false); });
    });
  });

  /* ---------- Donation pledge form ---------- */
  var dform = $('[data-donate-form]');
  if (dform) {
    var NAMES = { annadanam: 'Annadanam', renovation: 'Temple renovation', 'gau-seva': 'Gau seva', education: 'Education fund' };
    var customBox = $('[data-custom-amount]', dform), custom = $('#d-custom'), amountField = $('[data-amount-field]', dform);
    var purposeField = $('[data-group-field]', dform);
    var sumAmount = $('[data-sum-amount]'), sumPurpose = $('[data-sum-purpose]'), sumImpact = $('[data-sum-impact]');
    var rupees = function (n) { return '₹' + Number(n).toLocaleString('en-IN'); };
    var purposeVal = function () { var r = $('input[name="purpose"]:checked', dform); return r ? r.value : ''; };
    var amountVal = function () {
      var r = $('input[name="amount"]:checked', dform);
      if (!r) return 0;
      if (r.value === 'other') { var n = parseInt((custom.value || '').replace(/[^\d]/g, ''), 10); return isNaN(n) ? 0 : n; }
      return +r.value;
    };
    var impact = function (p, a) {
      if (!p) return 'Every amount is receipted, from ₹101 upwards.';
      if (!a) return 'Choose an amount to see what it provides.';
      if (p === 'annadanam') return 'Feeds about ' + Math.max(1, Math.floor(a / 15)).toLocaleString('en-IN') + ' devotees at the noon annadanam.';
      if (p === 'gau-seva') return 'Feeds one cow in the goshala for ' + Math.max(1, Math.floor(a / 50)) + ' days.';
      if (p === 'education') return a >= 6000 ? 'Covers ' + Math.floor(a / 6000) + ' child' + (a >= 12000 ? 'ren' : '') + "'s school year." : 'Covers ' + Math.max(1, Math.floor(a / 500)) + ' month' + (a >= 1000 ? 's' : '') + " of a child's schooling.";
      return 'Goes to the gopuram, mandapam floor and lift works for the 2027 kumbabhishekam.';
    };
    var update = function () {
      var p = purposeVal(), a = amountVal();
      sumAmount.textContent = rupees(a);
      sumPurpose.textContent = p ? NAMES[p] : 'Choose a purpose';
      sumImpact.textContent = impact(p, a);
      $$('.cause').forEach(function (c) { c.classList.toggle('is-picked', c.id === p); });
    };
    var checkPurpose = function () { var ok = !!purposeVal(); purposeField.classList.toggle('has-error', !ok); return ok; };
    var checkAmount = function () { var ok = amountVal() >= 101; amountField.classList.toggle('has-error', !ok); return ok; };
    var pick = function (p, scroll) {
      var r = $('input[name="purpose"][value="' + p + '"]', dform);
      if (!r) return;
      r.checked = true; purposeField.classList.remove('has-error'); update();
      if (scroll) document.getElementById('give').scrollIntoView({ behavior: 'smooth' });
    };
    $$('input[name="purpose"]', dform).forEach(function (r) { r.addEventListener('change', function () { checkPurpose(); update(); }); });
    $$('input[name="amount"]', dform).forEach(function (r) {
      r.addEventListener('change', function () {
        customBox.hidden = r.value !== 'other' || !r.checked;
        if (r.value === 'other') custom.focus();
        if (amountField.classList.contains('has-error')) checkAmount();
        update();
      });
    });
    var liveAmount = function () { if (amountField.classList.contains('has-error')) checkAmount(); update(); };
    custom.addEventListener('input', liveAmount); custom.addEventListener('change', liveAmount);
    $$('[data-pick-purpose]').forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-pick-purpose'), true); }); });
    var fromHash = function () { var h = (location.hash || '').slice(1); if (NAMES[h]) pick(h, false); };
    window.addEventListener('hashchange', fromHash); fromHash();

    var dfields = ['#d-name', '#d-phone', '#d-email', '#d-pan'].map(function (s) { return $(s, dform); });
    dfields.forEach(watch);
    var pan = $('#d-pan'); pan.addEventListener('input', function () { var p = pan.selectionStart; pan.value = pan.value.toUpperCase(); pan.setSelectionRange(p, p); });
    update();
    dform.addEventListener('submit', function (e) {
      e.preventDefault();
      var okP = checkPurpose(), okA = checkAmount(), first = null;
      dfields.forEach(function (f) { if (!checkField(f) && !first) first = f; });
      if (!okP) first = $('input[name="purpose"]', dform);
      else if (!okA) first = customBox.hidden ? $('input[name="amount"]', dform) : custom;
      if (first) { first.focus(); return; }
      var ref = 'STM-' + iso(today).slice(2).replace(/-/g, '').slice(0, 4) + '-' + Math.floor(1000 + Math.random() * 9000);
      var name = $('#d-name').value.trim().split(' ')[0], p = purposeVal(), a = amountVal();
      var done = $('[data-form-done]', dform);
      done.innerHTML = '<strong>Thank you, ' + name.replace(/[<>&]/g, '') + '. Your pledge of ' + rupees(a) + ' to ' + NAMES[p].toLowerCase() + ' is recorded.</strong> ' +
        'Pledge number ' + ref + '. Please pay by bank transfer or UPI using the details below and send us the reference; your ' +
        ($('#d-pan').value.trim() ? '80G receipt' : 'receipt') + ' follows within three working days. No payment has been taken on this page.';
      done.hidden = false; done.focus();
      dform.reset(); customBox.hidden = true;
      dfields.forEach(function (f) { setErr(f, false); });
      purposeField.classList.remove('has-error'); amountField.classList.remove('has-error');
      update();
    });
  }

  /* Reveal on scroll */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else { reveals.forEach(function (el) { el.classList.add('is-in'); }); }

  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* Hero background video: only on larger screens, no reduced motion, no data saver */
(function () {
  var v = document.querySelector("[data-hero-video]");
  if (!v) return;
  var c = navigator.connection || {};
  if (window.matchMedia("(max-width: 767px), (prefers-reduced-motion: reduce)").matches || c.saveData || /2g/.test(c.effectiveType || "")) return;
  var s = v.querySelector("source[data-src]"); s.src = s.getAttribute("data-src");
  v.load();
  v.addEventListener("playing", function () { v.classList.add("is-playing"); }, { once: true });
  var p = v.play(); if (p && p.catch) p.catch(function () {});
})();

/* Home banner fills the first screen, so no strip of the next section shows under it */
(function () {
  if (!/(^|\/)(index|home2)\.html$|\/$/.test(location.pathname)) return;
  var main = document.querySelector('main'); if (!main) return;
  var hero = Array.prototype.filter.call(main.children, function (e) { return e.offsetHeight > 200; })[0];
  if (!hero) return;
  hero.classList.add('hero-fill');
  var kids = Array.prototype.filter.call(hero.children, function (e) {
    var p = getComputedStyle(e).position; return p !== 'absolute' && p !== 'fixed';
  });
  function fit() {
    hero.style.minHeight = hero.style.paddingTop = '';
    if (kids[0]) kids[0].style.minHeight = '';
    if (window.innerWidth < 900) return;
    var box = hero.getBoundingClientRect();
    var want = Math.min(window.innerHeight - (box.top + window.scrollY), 1100);
    if (want <= hero.offsetHeight) return;
    hero.style.minHeight = want + 'px';
    var cs = getComputedStyle(hero);
    if (cs.display !== 'block' || !kids.length) return;
    /* A plain block banner keeps its content at the top, so share the spare room out */
    box = hero.getBoundingClientRect();
    var last = kids[kids.length - 1].getBoundingClientRect();
    var spare = box.bottom - parseFloat(cs.paddingBottom) - parseFloat(cs.borderBottomWidth) - last.bottom;
    if (spare < 2) return;
    var bleed = Array.prototype.some.call(hero.querySelectorAll('img, video'), function (m) {
      var r = m.getBoundingClientRect(); return r.height > 200 && r.top - box.top < 2;
    });
    if (bleed) kids[0].style.minHeight = Math.floor(kids[0].getBoundingClientRect().height + spare) + 'px';   /* picture runs edge to edge: stretch it */
    else hero.style.paddingTop = (parseFloat(cs.paddingTop) + spare / 2) + 'px';  /* otherwise centre the content */
  }
  fit(); window.addEventListener('resize', fit); window.addEventListener('load', fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
})();
