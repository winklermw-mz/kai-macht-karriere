/* Content: Szenarien (Alltagssituationen mit drei Handlungsoptionen).
   Jede Option hat Wirkung auf Kompetenz (k) und Risiko (r) plus Rückmeldung.
   dummy:true = Meldewege/Prozesse sind Beispiele und müssen an KMW-Realität angepasst werden. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.content = FA.content || [];

  FA.content.push(
    {
      id: 'SZ-001', typ: 'szenario', thema: 'strategie', dummy: true,
      tags: ['regeln', 'datenschutz', 'shadow-ai'],
      titel: 'Der Netzplan im Chatbot',
      text: 'Beim Mittagessen erzählt ein Kollege stolz, er habe einen internen Netzplan in einen öffentlichen KI-Chatbot hochgeladen, um ihn „schneller zu beschriften". Was tust du?',
      optionen: [
        { text: 'Ich sage nichts. Wird schon niemand merken.', k: 0, r: 2,
          feedback: 'Ein möglicher Datenabfluss bleibt unentdeckt und kann weder bewertet noch eingedämmt werden.' },
        { text: 'Ich spreche ihn an und melde den Vorfall über den vorgesehenen Meldeweg.', k: 2, r: 0,
          feedback: 'Richtig: Früh melden ermöglicht Bewertung und Gegenmaßnahmen – ohne Schuldzuweisung.' },
        { text: 'Ich bitte ihn, den Chatverlauf still zu löschen. Dann ist es erledigt.', k: 1, r: 1,
          feedback: 'Löschen im eigenen Konto garantiert nicht, dass der Anbieter die Daten nicht verarbeitet hat. Gemeldet ist der Vorfall dadurch auch nicht.' }
      ]
    },
    {
      id: 'SZ-002', typ: 'szenario', thema: 'allgemein', dummy: true,
      tags: ['predictive-maintenance', 'human-in-the-loop'],
      titel: 'Die KI widerspricht dem Bauchgefühl',
      text: 'Ein Prognosemodell empfiehlt, eine Pumpe sofort zu warten. Die erfahrene Schichtleiterin hält das für unnötig. Wie gehst du vor?',
      optionen: [
        { text: 'Die KI hat Daten, die Erfahrung zählt nicht. Wartung sofort.', k: 0, r: 1,
          feedback: 'Ohne Plausibilisierung riskierst du unnötige Eingriffe, und Erfahrungswissen geht verloren.' },
        { text: 'Ich lasse Datenbasis und Empfehlung prüfen und entscheide gemeinsam mit der Schichtleiterin.', k: 2, r: 0,
          feedback: 'Richtig: KI liefert eine Empfehlung, die Verantwortung bleibt beim Menschen (Human in the Loop).' },
        { text: 'KI-Empfehlungen sind unzuverlässig. Ich ignoriere sie.', k: 0, r: 2,
          feedback: 'Wer Warnungen pauschal ignoriert, nimmt vermeidbare Ausfälle in Kauf.' }
      ]
    },
    {
      id: 'SZ-003', typ: 'szenario', thema: 'allgemein', dummy: true,
      tags: ['qualitaet', 'dokumente'],
      titel: 'Die Vertragszusammenfassung',
      text: 'Ein KI-Tool fasst einen 60-seitigen Rahmenvertrag auf einer Seite zusammen. Du sollst bis morgen eine Einschätzung abgeben.',
      optionen: [
        { text: 'Ich übernehme die Zusammenfassung, sie klingt schlüssig.', k: 0, r: 2,
          feedback: 'Zusammenfassungen können Einschränkungen und Ausnahmen weglassen, gerade bei Haftung und Fristen.' },
        { text: 'Ich nutze die Zusammenfassung als Einstieg und prüfe kritische Klauseln im Original.', k: 2, r: 0,
          feedback: 'Richtig: KI beschleunigt den Einstieg, die Prüfung der entscheidenden Stellen bleibt Handarbeit.' },
        { text: 'Ich lehne KI ab und lese alles selbst.', k: 1, r: 0,
          feedback: 'Sicher, aber du verschenkst Effizienz. Sinnvoller ist ein Mix aus KI-Unterstützung und gezielter Prüfung.' }
      ]
    },
    {
      id: 'SZ-004', typ: 'szenario', thema: 'strategie', dummy: true,
      tags: ['regeln', 'beschaffung', 'datenschutz'],
      titel: 'Das verlockende Angebot',
      text: 'Ein Lieferant bietet eine Cloud-KI an, die Betriebsdaten auf Servern außerhalb der EU verarbeitet. Die Fachabteilung will sofort starten.',
      optionen: [
        { text: 'Testzugang einrichten, Details klären wir später.', k: 0, r: 2,
          feedback: 'Daten, die einmal abgeflossen sind, holt man nicht zurück. Klärung gehört vor den Start.' },
        { text: 'Datenschutz, IT-Sicherheit und Einkauf einbinden und das Bewertungsverfahren durchlaufen.', k: 2, r: 0,
          feedback: 'Richtig: Neue KI-Dienste werden vor dem Einsatz fachlich und rechtlich bewertet.' },
        { text: 'Nur mit „anonymisierten" Beispieldaten testen, ohne jemanden zu informieren.', k: 1, r: 1,
          feedback: 'Anonymisierung ist anspruchsvoll, und ohne Freigabe entsteht Schatten-IT.' }
      ]
    },
    {
      id: 'SZ-005', typ: 'szenario', thema: 'allgemein', dummy: true,
      tags: ['regeln', 'datenschutz', 'personal'],
      titel: 'Bewerbungen auf Knopfdruck',
      text: 'Im Personalbereich soll ein öffentlicher KI-Dienst Bewerbungsunterlagen zusammenfassen, um Zeit zu sparen.',
      optionen: [
        { text: 'Gute Idee, das spart enorm viel Zeit.', k: 0, r: 2,
          feedback: 'Bewerbungsdaten sind personenbezogen. In einem öffentlichen Dienst haben sie nichts verloren.' },
        { text: 'Nur in einer freigegebenen Lösung und nach Abstimmung mit dem Datenschutz.', k: 2, r: 0,
          feedback: 'Richtig: Personenbezogene Daten nur in freigegebenen, datenschutzrechtlich geprüften Umgebungen.' },
        { text: 'Ich schwärze die Namen und lade den Rest hoch.', k: 1, r: 1,
          feedback: 'Auch ohne Namen sind Personen über Lebenslauf-Details oft identifizierbar.' }
      ]
    }
  );
})(globalThis);
