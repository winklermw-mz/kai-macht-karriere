# Feierabend 4.0 – Karriere-Brettspiel zum KI-Selbststudium (Prototyp)

Browserbasiertes Lernspiel für alle Mitarbeitenden der Kraftwerke Mainz-Wiesbaden (KMW).
Du durchläufst eine KMW-Karriere – Ausbildung oder Studium, Festanstellung, Fachlaufbahn oder Teamleitung,
Projekte – bis zum Ruhestand. In jeder Lebensphase begleiten dich KI-Fragen, Szenarien und Praxisfälle.

Technik: reines HTML/CSS/Vanilla-JS, kein Framework, kein Build, kein Hosting.
**Start: `index.html` per Doppelklick öffnen** (läuft über `file://`). Hot-Seat für 1–4 Personen.

## Spielprinzip

- **Brett:** organischer Pfad (Graph) im Stil des „Spiels des Lebens", 106 Felder, drei Abzweigungen
  (Start: Ausbildung | Studium · nach Meilenstein 2: Fachlaufbahn | Teamleitung · Projektweg: Infrastruktur | Digital & Wärme).
- **Drehrad 1–10** statt Würfel. Meilensteine halten die Figur an.
- **Felder:** Wissen (allgemeine KI-Fakten), Strategie (KMW-KI-Strategie), Szenario, Praxis, Lebensereignis,
  Projekt, Zahltag (+1 Kompetenz), Meilenstein.
- **Lebensereignisse** (Hochzeit, Hausbau, Nachwuchs, …) wirken auf Kompetenz/Risiko oder verschieben die Figur.
- **Projektfelder** zeigen reale KMW-Bauvorhaben (BHKW, Motorenkraftwerk, Batteriespeicher, Green Rocks,
  Großwärmepumpe, KMW Campus) mit Fakten und einer KI-Herausforderung; Erfolg = Projektkarte + Kompetenz.
- **Meilensteine** (Abschlussprüfung, Festanstellung nach Probezeit, Karrieresprung): 2 Fragen, mind. 1 richtig
  zum Bestehen (+1 K), sonst im nächsten Zug erneut.
- **Wertung:** Kompetenz (K) − Risiko (R); Zielbonus 3/2/1 für die ersten drei im Ruhestand; Projekte werden zusätzlich ausgewiesen.

## Struktur

```
index.html
css/        theme.css (Tokens) · map.css (Karte, Seitenpanel, Rad) · ui.css (Dialoge, Karten)
js/core/    rng.js · board-def.js (Graph, Lanes, Gates, Phasen) · engine.js (DOM-frei, testbar)
js/content/ fragen-allgemein · fragen-strategie · szenarien · praxis-ereignisse
            karriere-fragen · karriere-szenarien (Lebensereignisse + Projektkarten)
js/ui/      dom.js · modal.js · scenery.js (Kulisse Ingelheimer Aue) · board-view.js
js/main.js  Spielablauf
tools/validate-content.js   Inhaltsprüfung
test/engine.test.js         Engine-Tests
```

## Kulisse: Ingelheimer Aue

`js/ui/scenery.js` zeichnet die ehemalige Rheininsel schematisch (nicht maßstäblich): GuD-Kraftwerk (KW 3), Müllheizkraftwerk (EGM),
BHKW mit 10 Gasmotoren, 3 Wärmespeicher, Batteriespeicher, Großwärmepumpe, Motorenkraftwerk, Rechenzentrum Green Rocks (mit Rheinwasser-Kühlung),
KMW Campus, Containerterminal, Wassersport, Kaiserbrücke und Wiesbaden-Biebrich am Gegenufer. Die nummerierten Projektfelder ①–⑥ am Pfad
entsprechen den nummerierten Gebäuden. Alle Positionen stehen im Code und lassen sich leicht anpassen.

## Inhalte pflegen

Inhalte liegen als JS-Dateien in `js/content/` (kein JSON, damit `file://` funktioniert).
Karten mit `dummy: true` zeigen ein „Platzhalter"-Badge – beim Ersetzen durch echte Inhalte entfernen.
Optional `phase:` setzen (`ausbildung`, `studium`, `festanstellung`, `experte`, `fuehrung`, `projekt`, `ruhestand`),
damit Karten bevorzugt in der passenden Lebensphase erscheinen.

Prüfen: `node tools/validate-content.js`

## Tests

```
node --test test/engine.test.js
```

## Debug-Parameter

`?seed=123` (reproduzierbares Spiel), `?debug` (Drehwert im Auswahlfeld erzwingbar).

## Bekannte Grenzen

- Projektfakten aus kmw-ag.de, Stand 18.12.2026 – vor Veröffentlichung gegenprüfen.
- Projekt-Herausforderungen und KMW-Strategie-Fragen sind fiktive Platzhalter.
- Kein Speicherstand; Layout für Desktop/Querformat optimiert.
- Einige Kartenpools (Strategie, Szenario, Praxis) sind kleiner als die Zahl der Felder → Wiederholungen.
