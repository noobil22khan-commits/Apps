/* My Money · interaction layer
 * Haptics, bottom sheets (replace prompt/confirm), undo toasts, pull-to-refresh,
 * swipe between tabs, animated numbers and view transitions.
 * Loaded after app.js; it wraps toast() and draw() without changing the money maths.
 */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var PREF_KEY = 'mm_haptics';

  /* ---------- Haptics ----------
   * Android/Chrome: Vibration API. iOS Safari 17.4+: toggling an <input switch> fires the system tick. */
  var Haptics = (function () {
    var enabled = localStorage.getItem(PREF_KEY) !== 'off';
    var canVibrate = typeof navigator.vibrate === 'function';
    var iosLabel = null;
    if (!canVibrate) {
      var input = doc.createElement('input');
      input.type = 'checkbox'; input.setAttribute('switch', ''); input.id = 'mm-haptic'; input.hidden = true;
      iosLabel = doc.createElement('label'); iosLabel.htmlFor = 'mm-haptic'; iosLabel.hidden = true;
      doc.body.appendChild(input); doc.body.appendChild(iosLabel);
    }
    var PATTERNS = { tick: 6, light: 10, medium: 18, heavy: 30, success: [12, 60, 18], warning: [20, 80, 20], error: [30, 60, 30, 60, 30] };
    var TAPS = { tick: 1, light: 1, medium: 1, heavy: 1, success: 2, warning: 2, error: 3 };
    function play(kind) {
      if (!enabled) return;
      kind = PATTERNS[kind] != null ? kind : 'light';
      try {
        if (canVibrate) { navigator.vibrate(PATTERNS[kind]); return; }
        if (iosLabel) for (var i = 0; i < TAPS[kind]; i++) setTimeout(function () { iosLabel.click(); }, i * 90);
      } catch (e) { /* haptics are best-effort */ }
    }
    return {
      play: play,
      get enabled() { return enabled; },
      set: function (on) { enabled = !!on; localStorage.setItem(PREF_KEY, on ? 'on' : 'off'); if (on) play('success'); }
    };
  })();

  /* ---------- Toasts with optional Undo ---------- */
  var toastEl = doc.getElementById('toast'), toastTimer = 0;
  function showToast(text, ms, action) {
    clearTimeout(toastTimer);
    if (!text) { toastEl.classList.remove('show'); return; }
    toastEl.innerHTML = '';
    var span = doc.createElement('span'); span.textContent = text; toastEl.appendChild(span);
    if (action) {
      var b = doc.createElement('button'); b.type = 'button'; b.textContent = action.label;
      b.onclick = function () { Haptics.play('medium'); showToast(''); action.run(); };
      toastEl.appendChild(b);
    }
    toastEl.style.display = 'flex';
    requestAnimationFrame(function () { toastEl.classList.add('show'); });
    if (/^\u26a0|^\u2715|Not saved/.test(text)) Haptics.play('error');
    else if (/^\u2713/.test(text)) Haptics.play('success');
    if (ms || action) toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, ms || 5000);
  }
  window.toast = function (t, ms) { showToast(t, ms); };
  /** Do something now, offer Undo for 5 s. */
  function undoable(message, undo) { showToast(message, 5000, { label: 'Undo', run: undo }); }

  /* ---------- Bottom sheet: async replacement for prompt()/confirm() ---------- */
  function sheet(opts) {
    return new Promise(function (resolve) {
      var last = doc.activeElement;
      var wrap = doc.createElement('div'); wrap.className = 'sheet-wrap';
      wrap.innerHTML = '<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>' +
        '<h3></h3><p class="sub"></p><form novalidate></form></div>';
      var box = wrap.querySelector('.sheet'), form = wrap.querySelector('form');
      wrap.querySelector('h3').textContent = opts.title || '';
      var sub = wrap.querySelector('.sub'); if (opts.message) sub.textContent = opts.message; else sub.remove();
      (opts.fields || []).forEach(function (f, i) {
        var l = doc.createElement('label'); l.textContent = f.label;
        var inp = doc.createElement('input'); inp.className = 'inp'; inp.name = 'f' + i;
        inp.type = f.type || 'text'; if (f.type === 'money') { inp.type = 'text'; inp.inputMode = 'decimal'; }
        inp.value = f.value == null ? '' : f.value; if (f.placeholder) inp.placeholder = f.placeholder;
        l.appendChild(inp); form.appendChild(l);
      });
      var row = doc.createElement('div'); row.className = 'sheet-actions';
      if (opts.choices) {   // a short list of options; resolves with the chosen value
        row.className = 'sheet-choices';
        opts.choices.forEach(function (c) { var b = doc.createElement('button'); b.type = 'button'; b.className = c.primary ? 'big' : 'ghost'; b.textContent = c.label;
          b.onclick = function () { Haptics.play('success'); close(c.value); }; row.appendChild(b); });
        var x = doc.createElement('button'); x.type = 'button'; x.className = 'ghost'; x.setAttribute('data-x', ''); x.textContent = opts.cancel || 'Cancel'; row.appendChild(x);
      } else row.innerHTML = '<button type="button" class="ghost" data-x>' + (opts.cancel || 'Cancel') + '</button>' +
        '<button type="submit" class="big' + (opts.danger ? ' danger' : '') + '">' + (opts.ok || 'Save') + '</button>';
      form.appendChild(row);
      doc.body.appendChild(wrap);
      Haptics.play('light');
      requestAnimationFrame(function () { wrap.classList.add('open'); });
      var first = form.querySelector('input,button[type=submit]'); setTimeout(function () { first && first.focus(); }, 180);

      function close(val) {
        wrap.classList.remove('open'); doc.removeEventListener('keydown', onKey);
        setTimeout(function () { wrap.remove(); if (last && last.focus) last.focus(); }, reduceMotion ? 0 : 220);
        resolve(val);
      }
      function onKey(e) { if (e.key === 'Escape') close(null); }
      doc.addEventListener('keydown', onKey);
      wrap.addEventListener('click', function (e) { if (e.target === wrap) close(null); });
      row.querySelector('[data-x]').onclick = function () { close(null); };
      form.onsubmit = function (e) {
        e.preventDefault();
        var vals = Array.prototype.map.call(form.querySelectorAll('input'), function (x) { return x.value.trim(); });
        var err = opts.validate && opts.validate(vals);
        if (err) { Haptics.play('error'); box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake'); showToast(err, 1800); return; }
        Haptics.play(opts.danger ? 'heavy' : 'success');
        close(opts.fields && opts.fields.length ? vals : true);
      };
      // drag the grab handle down to dismiss
      var startY = null;
      box.addEventListener('touchstart', function (e) { if (box.scrollTop <= 0) startY = e.touches[0].clientY; }, { passive: true });
      box.addEventListener('touchmove', function (e) { if (startY == null) return; var dy = Math.max(0, e.touches[0].clientY - startY); box.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
      box.addEventListener('touchend', function (e) { if (startY == null) return; var dy = e.changedTouches[0].clientY - startY; startY = null; box.style.transform = ''; if (dy > 110) close(null); });
    });
  }
  function money(v) { return +String(v || '').replace(/[^0-9.]/g, ''); }

  /* ---------- Press feedback + haptic on every control (event delegation) ----------
   * The pressed look starts on touch; the haptic fires on the actual tap (click), so starting a scroll
   * on top of a button no longer buzzes. */
  var PRESSABLE = 'button,.ch,.tgl,.mini,[data-act],[role=button],summary';
  var pressed = null;
  function unpress() { if (pressed) { pressed.classList.remove('pressed'); pressed = null; } }
  doc.addEventListener('pointerdown', function (e) {
    var t = e.target.closest && e.target.closest(PRESSABLE);
    if (!t || t.disabled) return;
    unpress(); pressed = t; t.classList.add('pressed');
  }, { passive: true });
  ['pointerup', 'pointercancel', 'scroll'].forEach(function (ev) { (ev === 'scroll' ? window : doc).addEventListener(ev, unpress, { passive: true }); });
  doc.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest(PRESSABLE);
    if (!t || t.disabled || t.closest('#bar')) return;             // tab bar plays its own haptic
    Haptics.play(/danger|del|stop|cdel|cstop/i.test(t.className + ' ' + (t.getAttribute('data-act') || '') + ' ' + Object.keys(t.dataset).join(' ')) ? 'medium' : 'tick');
  }, true);
  // a tick for each step on sliders, toggles and selects.
  // The hidden iOS haptic switch (#mm-haptic) also fires "change" — ignoring it stops an endless
  // haptic → change → haptic loop that kept the page busy on iPhone.
  doc.addEventListener('input', function (e) { if (e.target.type === 'range') Haptics.play('tick'); }, { passive: true });
  doc.addEventListener('change', function (e) { if (e.target.id !== 'mm-haptic' && /checkbox|radio|select/.test(e.target.type)) Haptics.play('light'); }, { passive: true });

  /* ---------- Animated numbers around draw() ---------- */
  var lastTab = window.APP && APP.tab, TAB_ORDER = ['today', 'add', 'month', 'save', 'advisor', 'you'];
  function countUp(el) {
    var txt = el.textContent, m = txt.match(/^(\D*)([\d,]+)(.*)$/);
    if (!m || reduceMotion) return;
    var target = +m[2].replace(/,/g, ''); if (!target || target < 10) return;
    var t0 = performance.now(), dur = 520;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = m[1] + Math.round(target * e).toLocaleString('en-IN') + m[3];
      if (p < 1) requestAnimationFrame(step); else el.textContent = txt;
    })(t0);
  }
  /* Tab changes slide the whole screen in as one layer (cheap, no per-card animation).
   * Same-tab redraws are morphed in place by app.js, so they don't animate at all. */
  var baseDraw = window.draw;
  window.draw = function (keep, bg) {
    var tabChanged = APP.tab !== lastTab;
    root.dataset.dir = TAB_ORDER.indexOf(APP.tab) >= TAB_ORDER.indexOf(lastTab) ? 'fwd' : 'back';
    lastTab = APP.tab;
    baseDraw(keep, bg);
    if (tabChanged && !keep) doc.querySelectorAll('#view .hero').forEach(countUp);
    updateTabIndicator();
  };

  /* ---------- "Feel" settings card at the end of Plan (rendered by tPlan, so redraws keep it still) ---------- */
  function feelCard() {
    return '<div class="m3c feel"><div class="m3h"><span>\u2728 Feel</span><span>this device only</span></div>' +
      '<label class="row"><span>Haptic feedback<small>Taps, saves, warnings and swipes</small></span>' +
      '<input id="feelHaptics" type="checkbox" switch class="sw"' + (Haptics.enabled ? ' checked' : '') + '></label>' +
      '<div class="m3l">Tip: swipe left/right to change tabs, pull down to refresh.</div></div>';
  }
  doc.addEventListener('change', function (e) {
    if (e.target.id !== 'feelHaptics') return;
    Haptics.set(e.target.checked); showToast(e.target.checked ? '\u2713 Haptics on' : 'Haptics off', 1200);
  });

  /* ---------- Tab bar: sliding indicator, haptics, keyboard ---------- */
  var bar = doc.getElementById('bar'), indicator = doc.createElement('i');
  indicator.className = 'ind'; bar.insertBefore(indicator, bar.firstChild);
  function updateTabIndicator() {
    var on = bar.querySelector('button.on'); if (!on) return;
    indicator.style.width = on.offsetWidth + 'px'; indicator.style.transform = 'translateX(' + on.offsetLeft + 'px)';
    bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-selected', b === on ? 'true' : 'false'); });
  }
  bar.setAttribute('role', 'tablist');
  bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('role', 'tab'); b.addEventListener('click', function () { Haptics.play('light'); }); });
  window.addEventListener('resize', updateTabIndicator);
  function goTab(delta) {
    var i = TAB_ORDER.indexOf(APP.tab) + delta; if (i < 0 || i >= TAB_ORDER.length) { Haptics.play('warning'); return; }
    bar.querySelector('[data-t="' + TAB_ORDER[i] + '"]').click();
  }

  /* ---------- Gestures: swipe between tabs, pull to refresh ---------- */
  var view = doc.getElementById('view'), ptr = doc.createElement('div');
  ptr.id = 'ptr'; ptr.innerHTML = '<i></i>'; doc.body.appendChild(ptr);
  var g = null;
  function blocked(el) { return el.closest('input,textarea,select,.sheet-wrap,.noswipe,svg,[data-scroll-x]'); }
  view.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1 || blocked(e.target)) { g = null; return; }
    g = { x: e.touches[0].clientX, y: e.touches[0].clientY, top: window.scrollY <= 0, pull: 0, armed: false };
  }, { passive: true });
  view.addEventListener('touchmove', function (e) {
    if (!g) return;
    var dy = e.touches[0].clientY - g.y, dx = e.touches[0].clientX - g.x;
    if (g.top && dy > 0 && Math.abs(dy) > Math.abs(dx)) {
      g.pull = Math.min(110, dy * 0.5);
      ptr.style.transform = 'translate(-50%,' + g.pull + 'px) rotate(' + g.pull * 3 + 'deg)'; ptr.style.opacity = Math.min(1, g.pull / 60);
      if (g.pull >= 70 && !g.armed) { g.armed = true; Haptics.play('medium'); }
      if (g.pull < 70) g.armed = false;
    }
  }, { passive: true });
  view.addEventListener('touchend', function (e) {
    if (!g) return;
    var dx = e.changedTouches[0].clientX - g.x, dy = e.changedTouches[0].clientY - g.y;
    if (g.armed) { ptr.classList.add('spin'); refresh(true); setTimeout(function () { ptr.classList.remove('spin'); }, 1200); }
    ptr.style.transform = ''; ptr.style.opacity = 0;
    if (!g.armed && Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 1.8) goTab(dx < 0 ? 1 : -1);
    g = null;
  }, { passive: true });

  /* ---------- Loading skeleton + online/offline banner ---------- */
  var load = doc.getElementById('load');
  if (load) load.innerHTML = '<div class="skel"><b class="s1"></b><b class="s2"></b><b class="s3"></b><b class="s3"></b></div><div class="ltxt">Loading your money\u2026</div>';
  function net() { root.classList.toggle('offline', !navigator.onLine); if (!navigator.onLine) showToast('Offline \u00b7 showing your last saved numbers', 2500); }
  window.addEventListener('online', function () { net(); showToast('\u2713 Back online', 1400); refresh(true); });
  window.addEventListener('offline', net);

  /* Coming back to the app after a while pulls fresh numbers quietly (morphed in, no flash). */
  doc.addEventListener('visibilitychange', function () {
    if (doc.visibilityState === 'visible' && window.APP && APP.raw && Date.now() - (APP.lastFetch || 0) > 60000) refresh(true);
  });

  window.UX = { haptic: Haptics.play, haptics: Haptics, sheet: sheet, undoable: undoable, money: money, goTab: goTab, feelCard: feelCard };
  updateTabIndicator();
})();
