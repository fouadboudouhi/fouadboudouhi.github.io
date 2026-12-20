# Persönliche Webseite — Fouad Boudouhi

Statische Seite: HTML, CSS, etwas JavaScript. Kein Framework, kein Build-Schritt,
keine Abhängigkeit von außen; die Schriften liegen mit im Repository.

```
index.html                  die Startseite, Deutsch und Englisch in einer Datei
agentische-entwicklung.html
ki-agent.html
ki-qa-team.html
uft-migration.html
investment-plattform.html
volumora.html               die acht Projektseiten
testautomatisierung.html
porsche.html
blog.html, blog/            Blog: Übersicht und Beiträge, assets/blog/ mit Bildern und Animationen
feed.xml                    RSS-Feed des Blogs
sitemap.xml                 Liste der Seiten für Suchmaschinen
llms.txt                    Kurzfassung für KI-Suchmaschinen (Schwerpunkte, Projekte, Blog, Werdegang)
457c8d0bd96144ef4e2609105e1d3880.txt  Schlüssel für IndexNow (meldet geänderte Seiten an Bing)
favicon.ico, assets/icons/  Seitensymbol als Datei, damit es auch in Suchergebnissen erscheint
datenschutz.html, 404.html
assets/styles.css           alle Farb-, Abstands- und Schriftwerte einmal auf :root
assets/app.js               Sprache, Menü auf schmalen Schirmen, Schaubild zum Agenten-Harness, Druckansicht
assets/fonts/               Red Hat Display und Red Hat Text, selbst gehostet
assets/thumbs/, assets/porsche/   Bilder
assets/og-image.jpg         Vorschaubild fürs Teilen, 1200x630, als JPEG unter 256 KB
assets/og-image.png         Vorlage dafür in voller Qualität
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

**Nur hell**, es gibt keinen Dunkelmodus. Der Kopf, das Band zum Agenten-Harness und der
Kontakt liegen auf einem blauen Verlauf, die übrigen Abschnitte wechseln zwischen warmem
Fastweiß und Weiß; Projekte stehen in weißen Karten. Die Leiste läuft beim Scrollen mit.
Blau ist die Leitfarbe, ein warmes Gelb der Akzent, und zwar nur für die Hauptaktion und
für die Stellen, an denen ein Mensch entscheidet (dazu der aktive Schritt im Schaubild). Zwei
Schriften, beide selbst gehostet: **Red Hat Display** für Überschriften und Knöpfe,
**Red Hat Text** für Fließtext. Monospace steht nur bei Code. Alle Farb-, Abstands- und
Schriftwerte stehen als Variablen auf `:root`; die Farben auf Blau gelten innerhalb von
`.band`.

**Projektseiten:** blaues Band mit Rücklink, Art des Projekts, Titel und Stichworten,
darunter eine weiße Karte mit den Kennzahlen, dann der Text in einer mittigen Lesespalte.
Schaubilder, Tabellen und Fotos stehen in weißen Karten. Am Ende stehen Kontakt, der
Rückweg zur eigenen Karte auf der Startseite und das nächste Projekt.

**Zwei Sprachen in einer Datei:** Jeder Text steht als Paar `<span lang="de">` /
`<span lang="en">`, das CSS blendet die jeweils andere aus (`data-lang` auf `<html>`,
gemerkt unter `fb-lang`).

**Bewegung:** Nur das Schaubild zum Agenten-Harness bewegt sich. Ab 1024 Pixel Breite
zeigt es drei Ebenen übereinander: Mensch, Agent, Werkzeuge und Prüfung. Die acht Schritte
stehen als Schilder darauf, ein Punkt wandert den Weg entlang und zieht eine gelbe Spur,
daneben stehen Name und Satz des aktiven Schritts. Jeder Schritt bleibt so lange stehen,
wie sein Text zum Lesen braucht; nach einem Durchlauf hält das Schaubild an. Es lässt sich
anhalten, ein Klick auf ein Schild springt dorthin. Auf schmaleren Schirmen, ohne JavaScript und bei
`prefers-reduced-motion` stehen alle acht Schritte als Liste da. Sonst gibt es nur
Hover-Zustände.

## Aufbau

```
Kopf · Schwerpunkte · Agenten-Harness · Projekte · Werdegang · Aus dem Blog · Kontakt
Projektseiten: agentische-entwicklung.html (Ablauf + Messung), ki-agent.html,
ki-qa-team.html, uft-migration.html, investment-plattform.html,
volumora.html, testautomatisierung.html, porsche.html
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
`app.js`) steht unter der MIT-Lizenz. Die Schriften Red Hat Display und Red Hat Text
stehen unter der SIL Open Font License 1.1. Details in [`LICENSE`](LICENSE).
