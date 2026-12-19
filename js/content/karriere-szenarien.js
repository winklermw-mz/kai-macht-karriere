/* Content: phasenspezifische Szenarien und Lebensereignisse sowie die sechs Projektkarten.
   Projektfakten: Stand 18.12.2026 von kmw-ag.de. Die Herausforderungen im Projekt sind frei erfunden
   (dummy:true) und bilden nicht die tatsächliche Projektarbeit ab. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.content = FA.content || [];
  const O = (text, k, r, feedback) => ({ text, k, r, feedback });

  FA.content.push(
    /* ---------- Szenarien je Lebensphase ---------- */
    { id: 'KS-001', typ: 'szenario', thema: 'allgemein', phase: 'ausbildung', dummy: true, tags: ['lernen', 'regeln'],
      titel: 'Die Hausaufgabe aus dem Chatbot',
      text: 'In der Berufsschule sollst du eine Störungsanalyse beschreiben. Ein Mitschüler schlägt vor, einen KI-Chatbot den ganzen Text schreiben zu lassen.',
      optionen: [
        O('Gute Idee, abschreiben und fertig.', 0, 2, 'Ohne eigenes Verständnis fällst du bei der Prüfung durch, und die Abgabe ist möglicherweise ein Täuschungsversuch.'),
        O('Ich lasse mir Rückfragen stellen und schreibe die Analyse selbst. Die KI hilft nur beim Gliedern.', 2, 0, 'Richtig: KI als Lernpartner, die Leistung bleibt deine.'),
        O('Ich lade die Anlagendokumentation des Betriebs hoch, damit der Text genauer wird.', 0, 2, 'Betriebsunterlagen gehören nicht in öffentliche Tools.')] },
    { id: 'KS-002', typ: 'szenario', thema: 'allgemein', phase: 'studium', dummy: true, tags: ['qualitaet', 'regeln'],
      titel: 'Die Quellenfalle',
      text: 'Für deine Bachelorarbeit hat ein KI-Tool vier Studien mit Titel und Autoren genannt. Zwei findest du nicht in der Bibliothek.',
      optionen: [
        O('Ich zitiere alle vier, es wird schon passen.', 0, 2, 'Erfundene Quellen sind ein Qualitätsmangel und können als wissenschaftliches Fehlverhalten gelten.'),
        O('Ich verwerfe die nicht auffindbaren Quellen und suche selbst nach belegbarer Literatur.', 2, 0, 'Richtig: Nur belegbare Quellen verwenden.'),
        O('Ich frage das Tool nochmals, ob die Studien existieren.', 1, 1, 'Das Tool kann dieselbe Erfindung bestätigen. Prüfe in Datenbanken.')] },
    { id: 'KS-003', typ: 'szenario', thema: 'strategie', phase: 'festanstellung', dummy: true, tags: ['regeln', 'shadow-ai'],
      titel: 'Der praktische Browser-Assistent',
      text: 'Im Team nutzen alle ein privates KI-Browser-Plugin, das Webseiten und Mails zusammenfasst. Es ist nicht freigegeben, spart aber viel Zeit.',
      optionen: [
        O('Ich nutze es auch, alle machen es.', 0, 2, 'Das Plugin liest Inhalte mit. Es kann vertrauliche Mails an Dritte übertragen.'),
        O('Ich spreche das Thema an und frage nach einem freigegebenen Weg.', 2, 0, 'Richtig: Bedarf melden statt umgehen, so entsteht oft die freigegebene Lösung.'),
        O('Ich nutze es nur für unkritische Mails.', 1, 1, 'Die Grenze zwischen unkritisch und vertraulich ist im Alltag schwer zu halten.')] },
    { id: 'KS-004', typ: 'szenario', thema: 'allgemein', phase: 'festanstellung', dummy: true, tags: ['qualitaet', 'dokumente'],
      titel: 'Die automatische Schichtmeldung',
      text: 'Ein KI-Assistent erzeugt aus Messwerten automatisch die Schichtmeldung. Beim Gegenlesen fällt dir ein unplausibler Wert auf, der als „normal" eingestuft wurde.',
      optionen: [
        O('Ich lasse es stehen, die KI hat den Überblick.', 0, 2, 'Plausibilitätsfehler müssen zurückgemeldet und geprüft werden.'),
        O('Ich prüfe den Wert an der Anlage und melde die Abweichung, damit die Regel verbessert wird.', 2, 0, 'Richtig: Prüfen, korrigieren, Rückmeldung geben.'),
        O('Ich korrigiere den Wert still, ohne es jemandem zu sagen.', 1, 1, 'Das Problem tritt beim nächsten Mal wieder auf.')] },
    { id: 'KS-005', typ: 'szenario', thema: 'allgemein', phase: 'experte', dummy: true, tags: ['architektur', 'ml'],
      titel: 'Das Modell im Dauerbetrieb',
      text: 'Dein Anomalie-Modell läuft seit einem Jahr. Die Zahl der Fehlalarme steigt. Das Modell wurde nie nachgeprüft.',
      optionen: [
        O('Schwellenwert hochsetzen, damit Ruhe ist.', 0, 2, 'Du blendest vielleicht echte Warnungen aus.'),
        O('Monitoring auswerten, Datenänderungen (Drift) prüfen und gezielt nachtrainieren.', 2, 0, 'Richtig: Modelle brauchen Betrieb, Monitoring und Pflege.'),
        O('Modell abschalten und zur Handkontrolle zurückkehren.', 1, 1, 'Sicher, aber du verlierst den Nutzen, ohne die Ursache zu kennen.')] },
    { id: 'KS-006', typ: 'szenario', thema: 'strategie', phase: 'fuehrung', dummy: true, tags: ['fuehrung', 'regeln'],
      titel: 'Die KI-Beurteilung',
      text: 'Ein Tool verspricht, aus Ticketdaten die „Leistung" deiner Teammitglieder zu bewerten. Du sollst es für die Jahresgespräche nutzen.',
      optionen: [
        O('Sofort einsetzen, Zahlen sind objektiv.', 0, 2, 'Solche Auswertungen sind mitbestimmungs- und datenschutzrelevant und können verzerrt sein.'),
        O('Datenschutz und Betriebsrat einbinden, bevor irgendetwas ausgewertet wird.', 2, 0, 'Richtig: Mitbestimmung und Rechtmäßigkeit zuerst.'),
        O('Nur heimlich für mich nutzen, nicht in den Gesprächen erwähnen.', 0, 2, 'Heimliche Auswertung zerstört Vertrauen und ist rechtlich heikel.')] },
    { id: 'KS-007', typ: 'szenario', thema: 'allgemein', phase: 'fuehrung', dummy: true, tags: ['fuehrung', 'qualitaet'],
      titel: 'Die perfekte Präsentation',
      text: 'Dein Teammitglied legt eine KI-erstellte Entscheidungsvorlage vor. Sie wirkt überzeugend, aber die Quellen fehlen.',
      optionen: [
        O('Unterschreiben, sie sieht professionell aus.', 0, 2, 'Überzeugende Form ersetzt keine belegte Grundlage.'),
        O('Quellen und Annahmen nachfordern und gemeinsam durchgehen.', 2, 0, 'Richtig: Verantwortung bleibt bei den Menschen, die entscheiden.'),
        O('Die Vorlage pauschal ablehnen, weil KI beteiligt war.', 1, 0, 'Du verschenkst Qualität und signalisierst, dass KI-Nutzung unerwünscht ist.')] },
    { id: 'KS-020', typ: 'szenario', thema: 'allgemein', phase: 'ruhestand', dummy: false, tags: ['wissen', 'dokumente', 'regeln'], szene: 'thema-abschied',
      titel: 'Der letzte Arbeitstag',
      text: 'Morgen beginnt der Ruhestand. In Postfach, Laufwerken und deinem KI-Assistenten stecken Jahrzehnte an Wissen: Chatverläufe, eine eigene Prompt-Sammlung und ein kleiner Agent, der jeden Montag den Anlagenbericht vorbereitet. Was machst du damit?',
      optionen: [
        O('Ich kopiere alles auf einen privaten USB-Stick und in meinen privaten KI-Account. Falls später jemand anruft, bin ich vorbereitet.', 0, 2, 'Auch am letzten Tag gilt: Betriebsdaten dürfen das Unternehmen nicht verlassen. Das ist ein Datenschutz- und Sicherheitsverstoß.'),
        O('Ich übergebe Prompt-Sammlung und Notizen dokumentiert an mein Team, kläre, wer den Agenten übernimmt, und lasse meine Zugänge von der IT sauber beenden.', 2, 0, 'Richtig: Wissen geordnet übergeben, Verantwortung für den Agenten klären, Zugänge ordnungsgemäß abschließen. So bleibt dein Wissen im Haus.'),
        O('Ich lösche einfach alles. Was weg ist, kann keinen Schaden mehr anrichten.', 1, 1, 'Sicher ist das schon, aber das Wissen geht verloren, der Montagsbericht bleibt aus, und Aufbewahrungspflichten können verletzt werden.')] },
    { id: 'KS-008', typ: 'szenario', thema: 'allgemein', phase: 'geschaeftsleitung', dummy: true, tags: ['rag', 'wissen'],
      titel: 'Die Übergabe',
      text: 'Kurz vor deinem Ruhestand soll dein Wissen über eine Anlage in eine KI-Wissensdatenbank. Der Kollege schlägt vor, alle deine Mails einfach hineinzukippen.',
      optionen: [
        O('Gute Idee, dann ist alles drin.', 0, 2, 'Ungeprüfte Mails enthalten Persönliches, Veraltetes und Fehler.'),
        O('Wir erarbeiten gemeinsam geprüfte Dokumente und Checklisten und speisen nur diese ein.', 2, 0, 'Richtig: Kuratiertes Wissen statt Datenhalde.'),
        O('Das Wissen bleibt in meinem Kopf. Ich erzähle bei Gelegenheit.', 0, 1, 'Dann geht es verloren. Weitergabe braucht Struktur und Zeit.')] },
    { id: 'KS-009', typ: 'szenario', thema: 'allgemein', phase: 'projekt', dummy: true, tags: ['qualitaet', 'regeln'],
      titel: 'Der Chatbot im Projekt',
      text: 'Im Projekt soll ein KI-Chatbot Lieferantenanfragen beantworten. Er antwortet überzeugend, aber manchmal falsch. Die Einführung ist für nächste Woche geplant.',
      optionen: [
        O('Wie geplant starten, Fehler sind selten.', 0, 2, 'Falsche Auskünfte an Lieferanten können vertragliche Folgen haben.'),
        O('Pilot mit menschlicher Freigabe und Fehlermessung, dann entscheiden.', 2, 0, 'Richtig: Erst messen, dann skalieren.'),
        O('Den Chatbot verbergen und intern „nur testen".', 1, 1, 'Ohne klare Verantwortung bleibt der Nutzen aus.')] },

    /* ---------- Lebensereignisse (wie im Original: Beruf und Leben) ---------- */
    { id: 'KE-001', typ: 'ereignis', phase: 'ausbildung', dummy: false, tags: ['bonus'], titel: 'Bestnote in der Zwischenprüfung',
      text: 'Du lernst mit einem KI-Übungspartner, prüfst aber alles nach. Das zahlt sich aus.', effekt: { k: 2 } },
    { id: 'KE-002', typ: 'ereignis', phase: 'ausbildung', dummy: false, tags: ['malus'], titel: 'Berufsschulfahrt',
      text: 'Die Klassenfahrt ist toll, aber du verpasst den KI-Workshop und holst ihn nach.', effekt: { skip: 1 } },
    { id: 'KE-003', typ: 'ereignis', phase: 'studium', dummy: false, tags: ['bonus'], titel: 'Auslandssemester',
      text: 'Ein Semester im Ausland erweitert deinen Horizont. Du gehst zwei Felder vor.', effekt: { move: 2 } },
    { id: 'KE-004', typ: 'ereignis', phase: 'festanstellung', dummy: false, tags: ['leben'], titel: 'Hochzeit',
      text: 'Du heiratest. Kolleginnen und Kollegen feiern mit, und das Netzwerk im Betrieb wächst.', effekt: { k: 1 } },
    { id: 'KE-005', typ: 'ereignis', phase: 'festanstellung', dummy: false, tags: ['leben'], titel: 'Eigenheim',
      text: 'Ihr kauft ein Haus. Die Renovierung steht an. Wie gehst du es an?',
      wahl: [
        { text: 'Urlaub nehmen und selbst renovieren', effekt: { skip: 1, k: 1 }, feedback: 'Eine Runde Pause, aber du kommst erholt und stolz zurück.' },
        { text: 'Handwerker beauftragen und nebenbei voll weiterarbeiten', effekt: { r: 1 }, feedback: 'Es läuft weiter, aber Stress macht fehleranfällig: +1 Risiko.' }] },
    { id: 'KE-006', typ: 'ereignis', phase: 'festanstellung', dummy: false, tags: ['leben', 'wissen'], titel: 'Nachwuchs',
      text: 'Ein Kind wird geboren. Wie planst du die Zeit danach?',
      wahl: [
        { text: 'Elternzeit nehmen und vorher dein Wissen für die Vertretung dokumentieren', effekt: { skip: 1, k: 2 }, feedback: 'Dein Team arbeitet mit deiner Dokumentation weiter – gute Wissenssicherung.' },
        { text: 'Kurz pausieren, Übergabe „läuft schon irgendwie"', effekt: { r: 1 }, feedback: 'Ohne Übergabe fehlen Informationen: +1 Risiko.' }] },
    { id: 'KE-007', typ: 'ereignis', phase: 'fuehrung', dummy: false, tags: ['malus', 'sicherheit'], titel: 'Deepfake-Anruf',
      text: 'Eine täuschend echte Stimme „deines Vorstands" fordert eine eilige Überweisung. Was tust du?',
      wahl: [
        { text: 'Über die bekannte Nummer zurückrufen und Vier-Augen-Prinzip einhalten', effekt: { k: 2 }, feedback: 'Richtig: Stimmen lassen sich per KI fälschen. Rückruf über bekannte Kanäle schützt.' },
        { text: 'Sofort freigeben – der Vorstand klingt dringend', effekt: { r: 3 }, feedback: 'Klassischer CEO-Fraud mit KI-Stimme: +3 Risiko.' },
        { text: 'Auflegen und die Sache vergessen', effekt: { r: 1 }, feedback: 'Besser als zahlen, aber der Vorfall gehört an die IT-Sicherheit gemeldet.' }] },
    { id: 'KE-008', typ: 'ereignis', phase: 'fuehrung', dummy: false, tags: ['bonus'], titel: 'Führungskräfteforum',
      text: 'Beim Austausch mit anderen Teamleitungen nimmst du gute Praxis zur KI-Einführung mit.', effekt: { k: 2 } },
    { id: 'KE-009', typ: 'ereignis', phase: 'projekt', dummy: false, tags: ['bonus'], titel: 'Rückenwind vom Vorstand',
      text: 'Dein Projekt wird als Leuchtturm gefeiert. Du ziehst zwei Felder vor.', effekt: { move: 2 } },
    { id: 'KE-010', typ: 'ereignis', phase: 'geschaeftsleitung', dummy: false, tags: ['leben'], titel: 'Enkelkind',
      text: 'Die Familie wächst. Wie verteilst du deine Zeit?',
      wahl: [
        { text: 'Kürzer treten und Zeit mit der Familie verbringen', effekt: { skip: 1, k: 1 }, feedback: 'Eine Runde Pause, dafür neue Gelassenheit.' },
        { text: 'Weiter mit vollem Einsatz', effekt: {}, feedback: 'Auch gut – du bleibst am Ball.' }] },
    { id: 'KE-011', typ: 'ereignis', phase: 'geschaeftsleitung', dummy: false, tags: ['bonus'], titel: 'Nachwuchsförderung',
      text: 'Als Geschäftsleitung startest du ein Mentoring-Programm. Erfahrung und KI-Neugier treffen sich.', effekt: { k: 2 } },

    { id: 'KE-012', typ: 'ereignis', phase: 'weiterbildung', dummy: false, tags: ['bonus'], titel: 'Weiterbildung bestanden',
      text: 'Berufsbegleitend hast du deinen Abschluss geschafft – mit KI als Lernpartner, aber eigenem Kopf. Glückwunsch!', effekt: { k: 2 } },
    { id: 'KE-013', typ: 'ereignis', phase: 'weiterbildung', dummy: false, tags: ['leben', 'lernen'], titel: 'Prüfungsstress',
      text: 'Abendkurs, Projekt und Familie gleichzeitig. Die Klausur naht.',
      wahl: [
        { text: 'Eine Runde Auszeit nehmen', effekt: { skip: 1 }, feedback: 'Durchatmen hilft.' },
        { text: 'Mit einem KI-Tool einen Lernplan erstellen und Übungsfragen generieren – Antworten gegenprüfen', effekt: { k: 1 }, feedback: 'Sinnvoller KI-Einsatz: strukturiert lernen, Ergebnisse prüfen.' },
        { text: 'Die Hausarbeit komplett von der KI schreiben lassen', effekt: { r: 2 }, feedback: 'Täuschung und mögliche Fehler: +2 Risiko.' }] },
    { id: 'KE-014', typ: 'ereignis', phase: 'geschaeftsleitung', dummy: false, tags: ['bonus'], titel: 'Tandem mit einer Auszubildenden',
      text: 'Sie zeigt dir neue KI-Tools, du zeigst ihr die Anlage. Beide lernen dazu.', effekt: { k: 1 } },
    { id: 'KS-010', typ: 'szenario', thema: 'allgemein', phase: 'weiterbildung', dummy: true, tags: ['lernen', 'qualitaet'],
      titel: 'Die Hausarbeit',
      text: 'Für deine Weiterbildung schreibst du eine Hausarbeit. Ein Kollege rät dir, sie komplett von einer KI schreiben zu lassen.',
      optionen: [
        O('KI für Gliederung und Feedback nutzen, Inhalt selbst erarbeiten, Quellen prüfen und die Nutzung offenlegen, wo verlangt.', 2, 0, 'Genau so: KI als Werkzeug, die Leistung bleibt deine.'),
        O('Komplett generieren lassen und abgeben.', 0, 2, 'Riskant: Täuschung, mögliche Fehler und erfundene Quellen.'),
        O('KI grundsätzlich meiden.', 0, 0, 'Geht, aber du verschenkst eine gute Lernhilfe.')] },

    { id: 'KE-015', typ: 'ereignis', phase: 'festanstellung', dummy: false, tags: ['leben'], titel: 'Headhunter am Telefon',
      text: 'Ein Tech-Konzern wirbt dich ab. Wie reagierst du?',
      wahl: [
        { text: 'Bleiben und mit der Führungskraft über Entwicklung sprechen', effekt: { k: 1 }, feedback: 'Du bekommst ein Weiterbildungsangebot. +1 Kompetenz.' },
        { text: 'Kurz wechseln und nach einem Jahr zurückkommen', effekt: { move: -2, k: 2 }, feedback: 'Neue Erfahrungen, aber du verlierst Zeit: 2 Felder zurück, +2 Kompetenz.' }] },
    { id: 'KE-016', typ: 'ereignis', phase: 'projekt', dummy: false, tags: ['sicherheit'], titel: 'Die Abkürzung',
      text: 'Der Terminplan drückt. Ein nicht freigegebenes KI-Planungstool verspricht, Wochen zu sparen.',
      wahl: [
        { text: 'Freigabeprozess einhalten und das Tool zur Prüfung einreichen', effekt: { k: 1 }, feedback: 'Langsamer, aber sicher – und vielleicht bald für alle nutzbar.' },
        { text: 'Einfach nutzen – Hauptsache schneller', effekt: { move: 2, r: 2 }, feedback: 'Du kommst schneller voran, aber Schatten-KI erhöht das Risiko: +2.' }] },

    { id: 'KS-011', typ: 'szenario', thema: 'allgemein', phase: 'geschaeftsleitung', dummy: true, tags: ['governance', 'architektur'],
      titel: 'Die Plattformentscheidung',
      text: 'Als Geschäftsleitung entscheidest du über die KI-Plattform für das ganze Unternehmen.',
      optionen: [
        O('Anforderungen an Datenhoheit, Sicherheit und Kosten festlegen, lokale und Cloud-Optionen im Pilot vergleichen, dann entscheiden.', 2, 0, 'Fundiert: Kritische Infrastruktur braucht belastbare Kriterien.'),
        O('Den günstigsten Cloud-Dienst sofort für alle freischalten.', 0, 2, 'Schnell, aber ungeklärte Datenflüsse und Abhängigkeiten.'),
        O('Entscheidung vertagen, bis „der Markt sich beruhigt".', 0, 1, 'Derweil entsteht Schatten-KI in den Abteilungen.')] },
    { id: 'KS-012', typ: 'szenario', thema: 'allgemein', phase: 'geschaeftsleitung', dummy: true, tags: ['governance', 'recht', 'fuehrung'],
      titel: 'KI und Mitbestimmung',
      text: 'Ein neues KI-Assistenzsystem soll unternehmensweit eingeführt werden. Wie gehst du vor?',
      optionen: [
        O('Betriebsrat, Datenschutz und IT-Sicherheit früh einbinden und eine Betriebsvereinbarung abschließen.', 2, 0, 'Schafft Akzeptanz und Rechtssicherheit.'),
        O('Erst einführen, die Gremien später informieren.', 0, 2, 'Verstoß gegen Mitbestimmungsrechte möglich – Projektstopp droht.'),
        O('Nur eine Info-Mail an alle schicken.', 0, 1, 'Information ersetzt keine Beteiligung.')] },
    { id: 'KE-017', typ: 'ereignis', phase: 'geschaeftsleitung', dummy: false, tags: ['governance'], titel: 'Vorstandsklausur',
      text: 'Die KI-Strategie steht auf der Agenda. Wie trittst du auf?',
      wahl: [
        { text: 'Mit messbaren Zielen, Risiken und einem realistischen Fahrplan', effekt: { k: 2 }, feedback: 'Überzeugend – der Fahrplan wird beschlossen.' },
        { text: 'Mit großen Versprechen ohne Zahlen', effekt: { r: 1 }, feedback: 'Die Erwartungen steigen, die Ergebnisse nicht: +1 Risiko.' }] },

    /* ---------- Projekte (Fakten: kmw-ag.de, Stand 18.12.2026) ---------- */
    { id: 'PJ-001', typ: 'projekt', projektId: 'bhkw', thema: 'allgemein', phase: 'projekt', dummy: true, tags: ['projekt'],
      titel: 'Blockheizkraftwerk (BHKW)',
      fakten: ['Zehn gasbefeuerte Motoren, zusammen 100 MW elektrische und 90 MW thermische Leistung', 'Bau gestartet im April 2017, offizielle Inbetriebnahme im Februar 2021', 'Investition 115 Mio. Euro, 5 Mio. Euro unter Plan'],
      quelle: 'kmw-ag.de/projekte/bhkw',
      herausforderung: { text: 'Im Betrieb liefern Motoren-Sensoren Terabytes an Daten. Ein Anbieter verspricht „Predictive Maintenance auf Knopfdruck". Wie gehst du vor?',
        optionen: [
          { text: 'Einen Pilot mit zwei Motoren starten, Alarme mit der Schichtmannschaft abgleichen und Treffer messen.', ergebnis: 'erfolg', k: 3, r: 0, feedback: 'Richtig: Klein anfangen, mit Fachleuten validieren und messen.' },
          { text: 'Sofort alle zehn Motoren anbinden und den Empfehlungen folgen.', ergebnis: 'teil', k: 1, r: 1, feedback: 'Ohne Validierung riskierst du Fehlalarme und Vertrauensverlust bei der Mannschaft.' },
          { text: 'Die Sensordaten ungeprüft in einen öffentlichen Cloud-Dienst laden.', ergebnis: 'fehl', k: 0, r: 2, feedback: 'Betriebsdaten kritischer Anlagen brauchen eine geprüfte, sichere Umgebung.' }] } },
    { id: 'PJ-002', typ: 'projekt', projektId: 'motorenkraftwerk', thema: 'allgemein', phase: 'projekt', dummy: true, tags: ['projekt'],
      titel: 'Motorenkraftwerk',
      fakten: ['Rund 54 MW elektrisch aus 12 H2-ready-Gasmotoren (je ca. 4,5 MW)', 'Inbetriebnahme 2027, zunächst Erdgas, spätere Wasserstoffnutzung vorgesehen', 'Sichert zudem die Notstromversorgung des Rechenzentrums; Wärmeauskopplung ist vorbereitet'],
      quelle: 'kmw-ag.de/zukunftsplaene/motorenkraftwerk',
      herausforderung: { text: 'Das Kraftwerk soll flexibel auf Marktpreise reagieren. Eine KI schlägt Fahrpläne vor. Wer entscheidet über Einsatz und Grenzen?',
        optionen: [
          { text: 'Die KI schlägt vor, Leitwarte und Verantwortliche geben frei. Grenzwerte sind fest hinterlegt.', ergebnis: 'erfolg', k: 3, r: 0, feedback: 'Richtig: Optimierung innerhalb fester technischer Grenzen, mit Freigabe durch Menschen.' },
          { text: 'Die KI darf in Spitzenzeiten selbst fahren, nachträglich schauen wir drauf.', ergebnis: 'teil', k: 1, r: 1, feedback: 'Autonomie ohne Absicherung ist bei Anlagen mit Notstromfunktion riskant.' },
          { text: 'Fahrplan nur nach Gefühl, KI ist grundsätzlich zu riskant.', ergebnis: 'fehl', k: 0, r: 1, feedback: 'Du verschenkst Potenzial. Mit Grenzen und Freigabe geht beides.' }] } },
    { id: 'PJ-003', typ: 'projekt', projektId: 'batteriespeicher', thema: 'allgemein', phase: 'projekt', dummy: true, tags: ['projekt'],
      titel: 'Batteriespeicher',
      fakten: ['22 MW elektrische Leistung und 60 MWh Speicherkapazität in 12 Batteriecontainern', 'Reagiert in Sekundenbruchteilen auf Netzschwankungen', 'Geplante Inbetriebnahme 2027'],
      quelle: 'kmw-ag.de/zukunftsplaene/batteriespeicher',
      herausforderung: { text: 'Eine KI soll entscheiden, wann der Speicher lädt und entlädt. Die Prognose war in den Tests zu optimistisch. Was tust du?',
        optionen: [
          { text: 'Prognosefehler messen, konservative Grenzen setzen und das Modell laufend überwachen.', ergebnis: 'erfolg', k: 3, r: 0, feedback: 'Richtig: Unsicherheit gehört in die Planung, Monitoring in den Betrieb.' },
          { text: 'Mit der optimistischen Prognose starten, sie wird schon besser.', ergebnis: 'teil', k: 1, r: 1, feedback: 'Wirtschaftlichkeit und Netzdienlichkeit können leiden.' },
          { text: 'Die Testergebnisse nicht erwähnen, um den Termin zu halten.', ergebnis: 'fehl', k: 0, r: 2, feedback: 'Verschwiegene Modellschwächen kommen im Betrieb ans Licht.' }] } },
    { id: 'PJ-004', typ: 'projekt', projektId: 'green-rocks', thema: 'allgemein', phase: 'projekt', dummy: true, tags: ['projekt'],
      titel: 'Rechenzentrum „Green Rocks"',
      fakten: ['Gemeinsam mit Green Mountain (Joint Venture je 50 %) auf der Ingelheimer Aue', '25.000 m² Grundstück, drei Gebäude, 80 MW Gesamtleistung, 54 MW IT-Leistung', 'Erster Bauabschnitt Ende 2026 in Betrieb, vollständige Fertigstellung bis 2028'],
      quelle: 'kmw-ag.de/rechenzentrum',
      herausforderung: { text: 'KI-Rechenlast treibt den Strombedarf. Eine Auswertung zeigt: Das Kühlsystem könnte per KI effizienter gesteuert werden. Wie gehst du vor?',
        optionen: [
          { text: 'KI-Regelung zunächst als Empfehlung im Parallelbetrieb testen, dann schrittweise freigeben.', ergebnis: 'erfolg', k: 3, r: 0, feedback: 'Richtig: Erst parallel beobachten, dann kontrolliert übernehmen. Verfügbarkeit hat Vorrang.' },
          { text: 'Direkt im Echtbetrieb umstellen, um Energie zu sparen.', ergebnis: 'teil', k: 1, r: 1, feedback: 'Bei einem Rechenzentrum kann ein Fehler die Verfügbarkeit gefährden.' },
          { text: 'Nichts ändern. Es läuft ja.', ergebnis: 'fehl', k: 0, r: 1, feedback: 'Effizienz ist ein Kernziel des Projekts. Prüfen lohnt sich.' }] } },
    { id: 'PJ-005', typ: 'projekt', projektId: 'grosswaermepumpe', thema: 'allgemein', phase: 'projekt', dummy: true, tags: ['projekt'],
      titel: 'Großwärmepumpe',
      fakten: ['Nutzt die Abwärme des Rechenzentrums und speist sie ins Mainzer Fernwärmenetz ein', 'Zunächst 30 MW Wärme, Temperaturhub von ca. 30 °C auf bis zu 125 °C', 'Planung gestartet, Finanzierung durch EU (NextGenerationEU) laut KMW-Seite'],
      quelle: 'kmw-ag.de/zukunftsplaene/grosswaermepumpe',
      herausforderung: { text: 'Wärmebedarf und Abwärme schwanken. Eine KI soll die Betriebsweise vorhersagen. Welche Datenbasis nutzt du?',
        optionen: [
          { text: 'Betriebsdaten, Wetter- und Lastdaten, mit klarer Datenverantwortung und Qualitätsprüfung.', ergebnis: 'erfolg', k: 3, r: 0, feedback: 'Richtig: Gute Prognosen brauchen saubere, verantwortete Daten.' },
          { text: 'Alles verwenden, was verfügbar ist, ohne es zu prüfen.', ergebnis: 'teil', k: 1, r: 1, feedback: 'Unsaubere Daten führen zu schlechten Prognosen.' },
          { text: 'Daten bei einem externen Anbieter ohne Vertrag auswerten lassen.', ergebnis: 'fehl', k: 0, r: 2, feedback: 'Ohne Vertrag keine Verarbeitung von Betriebsdaten.' }] } },
    { id: 'PJ-006', typ: 'projekt', projektId: 'campus', thema: 'allgemein', phase: 'projekt', dummy: true, tags: ['projekt'],
      titel: 'KMW Campus',
      fakten: ['Werkstätten, Verwaltung und Technik unter einem Dach', '16.000 m² Gesamtfläche, davon 2.500 m² Werkstatt und 1.500 m² Verwaltung', 'Fertigstellung voraussichtlich 2027'],
      quelle: 'kmw-ag.de/zukunftsplaene/campus',
      herausforderung: { text: 'Für den Umzug soll eine KI-Wissenssuche über alle Handbücher entstehen. Alte Dokumente sind widersprüchlich. Wie gehst du vor?',
        optionen: [
          { text: 'Dokumente zuerst bereinigen und freigeben, dann in die Suche einspeisen, mit Quellenangabe.', ergebnis: 'erfolg', k: 3, r: 0, feedback: 'Richtig: Die Qualität der Quellen bestimmt die Qualität der Antworten.' },
          { text: 'Alles einspeisen und der KI das Auswählen überlassen.', ergebnis: 'teil', k: 1, r: 1, feedback: 'Widersprüche landen als sichere Antworten bei den Nutzern.' },
          { text: 'Handbücher komplett ignorieren und neu schreiben lassen.', ergebnis: 'fehl', k: 0, r: 2, feedback: 'Frei erfundene Handbücher sind sicherheitsrelevant gefährlich.' }] } }
  );
})(globalThis);
