/* Content: Spätfolgen. Eine Entscheidung in einem Szenario oder Lebensereignis kommt einige Runden später zurück.
   ausloeser: [{ karte, option }]  – Karten-ID und Index der gewählten Option
   nach:      [min, max]            – Verzögerung in Runden
   effekt:    { k, r, skip, move }  – move < 0: zurück (nie hinter Abzweigung oder Meilenstein)
   kontakt:   ID aus dem Kollegen-Netzwerk, die man dadurch kennenlernt (optional)
   dummy:true = Abläufe und Rollen sind Beispiele und müssen an die KMW-Realität angepasst werden. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.content = FA.content || [];

  FA.content.push(
    /* ---------- Unangenehme Spätfolgen ---------- */
    {
      id: 'SF-001', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'SZ-001', option: 0 }], nach: [3, 5],
      titel: 'Der Netzplan taucht wieder auf',
      text: 'Ein Dienstleister findet Auszüge eures Netzplans in einem öffentlichen Datensatz. Die Spur führt zum Chatbot-Upload, über den du geschwiegen hast. Jetzt läuft eine Sicherheitsuntersuchung, und du musst erklären, warum du nichts gemeldet hast.',
      lehre: 'Früh melden begrenzt den Schaden. Schweigen macht aus einem Fehler einen Vorfall.',
      effekt: { r: 2, skip: 1 }
    },
    {
      id: 'SF-002', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'SZ-001', option: 2 }], nach: [3, 5],
      titel: 'Gelöscht ist nicht weg',
      text: 'Der Anbieter des Chatbots bewahrt Eingaben 30 Tage auf, auch nach dem Löschen des Verlaufs. Bei einer Routineprüfung fällt der Upload auf. Dass ihr ihn still „beseitigen“ wolltet, macht die Sache nicht besser.',
      lehre: 'Löschen im Chatverlauf entfernt Daten nicht beim Anbieter. Der Meldeweg ist der einzige sichere Weg.',
      effekt: { r: 1 }
    },
    {
      id: 'SF-003', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'SZ-004', option: 0 }, { karte: 'SZ-004', option: 2 }], nach: [3, 6],
      titel: 'Die Rechnung vom Testzugang',
      text: 'Der kostenlose Test hat sich automatisch in ein Jahresabo verlängert. Dazu stellt sich heraus: Die Daten liegen auf Servern außerhalb der EU. Einkauf und Datenschutz müssen nachträglich aufräumen.',
      lehre: 'Bewertung vor dem Test: Vertrag, Speicherort und Datenschutz klären, bevor echte Daten fließen.',
      effekt: { r: 2 }
    },
    {
      id: 'SF-004', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KS-003', option: 0 }], nach: [3, 5],
      titel: 'Der Browser-Assistent liest mit',
      text: 'Die praktische Browser-Erweiterung hat jahrelang mitgelesen, auch interne Mails. Nach einem Hinweis sperrt die IT die Erweiterung unternehmensweit. Dein Konto wird vorsorglich überprüft.',
      lehre: 'Nicht freigegebene Erweiterungen sind Schatten-KI. Freigegebene Werkzeuge schützen auch dich.',
      effekt: { r: 2 }
    },
    {
      id: 'SF-005', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KS-004', option: 2 }], nach: [2, 4],
      titel: 'Der Fehler kommt wieder',
      text: 'Die automatische Schichtmeldung schreibt erneut einen falschen Messwert, diesmal in einer Nachtschicht ohne dich. Weil niemand vom ersten Fehler wusste, wurde das System nie korrigiert.',
      lehre: 'Still korrigieren hilft nur einmal. Eine Meldung verbessert das System für alle.',
      effekt: { r: 1, move: -2 }
    },
    {
      id: 'SF-006', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KS-006', option: 0 }, { karte: 'KS-006', option: 2 }], nach: [3, 5],
      titel: 'Beschwerde beim Betriebsrat',
      text: 'Im Team spricht sich herum, dass Beurteilungen mit einem KI-Tool vorbereitet wurden. Der Betriebsrat fordert eine Erklärung, und das Vertrauen im Team hat einen Knacks.',
      lehre: 'KI in Personalfragen braucht Transparenz, Datenschutz und die Mitbestimmung, bevor sie eingesetzt wird.',
      effekt: { r: 2 }
    },
    {
      id: 'SF-007', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KE-016', option: 1 }], nach: [2, 4],
      titel: 'Die Abkürzung rächt sich',
      text: 'Beim Abnahmetermin fehlen genau die Prüfschritte, die du übersprungen hast. Das Projekt muss zurück auf Los, zumindest ein Stück.',
      lehre: 'Abkürzungen sparen selten Zeit, sie verschieben nur die Arbeit.',
      effekt: { r: 1, move: -3 }
    },
    {
      id: 'SF-008', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KE-007', option: 1 }], nach: [3, 5],
      titel: 'Die Revision fragt nach',
      text: 'Die interne Revision rekonstruiert den Deepfake-Anruf. Dass die Freigabe ohne Rückruf über einen bekannten Kanal erfolgte, landet im Prüfbericht.',
      lehre: 'Bei ungewöhnlichen Anweisungen immer über einen zweiten, bekannten Kanal rückversichern.',
      effekt: { r: 1 }
    },
    {
      id: 'SF-009', typ: 'folge', ton: 'minus', dummy: true, tags: [],
      ausloeser: [{ karte: 'EV-004', option: 1 }], nach: [2, 4],
      titel: 'Dein Postfach verschickt Spam',
      text: 'Der Link aus der Phishing-Mail hat dein Passwort abgegriffen. Über Nacht gingen aus deinem Postfach hunderte Mails an Geschäftspartner. Passwort neu, Geräte prüfen, Entschuldigungen schreiben.',
      lehre: 'Verdächtige Mails melden statt klicken. Wer doch geklickt hat: sofort melden, nicht abwarten.',
      effekt: { r: 1, skip: 1 }
    },
    /* ---------- Positive Spätfolgen ---------- */
    {
      id: 'SF-101', typ: 'folge', ton: 'plus', dummy: true, tags: [],
      ausloeser: [{ karte: 'SZ-001', option: 1 }, { karte: 'EV-004', option: 0 }], nach: [2, 4],
      titel: 'Dank aus der Informationssicherheit',
      text: 'Deine Meldung hat geholfen, eine ganze Angriffswelle früh zu erkennen. Ivo aus der Informationssicherheit bedankt sich persönlich und gibt dir seine Durchwahl.',
      lehre: 'Jede Meldung ist ein Puzzleteil. Wer meldet, schützt das ganze Unternehmen.',
      effekt: { k: 2 }, kontakt: 'ivo'
    },
    {
      id: 'SF-102', typ: 'folge', ton: 'plus', dummy: true, tags: [],
      ausloeser: [{ karte: 'SZ-004', option: 1 }, { karte: 'SZ-005', option: 1 }], nach: [3, 5],
      titel: 'Freigabe in Rekordzeit',
      text: 'Weil du Datenschutz und IT-Sicherheit von Anfang an eingebunden hast, ist das Werkzeug nach wenigen Wochen freigegeben, und andere Teams nutzen es jetzt auch. Dana aus dem Datenschutz meldet sich gern wieder bei dir.',
      lehre: 'Frühe Abstimmung ist kein Bremsklotz, sondern der schnellste Weg zur Freigabe.',
      effekt: { k: 2 }, kontakt: 'dana'
    },
    {
      id: 'SF-103', typ: 'folge', ton: 'plus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KS-005', option: 1 }, { karte: 'SZ-002', option: 1 }], nach: [3, 5],
      titel: 'Der Drift-Alarm rettet die Anlage',
      text: 'Das Monitoring, das du eingeführt hast, schlägt an: Die Sensordaten einer Pumpe weichen schleichend ab. Die Wartung kommt rechtzeitig, ein teurer Ausfall bleibt aus.',
      lehre: 'KI im Betrieb braucht Überwachung. Modelle altern mit den Daten.',
      effekt: { k: 3 }, kontakt: 'mike'
    },
    {
      id: 'SF-104', typ: 'folge', ton: 'plus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KS-008', option: 1 }], nach: [1, 3],
      titel: 'Die Checkliste hilft im Notfall',
      text: 'Bei einer Störung greift das Team auf die gemeinsam geprüften Checklisten zurück, und die Anlage ist in Rekordzeit wieder am Netz. Dein Wissen wirkt weiter.',
      lehre: 'Geprüftes, geteiltes Wissen ist mehr wert als Wissen in einem einzelnen Kopf.',
      effekt: { k: 2 }
    },
    {
      id: 'SF-105', typ: 'folge', ton: 'plus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KS-009', option: 1 }, { karte: 'KS-007', option: 1 }], nach: [2, 4],
      titel: 'Der Pilot überzeugt',
      text: 'Die sauber gemessenen Pilotergebnisse überzeugen die Geschäftsleitung. Mike aus dem KAI-Team, dem KI-Kompetenzteam, fragt, ob du beim nächsten Projekt wieder dabei bist.',
      lehre: 'Ein ehrlicher Pilot mit Messung schafft Vertrauen und Budget für die nächsten Schritte.',
      effekt: { k: 2 }, kontakt: 'mike'
    },
    {
      id: 'SF-106', typ: 'folge', ton: 'plus', dummy: true, tags: [],
      ausloeser: [{ karte: 'KS-006', option: 1 }], nach: [2, 4],
      titel: 'Gemeinsam statt gegeneinander',
      text: 'Weil du Betriebsrat und Datenschutz früh eingebunden hast, entsteht eine Dienstvereinbarung zum KI-Einsatz, die jetzt im ganzen Unternehmen gilt. Dana aus dem Datenschutz schätzt deinen offenen Stil.',
      lehre: 'Mitbestimmung früh einbinden schafft Akzeptanz und klare Regeln für alle.',
      effekt: { k: 2 }, kontakt: 'dana'
    }
  );
})(globalThis);
