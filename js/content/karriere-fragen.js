/* Content: phasenspezifische Fragen und Praxisaufgaben für die KMW-Karriere.
   phase: ausbildung | studium | festanstellung | experte | fuehrung | ruhestand
   Karten ohne phase (oder 'alle') gelten in jeder Lebensphase. dummy:true = Platzhalter. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.content = FA.content || [];

  FA.content.push(
    { id: 'KF-001', typ: 'frage', thema: 'allgemein', phase: 'ausbildung', schwierigkeit: 1, dummy: false, tags: ['grundlagen', 'lernen'],
      text: 'Du nutzt ein KI-Tool, um dein Berichtsheft zu formulieren. Was ist wichtig?',
      optionen: ['Du übernimmst den Text ungeprüft, die KI weiß es besser', 'Der Inhalt muss deine eigene Tätigkeit korrekt wiedergeben, die KI hilft nur beim Formulieren', 'Die KI darf sich Tätigkeiten ausdenken, wenn sie plausibel klingen', 'Du lässt die KI auch Betriebsdetails aus dem Intranet verarbeiten'],
      korrekt: 1, erklaerung: 'Nachweise müssen wahr sein. KI darf formulieren helfen, aber keine Tätigkeiten erfinden, und vertrauliche Betriebsdetails gehören nicht in öffentliche Tools.' },
    { id: 'KF-002', typ: 'frage', thema: 'allgemein', phase: 'ausbildung', schwierigkeit: 1, dummy: false, tags: ['ml', 'anwendung', 'energie'],
      text: 'Ein Sensor an einem Motor misst Temperatur und Vibration. Wofür kann maschinelles Lernen hier genutzt werden?',
      optionen: ['Um Abweichungen vom Normalverhalten frühzeitig zu erkennen (Anomalieerkennung)', 'Um den Motor ohne Wartung zu betreiben', 'Um Sensordaten zu verschlüsseln', 'Um die Drehzahl zu erhöhen'],
      korrekt: 0, erklaerung: 'Gelernte Normalmuster ermöglichen Frühwarnungen, bevor ein Ausfall eintritt. Die Entscheidung über Maßnahmen bleibt bei Fachleuten.' },
    { id: 'KF-003', typ: 'frage', thema: 'allgemein', phase: 'studium', schwierigkeit: 2, dummy: false, tags: ['qualitaet', 'llm'],
      text: 'Ein Sprachmodell nennt dir für deine Abschlussarbeit eine passende Quelle samt Autor und Jahr. Was tust du?',
      optionen: ['Ich zitiere sie, sie klingt seriös', 'Ich prüfe, ob die Quelle wirklich existiert und die Aussage stützt', 'Ich frage das Modell, ob es sicher ist, und glaube der Antwort', 'Ich ändere den Autor, damit es nicht auffällt'],
      korrekt: 1, erklaerung: 'Sprachmodelle erfinden gelegentlich plausible, aber nicht existierende Quellenangaben. Quellen immer im Original prüfen.' },
    { id: 'KF-004', typ: 'frage', thema: 'allgemein', phase: 'studium', schwierigkeit: 2, dummy: false, tags: ['ml', 'grundlagen'],
      text: 'Dein Modell erreicht auf den Trainingsdaten 99 %, auf neuen Daten nur 70 %. Was liegt am ehesten vor?',
      optionen: ['Underfitting, das Modell ist zu simpel', 'Overfitting, das Modell hat die Trainingsdaten zu stark angepasst', 'Ein Hardwarefehler', 'Das Modell ist perfekt, die neuen Daten sind falsch'],
      korrekt: 1, erklaerung: 'Große Lücke zwischen Training und neuen Daten ist das klassische Zeichen für Overfitting. Gegenmittel: mehr Daten, Regularisierung, einfachere Modelle.' },
    { id: 'KF-005', typ: 'frage', thema: 'allgemein', phase: 'festanstellung', schwierigkeit: 1, dummy: false, tags: ['regeln', 'datenschutz', 'shadow-ai'],
      text: 'Was ist „Schatten-KI" (Shadow AI)?',
      optionen: ['Eine KI, die nur nachts läuft', 'Die Nutzung nicht freigegebener KI-Tools für dienstliche Aufgaben', 'Ein besonders dunkles Farbschema für KI-Oberflächen', 'Ein Backup-System für KI-Modelle'],
      korrekt: 1, erklaerung: 'Nicht freigegebene Tools umgehen Datenschutz, Sicherheit und Lizenzprüfung. Das Risiko trägt das Unternehmen, oft unbemerkt.' },
    { id: 'KF-006', typ: 'frage', thema: 'allgemein', phase: 'festanstellung', schwierigkeit: 2, dummy: false, tags: ['qualitaet', 'llm'],
      text: 'Du lässt eine KI eine Wartungsanleitung zusammenfassen. Welches Risiko ist besonders relevant?',
      optionen: ['Die Zusammenfassung ist immer zu lang', 'Sicherheitsrelevante Hinweise können verkürzt oder weggelassen werden', 'Die KI verbraucht dabei den Strom des Arbeitsplatzes', 'Es gibt kein Risiko, Zusammenfassen ist trivial'],
      korrekt: 1, erklaerung: 'Gerade Warnhinweise und Ausnahmen gehen beim Verdichten verloren. Bei sicherheitsrelevanten Inhalten immer das Original prüfen.' },
    { id: 'KF-007', typ: 'frage', thema: 'allgemein', phase: 'experte', schwierigkeit: 3, dummy: false, tags: ['rag', 'architektur'],
      text: 'Ein RAG-System soll Betriebshandbücher durchsuchen. Welche Entscheidung beeinflusst die Antwortqualität am stärksten?',
      optionen: ['Die Farbe der Benutzeroberfläche', 'Wie gut Dokumente zerlegt (Chunking) und relevante Stellen gefunden (Retrieval) werden', 'Die Länge des Firmennamens', 'Die Tageszeit der Abfrage'],
      korrekt: 1, erklaerung: 'Findet das Retrieval die falschen Passagen, kann auch das beste Modell nur falsche Antworten begründen.' },
    { id: 'KF-008', typ: 'frage', thema: 'allgemein', phase: 'experte', schwierigkeit: 3, dummy: false, tags: ['ml', 'architektur', 'energie'],
      text: 'Eine Prognose für Einspeisung (Wind/PV) war im Training sehr gut, im Betrieb wird sie schlechter. Was ist eine mögliche Ursache?',
      optionen: ['Concept Drift: Die Realität (Wetter, Anlagen, Verhalten) hat sich gegenüber den Trainingsdaten verändert', 'Die Prognose ist zu schnell', 'Das Modell wird durch Nutzung automatisch schlechter, weil es „müde" wird', 'Es gibt dafür keine Erklärung'],
      korrekt: 0, erklaerung: 'Modelle altern, wenn sich die Datenlage ändert. Deshalb gehören Monitoring und regelmäßiges Nachtrainieren zum Betrieb.' },
    { id: 'KF-009', typ: 'frage', thema: 'allgemein', phase: 'fuehrung', schwierigkeit: 2, dummy: false, tags: ['regeln', 'recht', 'fuehrung'],
      text: 'Dein Team soll ein KI-System nutzen, das Leistung oder Verhalten auswerten könnte. Was ist zu beachten?',
      optionen: ['Nichts, Führungskräfte entscheiden allein', 'Der Betriebsrat hat bei technischen Einrichtungen zur Leistungs- und Verhaltenskontrolle Mitbestimmungsrechte', 'Nur der Datenschutzbeauftragte ist zuständig, der Betriebsrat nie', 'Die Einführung ist nur bei mehr als 1.000 Beschäftigten regelungsbedürftig'],
      korrekt: 1, erklaerung: 'Nach Betriebsverfassungsgesetz (u. a. § 87 Abs. 1 Nr. 6) wird der Betriebsrat früh eingebunden. Das schafft Akzeptanz und Rechtssicherheit.' },
    { id: 'KF-010', typ: 'frage', thema: 'allgemein', phase: 'fuehrung', schwierigkeit: 2, dummy: false, tags: ['fuehrung', 'qualitaet'],
      text: 'Was bedeutet „Human in the Loop" in der Praxis?',
      optionen: ['Ein Mensch prüft und verantwortet relevante KI-Entscheidungen, bevor sie wirksam werden', 'Die KI arbeitet vollständig ohne Menschen', 'Der Mensch gibt der KI nur Befehle in Schleifenform', 'Mitarbeitende werden durch KI ersetzt'],
      korrekt: 0, erklaerung: 'Gerade bei Entscheidungen mit Folgen für Menschen, Sicherheit oder Geld sollte ein Mensch urteilsfähig im Prozess bleiben.' },
    { id: 'KF-011', typ: 'frage', thema: 'strategie', phase: 'fuehrung', schwierigkeit: 1, dummy: true, tags: ['fuehrung', 'organisation'],
      text: 'Platzhalter: Wie unterstützt du als Teamleitung die KI-Kompetenz deines Teams?',
      optionen: ['Gar nicht, das ist Privatsache', 'Zeit für Lernangebote einplanen und Regeln im Team verständlich machen', 'KI-Nutzung grundsätzlich verbieten', 'Nur die Jüngsten dürfen KI nutzen'],
      korrekt: 1, erklaerung: 'Beispieltext. Hier kommen die echten Erwartungen der KMW an Führungskräfte hinein.', quelle: 'Platzhalter' },
    { id: 'KF-012', typ: 'frage', thema: 'allgemein', phase: 'ruhestand', schwierigkeit: 2, dummy: false, tags: ['rag', 'wissen'],
      text: 'Eine erfahrene Kollegin geht in den Ruhestand. Wie lässt sich ihr Erfahrungswissen mit KI sinnvoll sichern?',
      optionen: ['Gar nicht, Erfahrungswissen lässt sich nie festhalten', 'Durch strukturierte Dokumentation und Gespräche, die in eine durchsuchbare, geprüfte Wissensbasis (z. B. per RAG) einfließen', 'Indem alle E-Mails ungeprüft an einen öffentlichen Chatbot gesendet werden', 'Indem man ihr Gedächtnis später „nachtrainiert"'],
      korrekt: 1, erklaerung: 'Wissenssicherung braucht kuratierte Quellen und Freigabe. Erst dann lohnt sich die Anbindung an eine KI-Suche.' },

    { id: 'KP-001', typ: 'praxis', thema: 'allgemein', phase: 'ausbildung', dummy: true, tags: ['lernen', 'qualitaet'],
      titel: 'KI als Lernhilfe', aufgabe: 'Du lernst für die Abschlussprüfung. Plane, wie du ein KI-Tool sinnvoll einsetzt.',
      checkliste: ['Ich lasse mir Prüfungsfragen stellen und beantworte sie zuerst selbst', 'Ich prüfe Erklärungen im Lehrbuch oder Skript nach', 'Ich gebe keine vertraulichen Betriebsdaten ein', 'Ich frage nach Gegenbeispielen, statt nur Zusammenfassungen zu lesen'],
      hinweis: 'KI ist ein guter Übungspartner, solange du selbst denkst und die Inhalte gegenprüfst.' },
    { id: 'KP-002', typ: 'praxis', thema: 'allgemein', phase: 'fuehrung', dummy: true, tags: ['fuehrung', 'regeln'],
      titel: 'Teamregeln für KI', aufgabe: 'Als Teamleitung stellst du dem Team eine kurze Orientierung zur KI-Nutzung zusammen.',
      checkliste: ['Freigegebene Tools sind benannt', 'Datenklassen (öffentlich, intern, vertraulich) sind erklärt', 'Es gibt eine Regel für die Prüfung von KI-Ergebnissen', 'Es ist klar, wohin man sich bei Fragen wendet'],
      hinweis: 'Weniger ist mehr: Eine Seite, die jeder wirklich liest, schlägt ein 40-seitiges Regelwerk.' }
  );
})(globalThis);
