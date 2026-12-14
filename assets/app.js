(function () {
  'use strict';
  var root = document.documentElement;

  /* Sprache */
  function setLang(lang) {
    root.lang = lang;
    root.setAttribute('data-lang', lang);
    try { localStorage.setItem('fb-lang', lang); } catch (e) {}
    syncLang();
  }
  function syncLang() {
    var cur = root.getAttribute('data-lang');
    document.querySelectorAll('[data-set-lang]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-set-lang') === cur));
    });
  }
  document.querySelectorAll('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () { setLang(b.getAttribute('data-set-lang')); });
  });
  syncLang();

  /* Menü auf schmalen Schirmen */
  var bar = document.querySelector('.bar');
  var menuBtn = bar && bar.querySelector('.menu-btn');
  if (menuBtn) {
    menuBtn.hidden = false;
    var setMenu = function (open) {
      bar.classList.toggle('offen', open);
      menuBtn.setAttribute('aria-expanded', String(open));
    };
    menuBtn.addEventListener('click', function () { setMenu(!bar.classList.contains('offen')); });
    bar.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bar.classList.contains('offen')) { setMenu(false); menuBtn.focus(); } });
  }

  /* Als PDF speichern */
  document.querySelectorAll('[data-print]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('details').forEach(function (d) { d.open = true; });
      window.print();
    });
  });

  /* Schaubild Agenten-Harness */
  var fig = document.getElementById('harness');
  if (!fig) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduce.matches) return; // statisch: alle acht Schritte stehen da

  var list = fig.querySelector('.steps');
  var items = Array.prototype.slice.call(fig.querySelectorAll('.steps li'));
  var buttons = items.map(function (li) { return li.querySelector('.step'); });
  var ctl = fig.querySelector('.harness-ctl');
  var play = fig.querySelector('[data-play]');
  var count = fig.querySelector('[data-count]');
  var DWELL = 4200;
  var cur = 0, timer = null, paused = false, visible = false;

  fig.classList.add('live');
  ctl.hidden = false;
  buttons.forEach(function (b, i) {
    b.removeAttribute('tabindex');
    b.setAttribute('aria-controls', 'harness');
    b.addEventListener('click', function () { show(i); pause(true); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); buttons[(i + 1) % 8].focus(); buttons[(i + 1) % 8].click(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); buttons[(i + 7) % 8].focus(); buttons[(i + 7) % 8].click(); }
    });
  });

  function show(i) {
    cur = i;
    items.forEach(function (li, k) {
      li.classList.toggle('on', k === i);
      buttons[k].setAttribute('aria-current', k === i ? 'step' : 'false');
    });
    list.style.setProperty('--p', String(i / 7));
    count.textContent = String(i + 1);
  }
  function tick() { show((cur + 1) % items.length); }
  function run() {
    stop();
    if (!paused && visible) timer = window.setInterval(tick, DWELL);
  }
  function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
  function pause(p) {
    paused = p;
    play.setAttribute('aria-pressed', String(p));
    run();
  }
  play.addEventListener('click', function () { pause(!paused); if (!paused) tick(); });

  show(0);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      run();
    }, { threshold: 0.45 }).observe(fig);
  } else {
    visible = true; run();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop(); else run();
  });
  reduce.addEventListener && reduce.addEventListener('change', function (e) {
    if (e.matches) { pause(true); }
  });
})();
