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

  /* Leiste: bekommt einen Grund, sobald die Seite gescrollt ist */
  if (bar) {
    var setzeFest = function () { bar.classList.toggle('fest', window.scrollY > 8); };
    setzeFest();
    window.addEventListener('scroll', setzeFest, { passive: true });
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
  /* Nur auf breiten Schirmen laeuft das Schaubild; schmal steht die Liste ruhig da */
  var breit = window.matchMedia('(min-width: 1024px)');
  var gestartet = false;
  function wennBreit() { if (breit.matches && !gestartet) { gestartet = true; starte(); } }
  if (breit.addEventListener) breit.addEventListener('change', wennBreit);
  wennBreit();

  function starte() {

  var list = fig.querySelector('.steps');
  var items = Array.prototype.slice.call(fig.querySelectorAll('.steps li'));
  var buttons = items.map(function (li) { return li.querySelector('.step'); });
  var ctl = fig.querySelector('.harness-ctl');
  var play = fig.querySelector('[data-play]');
  var count = fig.querySelector('[data-count]');
  /* Verweildauer je Schritt nach Textlaenge: 2,5 s plus 0,3 s je Wort */
  function dauer(i) {
    var l = root.getAttribute('data-lang') || 'de', n = 0;
    Array.prototype.forEach.call(items[i].querySelectorAll('[lang="' + l + '"]'), function (x) { n += x.textContent.trim().split(/\s+/).length; });
    return 2500 + 300 * n;
  }
  var cur = 0, timer = null, paused = false, visible = false;

  /* Raeumliche Ansicht: drei Ebenen uebereinander. Ein Ort ist [Ebene, u, v];
     u laeuft nach rechts, v in die Tiefe. Gezeichnet wird in einem Feld von 830 x 570. */
  var NS = 'http://www.w3.org/2000/svg';
  var BREIT = 830, HOCH = 570, X0 = 150, W = 560, T = 200, KX = 0.5, KY = 0.42, DICK = 12;
  var KANTE = [160, 335, 510];
  /* Alle Orte liegen in derselben Tiefe: Wege auf einer Ebene laufen waagerecht, Wege zwischen Ebenen senkrecht. */
  var ORT = [[0, 100, 100], [1, 100, 100], [1, 250, 100], [0, 250, 100], [1, 400, 100], [2, 540, 100], [0, 540, 100], [1, 540, 100]];
  /* WEGE[i] fuehrt zu Schritt i + 1. Zwei Wege beruehren unterwegs eine Quelle auf der unteren Ebene. */
  var WEGE = [
    [[0, 100, 100], [1, 100, 100], [2, 100, 100], [1, 100, 100]],
    [[1, 100, 100], [1, 250, 100]],
    [[1, 250, 100], [0, 250, 100]],
    [[0, 250, 100], [0, 400, 100], [1, 400, 100], [2, 400, 100]],
    [[2, 400, 100], [2, 540, 100]],
    [[2, 540, 100], [1, 540, 100], [0, 540, 100]],
    [[0, 540, 100], [1, 540, 100]]
  ];
  var QUELLEN = [{ ort: [2, 100, 100], schritt: 1 }, { ort: [2, 400, 100], schritt: 4 }];
  var HALTE = [[0, 400, 100]];
  var RUHE = ORT.map(function (o, i) { return i ? WEGE[i - 1][WEGE[i - 1].length - 1] : o; });
  function pt(o) { return [X0 + o[1] + o[2] * KX, KANTE[o[0]] - o[2] * KY]; }
  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function pfad(orte) { return orte.map(function (o, i) { var q = pt(o); return (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join(' '); }
  function proz(q) { return { x: (q[0] / BREIT * 100).toFixed(2) + '%', y: (q[1] / HOCH * 100).toFixed(2) + '%' }; }

  var svg = el('svg', { 'class': 'buehne', viewBox: '0 0 ' + BREIT + ' ' + HOCH, 'aria-hidden': 'true', focusable: 'false' });
  [2, 1, 0].forEach(function (e) {
    var y = KANTE[e], g = el('g', { 'class': 'e' + e }, svg);
    var a = [X0, y], b = [X0 + W, y], c = [X0 + W + T * KX, y - T * KY], d = [X0 + T * KX, y - T * KY];
    function poly(pts, dy) { return pts.map(function (q) { return q[0] + ',' + (q[1] + (dy || 0)); }).join(' '); }
    el('polygon', { 'class': 'schatten', points: poly([a, b, c, d], 30) }, g);
    el('polygon', { 'class': 'vorn', points: poly([a, b]) + ' ' + poly([b, a], DICK) }, g);
    el('polygon', { 'class': 'rechts', points: poly([b, c]) + ' ' + poly([c, b], DICK) }, g);
    el('polygon', { 'class': 'oben', points: poly([a, b, c, d]) }, g);
  });
  var spuren = WEGE.map(function (w) {
    w.slice(1).forEach(function (o, i) {
      el('path', { 'class': 'linie' + (o[0] !== w[i][0] ? ' hoch' : ''), d: pfad([w[i], o]) }, svg);
    });
    return w;
  });
  spuren = spuren.map(function (w) {
    return el('path', { 'class': 'spur', d: pfad(w) }, svg);
  });
  HALTE.forEach(function (o) { var q = pt(o); el('ellipse', { 'class': 'halt', cx: q[0], cy: q[1], rx: 4, ry: 2.2 }, svg); });
  QUELLEN.forEach(function (q) { var z = pt(q.ort); q.fuss = el('ellipse', { 'class': 'fuss klein', cx: z[0], cy: z[1], rx: 5.5, ry: 2.9 }, svg); });
  var fuesse = ORT.map(function (o) { var q = pt(o); return el('ellipse', { 'class': 'fuss', cx: q[0], cy: q[1], rx: 7, ry: 3.6 }, svg); });
  var punkt = el('circle', { 'class': 'punkt', r: 6.5 }, svg);
  var feld = document.createElement('div');
  feld.className = 'raumfeld';
  list.parentNode.insertBefore(feld, list);
  feld.appendChild(svg);
  feld.appendChild(list);
  spuren.forEach(function (p) { var len = p.getTotalLength(); p.style.strokeDasharray = len; p.style.strokeDashoffset = len; p._len = len; });

  items.forEach(function (li, i) { var q = proz(pt(ORT[i])); li.style.setProperty('--x', q.x); li.style.setProperty('--y', q.y); });
  Array.prototype.forEach.call(fig.querySelectorAll('.raum-ebenen li'), function (li, e) {
    var s = document.createElement('span'), q = proz([X0 - 14, KANTE[e] + DICK]);
    s.className = 'ebene-name e' + e; s.innerHTML = li.innerHTML; s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--x', q.x); s.style.setProperty('--y', q.y);
    feld.appendChild(s);
  });
  Array.prototype.forEach.call(fig.querySelectorAll('.raum-quellen li'), function (li, i) {
    var s = document.createElement('span'), q = proz(pt(QUELLEN[i].ort));
    s.className = 'quelle'; s.innerHTML = li.innerHTML; s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--x', q.x); s.style.setProperty('--y', q.y);
    QUELLEN[i].schild = s;
    feld.appendChild(s);
  });
  var tafel = document.createElement('div');
  tafel.className = 'tafel'; tafel.setAttribute('aria-hidden', 'true');
  fig.insertBefore(tafel, ctl);
  fig.classList.add('raum');

  var lauf = 0;
  function setzePunkt(q) { punkt.setAttribute('cx', q[0].toFixed(1)); punkt.setAttribute('cy', q[1].toFixed(1)); }
  function fahre(p, dauer) {
    var id = ++lauf, start = null, len = p._len;
    p.style.transition = 'none'; p.style.strokeDashoffset = len;
    function bild(t) {
      if (id !== lauf) return;
      if (start === null) start = t;
      var f = Math.min(1, (t - start) / dauer), g = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
      var q = p.getPointAtLength(len * g);
      setzePunkt([q.x, q.y]);
      p.style.strokeDashoffset = len * (1 - g);
      if (f < 1) window.requestAnimationFrame(bild);
    }
    window.requestAnimationFrame(bild);
  }
  function raum(i, vorher) {
    spuren.forEach(function (p, k) {
      if (k === i - 1 && vorher === i - 1) return; // dieser Weg wird gleich abgefahren
      p.style.transition = 'none';
      p.style.strokeDashoffset = k < i ? 0 : p._len;
    });
    if (vorher === i - 1 && i > 0) { fahre(spuren[i - 1], Math.max(1000, Math.min(2600, spuren[i - 1]._len * 4.4))); } else { lauf++; setzePunkt(pt(RUHE[i])); }
    QUELLEN.forEach(function (q) {
      q.schild.classList.toggle('on', q.schritt === i);
      q.schild.classList.toggle('war', q.schritt < i);
      q.fuss.setAttribute('class', 'fuss klein' + (q.schritt === i ? ' on' : ''));
    });
    fuesse.forEach(function (f, k) { f.setAttribute('class', 'fuss' + (k === i ? ' on' : '')); });
    var name = items[i].querySelector('.name'), wer = items[i].querySelector('.who'), text = items[i].querySelector('.desc');
    tafel.innerHTML = '<p class="tafel-titel">' + name.innerHTML + '</p><p class="tafel-wer">' + (wer ? wer.innerHTML : '') + '</p><p class="tafel-text">' + text.innerHTML + '</p>';
  }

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
    var vorher = cur;
    cur = i;
    items.forEach(function (li, k) {
      li.classList.toggle('on', k === i);
      li.classList.toggle('war', k < i);
      buttons[k].setAttribute('aria-current', k === i ? 'step' : 'false');
    });
    count.textContent = String(i + 1);
    raum(i, vorher);
  }
  /* Ein Durchlauf, dann bleibt das Schaubild beim letzten Schritt stehen */
  function run() {
    stop();
    if (paused || !visible) return;
    timer = window.setTimeout(function () {
      timer = null;
      if (cur === items.length - 1) { pause(true); return; }
      show(cur + 1);
      run();
    }, dauer(cur));
  }
  function stop() { if (timer) { window.clearTimeout(timer); timer = null; } }
  function pause(p) {
    paused = p;
    play.setAttribute('aria-pressed', String(p));
    run();
  }
  play.addEventListener('click', function () { if (paused) { show(cur === items.length - 1 ? 0 : cur + 1); pause(false); } else { pause(true); } });

  cur = -1;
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
  }
})();
