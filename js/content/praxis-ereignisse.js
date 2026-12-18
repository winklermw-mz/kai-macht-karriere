/* Content: Praxisaufgaben (Selbsteinschätzung per Checkliste) und Ereigniskarten (Zufall).
   Praxis: Punkte = Anteil erfüllter Checklistenpunkte (max. 2 Kompetenz).
   Ereignis: effekt {k: Kompetenz, r: Risiko, move: Felder vor/zurück, skip: Züge aussetzen}. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.content = FA.content || [];

  FA.content.push(
    /* ---------- Praxis ---------- */
    {
      id: 'PX-001', typ: 'praxis', thema: 'allgemein', dummy: true,
      tags: ['prompting'],
      titel: 'Guter Prompt für die Schichtübergabe',
      aufgabe: 'Formuliere (auf Papier oder im Kopf) einen Prompt, der aus einem Wartungsbericht eine Zusammenfassung für die Schichtübergabe erzeugt.',
      checkliste: [
        'Ich habe Rolle und Zielgruppe genannt',
        'Ich habe Format und Länge vorgegeben',
        'Ich habe Kontext geliefert – ohne vertrauliche Daten in ein nicht freigegebenes Tool zu geben',
        'Ich habe festgelegt, woran ich ein gutes Ergebnis erkenne'
      ],
      hinweis: 'Gute Prompts nennen Rolle, Aufgabe, Kontext, Format und Prüfkriterium.'
    },
    {
      id: 'PX-002', typ: 'praxis', thema: 'allgemein', dummy: true,
      tags: ['qualitaet'],
      titel: 'KI-Antwort prüfen',
      aufgabe: 'Eine KI nennt dir Grenzwerte und eine Quelle für eine Anlage. Wie prüfst du die Antwort, bevor du sie weiterverwendest?',
      checkliste: [
        'Quelle öffnen und die Aussage dort nachlesen',
        'Zahlen und Einheiten selbst nachrechnen oder gegenprüfen',
        'Gegenprobe über einen zweiten, unabhängigen Weg',
        'Unsicherheiten und Annahmen im Ergebnis kenntlich machen'
      ],
      hinweis: 'Je höher die Folgen eines Fehlers, desto gründlicher die Prüfung.'
    },
    {
      id: 'PX-003', typ: 'praxis', thema: 'allgemein', dummy: true,
      tags: ['datenschutz', 'regeln'],
      titel: 'Die Datenampel',
      aufgabe: 'Ordne Informationen aus deinem Arbeitsalltag nach „öffentlich", „intern" und „vertraulich". Welche davon dürften in welche Art von Tool?',
      checkliste: [
        'Ich habe je ein Beispiel für öffentlich, intern und vertraulich gefunden',
        'Ich weiß, welche Stufe in extern gehostete Dienste darf',
        'Ich weiß, wo ich bei Unsicherheit nachfrage'
      ],
      hinweis: 'Im Zweifel nachfragen, bevor Daten ein Tool verlassen.'
    },

    /* ---------- Ereignisse ---------- */
    { id: 'EV-001', typ: 'ereignis', dummy: false, tags: ['bonus'],
      titel: 'Update spart Zeit',
      text: 'Ein neues Update automatisiert deine Protokollerstellung. Du nutzt die gewonnene Zeit zum Lernen.',
      effekt: { k: 1 } },
    { id: 'EV-002', typ: 'ereignis', dummy: false, tags: ['malus'],
      titel: 'Schatten-KI entdeckt',
      text: 'In deinem Team nutzt jemand einen privaten KI-Account für Dienstliches. Das Risiko liegt jetzt auch bei dir.',
      effekt: { r: 1 } },
    { id: 'EV-003', typ: 'ereignis', dummy: false, tags: ['bonus'],
      titel: 'KI-Workshop besucht',
      text: 'Du nimmst an einem internen KI-Workshop teil und nimmst viel mit.',
      effekt: { k: 2 } },
    { id: 'EV-004', typ: 'ereignis', dummy: false, tags: ['malus', 'sicherheit'],
      titel: 'Täuschend echte Phishing-Mail',
      text: 'Fehlerfrei, persönlich, mit echtem Projektnamen: Eine Mail bittet dich, dich „neu anzumelden".',
      wahl: [
        { text: 'Nicht klicken und über den Melde-Button an die IT-Sicherheit weiterleiten', effekt: { k: 1 }, feedback: 'Richtig. KI macht Phishing überzeugender – melden schützt alle.' },
        { text: 'Link öffnen und Zugangsdaten eingeben', effekt: { r: 2 }, feedback: 'Zugangsdaten abgegriffen: +2 Risiko.' },
        { text: 'Löschen, ohne es zu melden', effekt: {}, feedback: 'Du bist sicher, die Kolleginnen und Kollegen vielleicht nicht.' }] },
    { id: 'EV-005', typ: 'ereignis', dummy: false, tags: ['aussetzen'],
      titel: 'Rechenzentrum offline',
      text: 'Ein Ausfall legt deine Anwendungen lahm. Du nutzt die Zeit für eine Kaffeepause und setzt eine Runde aus.',
      effekt: { skip: 1 } },
    { id: 'EV-006', typ: 'ereignis', dummy: false, tags: ['vor'],
      titel: 'Pilotprojekt freigegeben',
      text: 'Dein Pilotprojekt bekommt grünes Licht. Ab geht es mit Rückenwind.',
      effekt: { move: 2 } },
    { id: 'EV-007', typ: 'ereignis', dummy: false, tags: ['zurueck'],
      titel: 'Neue Richtlinie',
      text: 'Eine neue Richtlinie erfordert Einarbeitung und Abstimmung. Du gehst ein Stück zurück.',
      effekt: { move: -2 } },
    { id: 'EV-008', typ: 'ereignis', dummy: false, tags: ['bonus', 'vor'],
      titel: 'Kollege hilft aus',
      text: 'Ein Kollege erklärt dir einen Prompt-Trick, der dir viel Arbeit spart.',
      effekt: { k: 1, move: 1 } }
  );
})(globalThis);
