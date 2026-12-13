# Persönliche Webseite — Fouad Boudouhi

Statische Seite: HTML, CSS, etwas JavaScript. Kein Framework, kein Build-Schritt,
keine Abhängigkeit von außen; die Schrift liegt mit im Repository.

```
index.html                  die Startseite, Deutsch und Englisch in einer Datei
agentische-entwicklung.html
ki-agent.html
ki-qa-team.html
uft-migration.html
investment-plattform.html
volumora.html               die neun Projektseiten
prepora.html
testautomatisierung.html
porsche.html
sitemap.xml                 Liste der Seiten für Suchmaschinen
datenschutz.html, 404.html
assets/styles.css           alle Farb-, Abstands- und Schriftwerte einmal auf :root
assets/app.js               Sprache, Hell/Dunkel, Pipeline-Schema, Erklär-Animationen, Befehlspalette, Bewegung
assets/fonts/               Satoshi, selbst gehostet
assets/thumbs/, assets/porsche/   Bilder
assets/og-image.png         Vorschaubild fürs Teilen, 1200x630
```

Zwei lokale Hilfsskripte sind nicht Teil des Repositorys: ein Vorschau-Server ohne Cache
und ein Skript, das die Versionsstempel setzt.

## Lokal ansehen

```bash
python -m http.server 4173
```

Dann http://localhost:4173 öffnen. Der Browser-Cache kann dabei alte Fassungen zeigen,
der lokale Vorschau-Server schaltet ihn ab.

## Gestaltung

**Hell ist der Standard**; ein Schalter neben DE/EN stellt auf dunkel um
(`data-theme="light"` auf `<html>`, gemerkt unter `fb-theme`). Die Systemeinstellung
wird bewusst nicht ausgewertet. Hell: warmes Elfenbein, weiße Karten, Kupfer als Akzent,
Grün für „geprüft“ und „freigegeben“, Sand und Pfirsich als Grund für einzelne Abschnitte.
Der Abschnitt zu KI-Agenten ist in beiden Fassungen ein tiefgrünes Band; seine Farben
gelten nur innerhalb von `.band`. Eine Textschrift (**Satoshi**) für Text, Navigation und
Knöpfe, eine Monospace nur für Meta: Daten, Tags, Beschriftungen. Alle Farben stehen als
Variablen auf `:root` bzw. `html[data-theme="light"]`.

**Zwei Sprachen in einer Datei:** Jeder Text steht als Paar `<span lang="de">` /
`<span lang="en">`, das CSS blendet die jeweils andere aus (`data-lang` auf `<html>`,
gemerkt unter `fb-lang`). Auch erzeugte Texte aus `app.js` tragen beide Fassungen, damit
der Wechsel ohne Neuladen klappt.

**Bewegung:** Abschnitte steigen beim Scrollen ein (der Hero nicht, der steht sofort),
Kennzahlen zählen hoch, die Zeitleiste wächst beim Lesen mit, im Vorgehen füllt sich die
Linie. **Erklär-Animationen** (`[data-erklaer]`): Ein Punkt läuft durch ein Schaubild
(Agenten-Harness, RAG, KI-QA-Team), jeder Schritt hebt einen Teil hervor und zeigt darunter
einen Satz. Die Schritte stehen als Liste im HTML; ohne JavaScript und bei
`prefers-reduced-motion` bleibt genau diese Liste sichtbar. Das Pipeline-Schema in der
Prozesskarte schickt simulierte Tickets durch die sechs Stufen des Prozesses.

**Befehlspalette:** Strg+K bzw. ⌘K springt zu Abschnitten, Projekten und Kontakt.

## Aufbau

```
Hero · 01 Agentic AI · 02 Leistungen · 03 Projekte · 04 Vorgehen · 05 Werdegang · 06 Werkzeuge · 07 Kontakt
Projektseiten: agentische-entwicklung.html (Ablauf + Messung), ki-agent.html,
ki-qa-team.html, uft-migration.html, investment-plattform.html,
volumora.html, prepora.html, testautomatisierung.html, porsche.html
```

## Versionsstempel

`styles.css` und `app.js` sind als `?v=<Stempel>` eingebunden, damit der Browser nach
einer Änderung nicht die alte Datei aus dem Cache nimmt. Nach jeder Änderung an einer
der beiden Dateien das lokale Stempel-Skript laufen lassen.

## Hosting

GitHub Pages aus dem Branch `main`, Verzeichnis `/`. Die Domain `fouad-boudouhi.de`
liegt bei IONOS und zeigt per DNS auf GitHub Pages; HTTPS kommt von GitHub. Ein Push
auf `main` ist nach wenigen Minuten live, es gibt keinen Build.

## Handy-Fassung

`fouad-boudouhi-*.html` sind die Seiten als je eine Datei mit eingebetteten Schriften,
CSS und Skript; sie funktionieren ohne Server und ohne Internet. Sie werden nicht im
Repository geführt und müssen nach jeder Änderung an den Quellen neu gebaut werden,
sonst sind sie veraltet.

## Lizenz

Texte, Fotos und Bilder: alle Rechte vorbehalten. Der Code (HTML-Gerüst, `styles.css`,
`app.js`) steht unter der MIT-Lizenz. Die Schrift Satoshi gehört der Indian Type Foundry
(ITF Free Font License). Details in [`LICENSE`](LICENSE).
