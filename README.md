# Kai unterwegs – Karriere-Brettspiel zum KI-Selbststudium (Prototyp)

Browserbasiertes Lernspiel für alle Mitarbeitenden der Kraftwerke Mainz-Wiesbaden (KMW).
Du durchläufst eine KMW-Karriere – Ausbildung oder Studium, Festanstellung, Fachlaufbahn oder Teamleitung,
Weiterbildung, Projekte, Geschäftsleitung – bis in den Feierabend im Schrebergarten. In jeder Lebensphase begleiten dich KI-Fragen, Szenarien und Praxisfälle.

Technik: reines HTML/CSS/Vanilla-JS, kein Framework, kein Build, kein Hosting.
**Start: `index.html` per Doppelklick öffnen** (läuft über `file://`). Einzelspiel für das Selbststudium.

## Spielprinzip

- **Brett:** organischer Pfad (Graph) im Stil des „Spiels des Lebens", 106 Felder, drei Abzweigungen
  (Start: Ausbildung | Studium · nach Meilenstein 2: Fachlaufbahn | Teamleitung · Projektweg: Infrastruktur | Digital & Wärme).
- **Drehrad 1–10** statt Würfel. Meilensteine halten die Figur an.
- **Felder:** Wissen (allgemeine KI-Fakten), Strategie (KMW-KI-Strategie), Szenario, Praxis, Lebensereignis,
  Projekt, Zahltag (+1 Kompetenz), Meilenstein.
- **Lebensereignisse** (Hochzeit, Hausbau, Nachwuchs, …) wirken auf Kompetenz/Risiko oder verschieben die Figur.
- **Projektfelder** zeigen reale KMW-Bauvorhaben (BHKW, Motorenkraftwerk, Batteriespeicher, Green Rocks,
  Großwärmepumpe, KMW Campus) mit Fakten und einer KI-Herausforderung; Erfolg = Projektkarte + Kompetenz.
- **Meilensteine** (Abschlussprüfung, Festanstellung nach Probezeit, Karrieresprung, Wissensübergabe vor dem Ruhestand): 2 Fragen, mind. 1 richtig
  zum Bestehen (+1 K), sonst im nächsten Zug erneut.
- **Wertung:** Kompetenz (K) − Risiko (R); Zielbonus 3/2/1 für die ersten drei im Ruhestand; Projekte werden zusätzlich ausgewiesen.

## Laufbahn-Profile

Jede Abzweigung gibt ein Profil, das für den Rest der Karriere gilt (Definition: `TRACKS` in `js/core/engine.js`):

| Abzweigung | Profil | Vorteil | Nachteil |
|---|---|---|---|
| Ausbildung | Praxisprofi | Praxisaufgaben +1 K | eher leichte Fragen |
| Studium | Theoriestark | jede richtige Antwort +1 K | schwerere Fragen, falsche Antwort +1 R |
| Fachlaufbahn | Fachexpertise | Wissensfragen (KI allgemein) +1 K | keine Führungszulage |
| Teamleitung | Führungsverantwortung | Szenario-Kompetenz doppelt, Zahltag +1 | Szenario-Risiko +1 |
| Infrastruktur | Großprojekte | Projekterfolg +2 K | Fehlschlag +2 R |
| Digital & Wärme | Agil & digital | Teilerfolg zählt als abgeschlossen | kein Extra-Bonus |

Alle drei Projekte des gewählten Projektzweigs abgeschlossen: +3 K Portfolio-Bonus im Ruhestand.

## Lebensereignisse mit Wahl

Ereigniskarten können statt `effekt` eine `wahl` mit 2–3 Optionen haben (`{ text, effekt, feedback }`). Die Folgen
werden erst nach der Entscheidung gezeigt. Beispiele: Deepfake-Anruf, Phishing-Mail, Nachwuchs, Die Abkürzung.

## Kompetenz-Börse

Nach Meilenstein 1 und 3 lässt sich Kompetenz in Weiterbildungen investieren (je einmal, Definition `PERKS` in der Engine):
🎯 Wunschzahl (3 K, einmal je Lebensphase die Radzahl wählen) · 🛡️ Mentor (3 K, fängt 3 Risikopunkte ab) ·
🤝 Netzwerk (2 K, Zahltag +1) · 🤖 KI-Assistent (2 K, zweimal zwei falsche Antworten ausblenden).

## Abzeichen

13 Abzeichen (`js/core/badges.js`), teils über mehrere Spiele (z. B. alle Profile oder alle sechs Projekte).
Gespeichert nur lokal im Browser (`localStorage`), keine Übertragung. Ansicht über „Abzeichen" in der Seitenleiste.
Zurücksetzen: Browserdaten der Seite löschen.

## Optik

Pixelschrift `FeierabendPixel` (aus der 3×5-Kartenschrift, base64 in `css/pixel-font.css`, neu erzeugen mit
`python3 tools/build-pixel-font.py`), kantige Rahmen in `css/pixel.css`, Drehrad als Pixel-Canvas. Die Spielfigur ändert
sich mit Lebensphase und Profil (Azubi-Helm, Doktorhut, Laptop, Krawatte, Bauhelm, Strohhut …). Feuerwerk an Meilensteinen
und im Ziel. Tageslauf: Himmel und Licht wandern mit der Karriere vom Morgen bis zum Abendrot zum Feierabend; dazu Wolken,
Vögel, Lkw, Leute auf dem Gelände, Radfahrer, Wanderer, Kühe auf eingezäunten Weiden, ein Hubschrauber und Windräder am oberen Rand. Alle Animationen ruhen bei „Bewegung reduzieren".

## Struktur

```
index.html
css/        theme.css (Tokens) · map.css (Karte, Seitenpanel, Rad) · ui.css (Dialoge, Karten)
js/core/    rng.js · board-def.js (Graph, Lanes, Gates, Phasen) · engine.js (DOM-frei, testbar) · badges.js
js/content/ fragen-allgemein · fragen-strategie · szenarien · praxis-ereignisse
            karriere-fragen · karriere-szenarien (Lebensereignisse + Projektkarten)
js/ui/      dom.js · modal.js · pixel.js · iso-world.js (Pixelkarte) · board-view.js
js/main.js  Spielablauf
tools/validate-content.js   Inhaltsprüfung
test/engine.test.js         Engine-Tests
```

## Karte: isometrische Pixelart

Die Karte ist eine Pixel-Diorama der Ingelheimer Aue (schematisch, nicht maßstäblich), gezeichnet auf `<canvas>` im
2:1-Raster (Bodenkacheln 32×16 px), mit `image-rendering: pixelated` ganzzahlig skaliert.

- `js/ui/pixel.js` – Raster-Grundformen ohne Kantenglättung: Raute, Quader mit Drei-Ton-Schattierung, Satteldach,
  Zylinder, Bäume, Pixelschrift 3×5, Feldsymbole 7×7.
- `js/ui/iso-world.js` – Projektion, Gelände (Wiese, Beton, Sand, Rhein, Hafenbecken, Erdkante), Spielweg und die Aue nach
  Luftbild-Skizze: am Rhein von links Hafen (Containerterminal), MHKW mit Wärmespeichern dahinter und KMW-Verwaltung davor,
  MuFu, Campus ⑥, Rechenzentrum Green Rocks ④ am Ufer, dahinter Motorenkraftwerk ② (Baufeld) und Kraftwerk 3, rechts
  Batteriespeicher ③, BHKW ①, Großwärmepumpe ⑤ und Umspannwerk; hinten das Hafenbecken mit Hafenbrücke. Mainz mit Dom am linken Rand neben dem Start; am Ziel ein Schrebergarten.
  Straßen: Gaßnerallee, Kraftwerkallee, Mühlenstraße. Dazu die bewegte Ebene (Dampf, Schiffe, Wasserglitzern, Figuren).
  Der Spielweg liegt halbtransparent in der Farbe der jeweiligen Lebensphase über der Wiese; die Felder sind schlichte Farbplättchen (Legende unten links auf der Karte, per ? ein-/ausblendbar). Kleine Phasenschilder stehen neben ihrem Abschnitt; alle Schilder werden automatisch so platziert, dass sie keine Felder verdecken.
- `js/ui/board-view.js` – Kamera: folgt der aktiven Figur, Ziehen zum Verschieben, Mausrad/`+`/`−` zum Zoomen (1×–4×),
  ⌖ zentriert. Tooltips beim Überfahren von Feldern und Gebäuden.

Die nummerierten Projektfelder ①–⑥ entsprechen den nummerierten Gebäuden. Positionen stehen in `iso-world.js` (Brettkoordinaten).

## Inhalte pflegen

Inhalte liegen als JS-Dateien in `js/content/` (kein JSON, damit `file://` funktioniert).
Karten mit `dummy: true` zeigen ein „Platzhalter"-Badge – beim Ersetzen durch echte Inhalte entfernen.
Optional `phase:` setzen (`ausbildung`, `studium`, `festanstellung`, `experte`, `fuehrung`, `weiterbildung`, `projekt`, `geschaeftsleitung`, `ruhestand`),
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
- Lage von BHKW und Großwärmepumpe auf der Karte angenommen (nicht in der Skizze); Mainz/Dom symbolisch neben dem Start.
- Kein Speicherstand; Layout für Desktop/Querformat optimiert (Karte per Touch verschiebbar).
- Einige Kartenpools (Strategie, Szenario, Praxis) sind kleiner als die Zahl der Felder → Wiederholungen.
