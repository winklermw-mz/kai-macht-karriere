/* Content: Fragen zur KI-Strategie der KMW (thema: 'strategie').
   ACHTUNG: Alles hier ist PLATZHALTER (dummy:true) und inhaltlich NICHT abgestimmt.
   Die echten Regeln, Entwicklungsschritte und Ansprechpartner werden von den Fachleuten
   eingepflegt. Das UI zeigt Dummy-Karten mit dem Badge „Platzhalter". */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.content = FA.content || [];

  FA.content.push(
    {
      id: 'ST-001', typ: 'frage', thema: 'strategie', schwierigkeit: 1, dummy: true,
      tags: ['entwicklung'],
      text: 'Platzhalter: In welchen Entwicklungsschritten wird KI bei KMW eingeführt?',
      optionen: [
        'Pilotieren → Bewerten → Skalieren → Regelbetrieb',
        'Sofort flächendeckend einführen und später nachsteuern',
        'Nur Einzelprojekte ohne gemeinsame Bewertung',
        'Einführung erst nach vollständiger Regulierung'
      ],
      korrekt: 0,
      erklaerung: 'Beispieltext. Hier kommt der tatsächliche Stufenplan der KI-Strategie hinein.',
      quelle: 'Platzhalter'
    },
    {
      id: 'ST-002', typ: 'frage', thema: 'strategie', schwierigkeit: 1, dummy: true,
      tags: ['regeln', 'datenschutz'],
      text: 'Platzhalter: Welche Informationen dürfen in extern gehostete KI-Dienste eingegeben werden?',
      optionen: [
        'Alles, solange der Dienst kostenlos ist',
        'Nur Informationen, die als öffentlich bzw. freigegeben klassifiziert sind',
        'Alles außer Passwörtern',
        'Alles, wenn der Chatverlauf danach gelöscht wird'
      ],
      korrekt: 1,
      erklaerung: 'Beispieltext. Hier kommt die tatsächliche Regel inklusive Klassifizierungsschema hinein.',
      quelle: 'Platzhalter'
    },
    {
      id: 'ST-003', typ: 'frage', thema: 'strategie', schwierigkeit: 1, dummy: true,
      tags: ['regeln', 'tools'],
      text: 'Platzhalter: Welche KI-Tools dürfen Mitarbeitende dienstlich nutzen?',
      optionen: [
        'Jedes Tool, das im Internet gut bewertet ist',
        'Nur die in der Freigabeliste der IT geführten Tools',
        'Nur Tools, die privat bezahlt werden',
        'Keine – KI ist grundsätzlich untersagt'
      ],
      korrekt: 1,
      erklaerung: 'Beispieltext. Hier kommen Name und Fundstelle der echten Freigabeliste hinein.',
      quelle: 'Platzhalter'
    },
    {
      id: 'ST-004', typ: 'frage', thema: 'strategie', schwierigkeit: 1, dummy: true,
      tags: ['organisation'],
      text: 'Platzhalter: Wer ist erste Anlaufstelle bei Fragen zu KI-Tools und KI-Regeln?',
      optionen: [
        'Die zentrale KI-Anlaufstelle in der Business-IT',
        'Der Pförtner',
        'Der Anbieter des jeweiligen Tools',
        'Niemand, jede Abteilung entscheidet allein'
      ],
      korrekt: 0,
      erklaerung: 'Beispieltext. Hier kommen die echten Ansprechpartner und Kontaktwege hinein.',
      quelle: 'Platzhalter'
    },
    {
      id: 'ST-005', typ: 'frage', thema: 'strategie', schwierigkeit: 2, dummy: true,
      tags: ['entwicklung', 'prozess'],
      text: 'Platzhalter: Wie wird ein neuer KI-Anwendungsfall bewertet?',
      optionen: [
        'Nach Bauchgefühl der Abteilungsleitung',
        'Nach dem Prinzip „Wer zuerst kommt, mahlt zuerst"',
        'Anhand von Nutzen, Machbarkeit und Risiko in einem einheitlichen Bewertungsverfahren',
        'Gar nicht, Hauptsache es läuft'
      ],
      korrekt: 2,
      erklaerung: 'Beispieltext. Hier kommen Kriterien und Ablauf des echten Bewertungsverfahrens hinein.',
      quelle: 'Platzhalter'
    },
    {
      id: 'ST-006', typ: 'frage', thema: 'strategie', schwierigkeit: 2, dummy: true,
      tags: ['regeln', 'qualitaet'],
      text: 'Platzhalter: Wie werden KI-Ergebnisse in der Kundenkommunikation behandelt?',
      optionen: [
        'Sie werden automatisch und ungeprüft versendet',
        'Sie werden nur bei Beschwerden geprüft',
        'Sie dürfen nie verwendet werden',
        'Sie werden vor dem Versand von einem Menschen geprüft (Human in the Loop)'
      ],
      korrekt: 3,
      erklaerung: 'Beispieltext. Hier kommt die tatsächliche Regel zur Freigabe von KI-erzeugten Inhalten hinein.',
      quelle: 'Platzhalter'
    },
    {
      id: 'ST-007', typ: 'frage', thema: 'strategie', schwierigkeit: 2, dummy: true,
      tags: ['architektur'],
      text: 'Platzhalter: Wo werden KI-Anwendungen mit sensiblen Betriebsdaten bevorzugt betrieben?',
      optionen: [
        'In der kontrollierten Unternehmensumgebung (z. B. On-Premises)',
        'Bei dem Anbieter mit dem günstigsten Preis',
        'Auf privaten Laptops der Entwickler',
        'Überall, der Ort spielt keine Rolle'
      ],
      korrekt: 0,
      erklaerung: 'Beispieltext. Hier kommen die echten Vorgaben zu Betriebsmodellen (lokal/Cloud) hinein.',
      quelle: 'Platzhalter'
    },
    {
      id: 'ST-008', typ: 'frage', thema: 'strategie', schwierigkeit: 1, dummy: true,
      tags: ['organisation', 'innovation'],
      text: 'Platzhalter: Wie können Mitarbeitende eigene KI-Ideen einbringen?',
      optionen: [
        'Gar nicht, KI-Ideen kommen nur von außen',
        'Über das Ideenverfahren des Innovationsmanagements',
        'Indem sie selbst ein Tool einkaufen',
        'Per Zuruf bei der nächsten Betriebsfeier'
      ],
      korrekt: 1,
      erklaerung: 'Beispieltext. Hier kommen der echte Einreichungsweg und die Erreichbarkeit hinein.',
      quelle: 'Platzhalter'
    }
  );
})(globalThis);
