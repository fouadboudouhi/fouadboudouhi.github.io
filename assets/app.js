/* ==========================================================================
   Fouad Boudouhi — persönliche Seite
   Sprachumschaltung, Hell/Dunkel, Bewegung, Druckvorbereitung,
   Pipeline-Simulation, Zeitleiste, Befehlspalette, Tooltips.
   Kein Framework, kein Build-Schritt. Was hier steht, läuft im Browser.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var sparsam = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------- Sprache */

  var SCHLUESSEL = "fb-lang";

  function gespeicherteSprache() {
    try {
      var v = window.localStorage.getItem(SCHLUESSEL);
      return v === "de" || v === "en" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function merkeSprache(lang) {
    try { window.localStorage.setItem(SCHLUESSEL, lang); } catch (e) { /* privater Modus */ }
  }

  function setzeSprache(lang, merken) {
    root.setAttribute("lang", lang);
    root.setAttribute("data-lang", lang);
    var knoepfe = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < knoepfe.length; i++) {
      knoepfe[i].setAttribute("aria-pressed", knoepfe[i].getAttribute("data-set-lang") === lang ? "true" : "false");
    }
    if (merken) merkeSprache(lang);
  }

  var start = gespeicherteSprache() || (navigator.language || "de").slice(0, 2).toLowerCase();
  setzeSprache(start === "en" ? "en" : "de", false);

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest("[data-set-lang]") : null;
    if (!btn) return;
    setzeSprache(btn.getAttribute("data-set-lang"), true);
  });

  // Beide Fassungen in einem String: die [lang]-Regel im CSS blendet die andere aus,
  // so wechseln auch erzeugte Texte sofort mit der Sprache, ohne neu zu zeichnen.
  function zwei(d, e) { return '<span lang="de">' + d + '</span><span lang="en">' + e + '</span>'; }

  /* --------------------------------------------------------- Hell/Dunkel */
  // Standard ist hell. Das Kopf-Skript setzt data-theme vor dem ersten
  // Zeichnen aus dem Speicher; hier kommen nur Schalter und Merken dazu.

  var THEMA = "fb-theme";

  function setzeThema(hell, merken) {
    if (hell) root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");
    // Browserleiste auf dem Handy folgt dem Hintergrund.
    var farbe = document.querySelector('meta[name="theme-color"]');
    if (farbe) farbe.setAttribute("content", getComputedStyle(root).getPropertyValue("--bg").trim() || (hell ? "#f6f5f2" : "#0e1117"));
    var knoepfe = document.querySelectorAll("[data-toggle-theme]");
    for (var i = 0; i < knoepfe.length; i++) {
      knoepfe[i].setAttribute("aria-pressed", hell ? "true" : "false");
    }
    if (merken) {
      try { window.localStorage.setItem(THEMA, hell ? "light" : "dark"); } catch (e) { /* privater Modus */ }
    }
  }

  setzeThema(root.getAttribute("data-theme") === "light", false);

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest("[data-toggle-theme]") : null;
    if (!btn) return;
    setzeThema(root.getAttribute("data-theme") !== "light", true);
  });

  document.addEventListener("click", function (ev) {
    var btn = ev.target.closest ? ev.target.closest("[data-print]") : null;
    if (btn) window.print();
  });


  /* --------------------------------------------- Pipeline-Simulation */
  // Simuliert, nicht echt: Tickets wandern durch vier Stufen, eines von
  // vieren kommt im Review zurueck. Zeigt in Sekunden, worum es auf der Seite geht.
  var pipeWurzel = document.querySelector("[data-pipeline]");
  if (pipeWurzel) (function () {
    var t = zwei;
    var STUFEN = [["Ticket", "Ticket"], ["Plan", "Plan"], ["Umsetzung", "Build"], ["Review", "Review"], ["Sicherheit", "Security"], ["Abnahme", "Sign-off"]];
    pipeWurzel.innerHTML =
      '<div class="pipe">' +
      '<div class="pipe__kopf"><b>' + t("agentische Pipeline", "agentic pipeline") + '</b><span>' + t("simuliert", "simulated") + '</span></div>' +
      '<div class="pipe__stufen">' + STUFEN.map(function (s) { return '<div class="pipe__stufe"><span class="pipe__dot"></span>' + t(s[0], s[1]) + '</div>'; }).join("") + '</div>' +
      '<div class="pipe__bahn"></div><div class="pipe__log"></div>' +
      '<div class="pipe__fuss">' + t("Schema aus dem Entwicklungsprozess, Zahlen erfunden", "Schematic from the development process, numbers made up") +
      (sparsam ? "" : ' · <b>' + t("Klick wirft ein Ticket ein", "click to add a ticket") + '</b>') + '</div></div>';
    var bahn = pipeWurzel.querySelector(".pipe__bahn"), log = pipeWurzel.querySelector(".pipe__log"),
        stufen = pipeWurzel.querySelectorAll(".pipe__stufe"), nr = 400 + Math.floor(Math.random() * 90), zeilen = [];
    function melde(text) {
      zeilen.unshift(text); zeilen = zeilen.slice(0, 3);
      log.innerHTML = zeilen.map(function (z) { return "<div>" + z + "</div>"; }).join("");
    }
    // Drei Spuren untereinander, damit mehrere Tickets in derselben Stufe nicht
    // uebereinanderliegen; innerhalb einer Spur ruecken sie leicht nach rechts.
    function alle() { return bahn.querySelectorAll(".pipe__ticket"); }
    function freieSpur() { var n = [0, 0, 0]; alle().forEach(function (t) { n[+t.dataset.spur]++; }); return n.indexOf(Math.min.apply(null, n)); }
    function ordne() {
      var gruppen = {}, spuren = 1;
      alle().forEach(function (t) {
        var k = t.dataset.spur + ":" + t.dataset.stufe, i = gruppen[k] = (gruppen[k] || 0) + 1;
        t.style.transform = "translate(calc(" + (+t.dataset.stufe * 100) + "% + " + ((i - 1) * 10) + "px), " + (+t.dataset.spur * 1.55) + "rem)";
        spuren = Math.max(spuren, +t.dataset.spur + 1);
      });
      bahn.style.height = (1.9 + (spuren - 1) * 1.55) + "rem";
    }
    function setze(ticket, i) { ticket.dataset.stufe = i; ordne(); }
    function markiere(i, klasse) {
      stufen.forEach(function (s) { s.classList.remove("aktiv"); });
      if (i >= 0) { stufen[i].classList.add("aktiv"); if (klasse) stufen[i].classList.add(klasse); }
    }
    if (sparsam) {
      [0, 3, 5].forEach(function (i, k) { var el = document.createElement("div"); el.className = "pipe__ticket"; el.dataset.spur = 0; el.innerHTML = "<span>#" + (nr + k) + "</span>"; bahn.appendChild(el); setze(el, i); });
      melde("#" + (nr + 2) + " → " + t("Abnahme", "Sign-off") + ": <i>" + t("gemergt", "merged") + "</i>"); return;
    }
    var aktiv = 0;
    function lauf(vonHand) {
      // Von selbst laufen hoechstens zwei, von Hand duerfen es zehn sein.
      if (aktiv >= (vonHand ? 10 : 2)) return;
      aktiv++;
      var id = "#" + (nr++), el = document.createElement("div"), rueck = Math.random() < (vonHand ? 0.4 : 0.28);
      el.className = "pipe__ticket" + (vonHand ? " hand" : ""); el.dataset.spur = freieSpur(); el.innerHTML = "<span>" + id + "</span>"; bahn.appendChild(el); setze(el, 0);
      if (vonHand) melde(id + " → " + t("eingeworfen", "added"));
      // Sechs Stufen wie im Entwicklungsprozess; gut jedes vierte Ticket geht aus dem Review zurueck in die Umsetzung.
      var plan = rueck ? [0, 1, 2, 3, 2, 3, 4, 5] : [0, 1, 2, 3, 4, 5], k = 0;
      function schritt() {
        var i = plan[k], text;
        setze(el, i); markiere(i);
        el.classList.toggle("rueck", rueck && (k === 3 || k === 4));
        if (i === 0) text = "Ticket: " + t("angelegt", "created");
        else if (i === 1) text = "Plan: " + t("freigegeben", "approved");
        else if (i === 2) text = t("Umsetzung", "Build") + ": " + (k === 4 ? t("nachgebessert, Tests grün", "reworked, tests green") : t("Tests grün", "tests green"));
        else if (i === 3) text = "Review: " + (rueck && k === 3 ? "<i>" + t("Änderung angefordert", "changes requested") + "</i>" : "<i>ok</i>");
        else if (i === 4) text = t("Sicherheit", "Security") + ": " + t("geprüft", "checked");
        else text = t("Abnahme", "Sign-off") + ": <i>" + t("gemergt", "merged") + "</i>";
        melde(id + " → " + text);
        k++;
        if (k < plan.length) { window.setTimeout(schritt, 1150 + Math.random() * 350); }
        else { window.setTimeout(function () { el.classList.add("fertig"); markiere(-1); window.setTimeout(function () { el.remove(); aktiv--; ordne(); }, 450); }, 900); }
      }
      window.setTimeout(schritt, 200);
    }
    lauf(); window.setInterval(function () { lauf(false); }, 3400);
    // Zum Anfassen: ein Klick auf die Karte wirft ein eigenes Ticket ein.
    pipeWurzel.addEventListener("click", function () { lauf(true); });
  })();

  /* ------------------------------------------------ Befehlspalette */
  (function () {
    var nav = document.querySelector(".topbar__nav");
    if (!nav) return;
    function istDe() { return (root.getAttribute("data-lang") || "de") === "de"; }
    function t(d, e) { return istDe() ? d : e; }
    var aufIndex = /(^|\/)(index\.html)?$/.test(location.pathname);
    var basis = aufIndex ? "" : "index.html";
    var EINTRAEGE = [
      ["Agentic AI · KI-Agenten", "Agentic AI · AI agents", basis + "#ki", "01"], ["Leistungen", "Services", basis + "#arbeit", "02"],
      ["Projekte", "Projects", basis + "#projekte", "03"], ["Vorgehen", "Approach", basis + "#vorgehen", "04"],
      ["Werdegang", "Career", basis + "#werdegang", "05"], ["Werkzeuge", "Tools", basis + "#faehigkeiten", "06"],
      ["Kontakt", "Contact", basis + "#kontakt", "07"],
      ["Agentischer Entwicklungsprozess im Team", "Agentic development process", "agentische-entwicklung.html", zwei("Projekt", "Project")],
      ["KI-Agent für die Testautomatisierung", "AI agent for test automation", "ki-agent.html", zwei("Projekt", "Project")],
      ["KI-QA-Team für Web-Anwendungen", "AI QA team for web applications", "ki-qa-team.html", zwei("Projekt", "Project")],
      ["UFT-Tests nach Playwright übersetzen", "Translating UFT tests to Playwright", "uft-migration.html", zwei("Projekt", "Project")],
      ["Investment-Plattform für Immobilien", "Real estate investment platform", "investment-plattform.html", zwei("Projekt", "Project")],
      ["Volumora, Trainings-App", "Volumora, workout app", "volumora.html", zwei("Projekt", "Project")],
      ["Prepora, Meal-Prep-App", "Prepora, meal prep app", "prepora.html", zwei("Projekt", "Project")],
      ["Testautomatisierung für eine Übungsanwendung", "Test automation for a practice app", "testautomatisierung.html", zwei("Projekt", "Project")],
      ["Porsche 911 Targa auf Elektroantrieb", "Porsche 911 Targa converted to electric", "porsche.html", zwei("Projekt", "Project")],
      ["E-Mail schreiben", "Send an email", "mailto:kontakt@fouad-boudouhi.de", "mailto"],
      ["LinkedIn", "LinkedIn", "https://www.linkedin.com/in/fouadboudouhi", "↗"], ["GitHub", "GitHub", "https://github.com/fouadboudouhi", "↗"],
      ["Hell/Dunkel umschalten", "Toggle light/dark", "!theme", "⌘"], ["Sprache wechseln", "Switch language", "!lang", "⌘"]
    ];
    // Auf Unterseiten steht die Startseite selbst ganz oben: die Kopfzeile hat auf dem Handy keinen Textlink mehr dafuer.
    if (!aufIndex) EINTRAEGE.unshift(["Startseite", "Home", "index.html", "←"]);
    var knopf = document.createElement("button");
    knopf.type = "button"; knopf.className = "palette-knopf"; knopf.setAttribute("data-palette", "");
    knopf.setAttribute("aria-haspopup", "dialog"); knopf.setAttribute("aria-expanded", "false");
    // Breit zeigt das Tastenkuerzel; schmal (Handy, Tablet) heisst der Knopf "Menü", weil dort die Textlinks der Kopfzeile wegfallen.
    knopf.innerHTML = '<span class="palette-knopf__breit">' + zwei("Springen", "Jump") + ' <kbd>' + (navigator.platform.indexOf("Mac") === 0 ? "⌘" : zwei("Strg", "Ctrl")) + ' K</kbd></span>' +
      '<span class="palette-knopf__schmal">≡ ' + zwei("Menü", "Menu") + '</span>';
    nav.insertBefore(knopf, nav.querySelector(".langswitch"));
    var pal = document.createElement("div");
    pal.className = "palette"; pal.setAttribute("role", "dialog"); pal.setAttribute("aria-modal", "true"); pal.setAttribute("aria-label", t("Befehlspalette", "Command palette"));
    pal.innerHTML = '<div class="palette__box" tabindex="-1"><input class="palette__eingabe" type="text" autocomplete="off" spellcheck="false" placeholder="' +
      t("Wohin? Tippen zum Filtern …", "Where to? Type to filter …") + '"><ul class="palette__liste"></ul>' +
      '<div class="palette__fuss"><span class="palette__hinweis"><span><kbd>↑↓</kbd> ' + zwei("wählen", "choose") + '</span><span><kbd>↵</kbd> ' + zwei("öffnen", "open") + '</span><span><kbd>esc</kbd> ' + zwei("schließen", "close") + '</span></span>' +
      '<button type="button" class="palette__zu">' + zwei("Schließen", "Close") + '</button></div></div>';
    document.body.appendChild(pal);
    var eingabe = pal.querySelector(".palette__eingabe"), liste = pal.querySelector(".palette__liste"), box = pal.querySelector(".palette__box"),
        touch = window.matchMedia("(pointer: coarse)"), treffer = [], index = 0, zuletzt = null;
    function zeichneListe() {
      var de = istDe(), q = eingabe.value.trim().toLowerCase();
      treffer = EINTRAEGE.filter(function (e) { var name = de || !e[1] ? e[0] : e[1]; return !q || (name + " " + e[3]).toLowerCase().indexOf(q) >= 0; });
      index = Math.min(index, Math.max(treffer.length - 1, 0));
      liste.innerHTML = treffer.map(function (e, i) {
        var name = de || !e[1] ? e[0] : e[1];
        return '<li' + (i === index ? ' class="aktiv"' : "") + '><button type="button" data-i="' + i + '"><span>' + name + '</span><small>' + e[3] + '</small></button></li>';
      }).join("");
    }
    function oeffne() {
      zuletzt = document.activeElement;
      // Beschriftungen, die kein Markup tragen koennen, folgen der aktuellen Sprache.
      eingabe.placeholder = t("Wohin? Tippen zum Filtern …", "Where to? Type to filter …");
      pal.setAttribute("aria-label", t("Befehlspalette", "Command palette"));
      pal.classList.add("offen"); eingabe.value = ""; index = 0; zeichneListe();
      // Auf Touch-Geraeten bekommt die Box den Fokus, nicht das Eingabefeld: die Bildschirmtastatur wuerde sonst die Liste verdecken.
      if (touch.matches) box.focus(); else eingabe.focus();
      knopf.setAttribute("aria-expanded", "true"); document.body.style.overflow = "hidden";
    }
    function schliesse() {
      pal.classList.remove("offen"); knopf.setAttribute("aria-expanded", "false"); document.body.style.overflow = "";
      if (zuletzt && zuletzt.focus) zuletzt.focus();
    }
    function fuehreAus(e) {
      schliesse();
      if (e[2] === "!theme") { var b = document.querySelector("[data-toggle-theme]"); if (b) b.click(); return; }
      if (e[2] === "!lang") { var l = document.querySelector('[data-set-lang="' + (istDe() ? "en" : "de") + '"]'); if (l) l.click(); return; }
      if (/^https?:/.test(e[2])) { window.open(e[2], "_blank", "noopener"); return; }
      location.href = e[2];
    }
    knopf.addEventListener("click", oeffne);
    pal.addEventListener("click", function (ev) {
      if (ev.target === pal || (ev.target.closest && ev.target.closest(".palette__zu"))) { schliesse(); return; }
      var b = ev.target.closest ? ev.target.closest("button[data-i]") : null;
      if (b) fuehreAus(treffer[+b.getAttribute("data-i")]);
    });
    eingabe.addEventListener("input", function () { index = 0; zeichneListe(); });
    document.addEventListener("keydown", function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") { ev.preventDefault(); pal.classList.contains("offen") ? schliesse() : oeffne(); return; }
      if (!pal.classList.contains("offen")) return;
      if (ev.key === "Escape") { schliesse(); }
      else if (ev.key === "ArrowDown") { ev.preventDefault(); index = (index + 1) % treffer.length; zeichneListe(); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); index = (index - 1 + treffer.length) % treffer.length; zeichneListe(); }
      else if (ev.key === "Enter" && treffer[index]) { fuehreAus(treffer[index]); }
    });
  })();

  /* ---------------------------------------------------- Tooltips */
  // Balken im Diagramm tragen ihren Wert als <title>; hier wird daraus ein
  // sichtbarer Hinweis am Zeiger, auch bei Beruehrung.
  (function () {
    var balken = document.querySelectorAll(".chart .balken");
    if (!balken.length) return;
    var tip = document.createElement("div"); tip.className = "tip"; tip.setAttribute("aria-hidden", "true"); document.body.appendChild(tip);
    function zeige(b, x, y) {
      var titel = b.querySelector("title"); if (!titel) return;
      tip.textContent = titel.textContent; tip.style.left = x + "px"; tip.style.top = (y - 10) + "px"; tip.classList.add("da");
    }
    function weg() { tip.classList.remove("da"); }
    balken.forEach(function (b) {
      b.addEventListener("pointerenter", function (ev) { zeige(b, ev.clientX, ev.clientY); });
      b.addEventListener("pointermove", function (ev) { zeige(b, ev.clientX, ev.clientY); });
      b.addEventListener("pointerleave", weg);
      b.addEventListener("click", function (ev) { tip.classList.contains("da") ? weg() : zeige(b, ev.clientX, ev.clientY); });
    });
  })();

  // Beim Drucken soll die vollständige Tabelle mit aufs Papier.
  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details").forEach(function (d) { d.open = true; });
  });

  /* ------------------------------------------------ Erklaer-Animationen */
  // Ein Punkt laeuft durch ein Schaubild; jeder Schritt hebt einen Teil hervor
  // und zeigt darunter einen Satz. Die Schritte stehen als Liste im HTML: ohne JS
  // und bei reduzierter Bewegung bleibt genau diese Liste sichtbar.
  document.querySelectorAll("[data-erklaer]").forEach(function (fig) {
    var schritte = fig.querySelectorAll(".erklaer__schritte > li"),
        text = fig.querySelector(".erklaer__text"),
        punkt = fig.querySelector(".erklaer__punkt"),
        knoten = fig.querySelectorAll(".knoten"),
        leiste = document.createElement("div"), i = -1, uhr = null, sichtbar = false, wartet = false;
    if (!schritte.length || !text || sparsam) return;
    fig.classList.add("laeuft");
    leiste.className = "erklaer__punkte";
    schritte.forEach(function (s, k) {
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("aria-label", (root.getAttribute("data-lang") === "en" ? "Step " : "Schritt ") + (k + 1));
      b.addEventListener("click", function () { zeige(k, true); });
      leiste.appendChild(b);
    });
    text.parentNode.insertBefore(leiste, text.nextSibling);
    function fahre(weg) {
      if (!weg || !punkt) return;
      var laenge = weg.getTotalLength(), t0 = null, dauer = 850;
      punkt.classList.remove("drin");
      function bild(t) {
        if (!t0) t0 = t;
        var p = Math.min((t - t0) / dauer, 1), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2,
            pt = weg.getPointAtLength(laenge * e);
        punkt.setAttribute("cx", pt.x); punkt.setAttribute("cy", pt.y);
        if (p < 1) requestAnimationFrame(bild); else punkt.classList.add("drin");
      }
      requestAnimationFrame(bild);
    }
    function zeige(k, vonHand) {
      window.clearTimeout(uhr);
      i = k;
      var s = schritte[k], dabei = (s.dataset.knoten || "").split(" ");
      fig.dataset.schritt = k + 1;
      knoten.forEach(function (n) {
        if (k === 0) n.classList.remove("war");
        var an = dabei.indexOf(n.dataset.k) >= 0;
        if (n.classList.contains("aktiv") && !an) n.classList.add("war");
        n.classList.toggle("aktiv", an);
      });
      text.innerHTML = s.innerHTML;
      leiste.querySelectorAll("button").forEach(function (b, j) { if (j === k) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      fahre(fig.querySelector('[data-w="' + s.dataset.weg + '"]'));
      uhr = window.setTimeout(weiter, 3400 + (vonHand ? 4000 : 0));
    }
    function weiter() {
      if (!sichtbar) { wartet = true; return; }
      zeige((i + 1) % schritte.length);
    }
    // Startet erst, wenn das Schaubild zu sehen ist, und wartet ausserhalb.
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        sichtbar = e[0].isIntersecting;
        if (sichtbar && (i < 0 || wartet)) { wartet = false; zeige(i < 0 ? 0 : (i + 1) % schritte.length); }
      }, { threshold: 0.3 }).observe(fig);
    } else { sichtbar = true; zeige(0); }
  });

  /* ------------------------------------------------------------ Bewegung */

  var balken = document.getElementById("fortschritt");
  var schein = document.getElementById("schein");
  var kopf = document.getElementById("kopf");

  // Zeitleiste im Werdegang: die Linie reicht bis knapp unter die Bildschirmmitte,
  // der Punkt einer Station wird amber, sobald die Linie ihn erreicht.
  var stationen = document.querySelectorAll(".station");
  function zeichneLinie() {
    var ref = window.innerHeight * 0.55;
    stationen.forEach(function (s) {
      var r = s.getBoundingClientRect();
      var f = sparsam ? 1 : Math.max(0, Math.min(1, (ref - r.top) / r.height));
      s.style.setProperty("--linie", (f * 100).toFixed(1) + "%");
      s.classList.toggle("erreicht", f > 0);
    });
  }
  var linieGeplant = false;
  function planeLinie() {
    if (linieGeplant || !stationen.length) return;
    linieGeplant = true;
    requestAnimationFrame(function () { linieGeplant = false; zeichneLinie(); });
  }

  window.addEventListener("scroll", function () {
    if (balken) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      balken.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    }
    if (kopf) kopf.classList.toggle("ab", window.scrollY > 12);
    planeLinie();
  }, { passive: true });
  window.addEventListener("resize", planeLinie, { passive: true });
  planeLinie();

  if (schein && !sparsam) {
    window.addEventListener("pointermove", function (e) {
      schein.style.setProperty("--x", e.clientX + "px");
      schein.style.setProperty("--y", e.clientY + "px");
    }, { passive: true });
  }

  // Zahl von null hochzählen, sobald sie ins Bild kommt.
  function zaehle(el) {
    var ziel = parseFloat(el.dataset.ziel),
        nk = +(el.dataset.nk || 0),
        pre = el.dataset.pre || "",
        suf = el.dataset.suf || "",
        t0 = null, dauer = 1200;

    function schreibe(v) {
      // Schmales geschuetztes Leerzeichen: die Einheit darf nie allein umbrechen.
      el.textContent = pre + v.toFixed(nk).replace(".", ",") + (suf ? " " + suf : "");
    }
    if (sparsam) { schreibe(ziel); return; }
    function schritt(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dauer, 1);
      schreibe(ziel * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(schritt);
    }
    requestAnimationFrame(schritt);
  }

  if ("IntersectionObserver" in window) {
    var beob = new IntersectionObserver(function (eintraege) {
      eintraege.forEach(function (e, i) {
        if (!e.isIntersecting) return;
        window.setTimeout(function () { e.target.classList.add("da"); }, sparsam ? 0 : i * 80);
        var w = e.target.querySelector && e.target.querySelector(".w[data-ziel]");
        if (w && !w.dataset.fertig) { w.dataset.fertig = "1"; zaehle(w); }
        beob.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });

    document.querySelectorAll(".auf, .strich").forEach(function (el) { beob.observe(el); });
  } else {
    // Kein IntersectionObserver: alles sofort zeigen.
    document.querySelectorAll(".auf, .strich").forEach(function (el) { el.classList.add("da"); });
    document.querySelectorAll(".w[data-ziel]").forEach(function (el) { zaehle(el); });
  }

})();
