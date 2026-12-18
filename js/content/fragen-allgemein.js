/* Content: Fragen zu KI im Allgemeinen (thema: 'allgemein').
   Schema siehe README. Tag 'regeln' = gehört auch in den Pool von Meilenstein 2.
   dummy:false = inhaltlich allgemeingültig; trotzdem vor Livegang fachlich reviewen. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.content = FA.content || [];

  FA.content.push(
    {
      id: 'AW-001', typ: 'frage', thema: 'allgemein', schwierigkeit: 1, dummy: false,
      tags: ['grundlagen', 'llm'],
      text: 'Was versteht man bei Sprachmodellen unter einer „Halluzination"?',
      optionen: [
        'Das Modell schaltet sich bei Überlastung selbst ab',
        'Das Modell erzeugt plausibel klingende, aber erfundene oder falsche Inhalte',
        'Das Modell erkennt Bilder falsch',
        'Das Modell speichert Eingaben dauerhaft'
      ],
      korrekt: 1,
      erklaerung: 'Sprachmodelle erzeugen wahrscheinlich klingenden Text – nicht geprüfte Wahrheit. Deshalb müssen Fakten, Zahlen und Quellen immer kontrolliert werden.'
    },
    {
      id: 'AW-002', typ: 'frage', thema: 'allgemein', schwierigkeit: 1, dummy: false,
      tags: ['grundlagen', 'llm'],
      text: 'Was ist ein „Token" im Zusammenhang mit Sprachmodellen?',
      optionen: [
        'Ein Zugangsschlüssel zur KI-Schnittstelle',
        'Ein Maß für die Rechenleistung eines Servers',
        'Ein Textbaustein (Wort oder Wortteil), in den das Modell Text zerlegt',
        'Eine Bewertungsnote für Antworten'
      ],
      korrekt: 2,
      erklaerung: 'Modelle verarbeiten Text in Tokens. Länge von Eingabe und Ausgabe sowie Kosten werden meist in Tokens gemessen.'
    },
    {
      id: 'AW-003', typ: 'frage', thema: 'allgemein', schwierigkeit: 1, dummy: false,
      tags: ['grundlagen', 'llm'],
      text: 'Wie erzeugt ein großes Sprachmodell (LLM) im Kern seine Antworten?',
      optionen: [
        'Es sagt Schritt für Schritt das wahrscheinlich nächste Token voraus',
        'Es sucht die passende Antwort in einer Datenbank mit Musterantworten',
        'Es führt eine Websuche durch und kopiert das beste Ergebnis',
        'Es löst die Frage mit festen Wenn-dann-Regeln'
      ],
      korrekt: 0,
      erklaerung: 'Ein LLM berechnet Wahrscheinlichkeiten für das nächste Token. Daraus entsteht flüssiger Text – aber kein Faktenabgleich.'
    },
    {
      id: 'AW-004', typ: 'frage', thema: 'allgemein', schwierigkeit: 2, dummy: false,
      tags: ['grundlagen', 'llm'],
      text: 'Was beschreibt das „Kontextfenster" eines Sprachmodells?',
      optionen: [
        'Den Zeitraum, aus dem die Trainingsdaten stammen',
        'Die maximale Textmenge (in Tokens), die das Modell pro Anfrage gleichzeitig berücksichtigen kann',
        'Die Anzahl der Nutzer, die gleichzeitig arbeiten können',
        'Den Bereich der Benutzeroberfläche, in dem Antworten erscheinen'
      ],
      korrekt: 1,
      erklaerung: 'Was nicht ins Kontextfenster passt, „sieht" das Modell nicht. Bei langen Dokumenten kann deshalb Wichtiges fehlen.'
    },
    {
      id: 'AW-005', typ: 'frage', thema: 'allgemein', schwierigkeit: 1, dummy: false,
      tags: ['grundlagen', 'llm'],
      text: 'Warum kennt ein Sprachmodell ohne Websuche aktuelle Ereignisse oft nicht?',
      optionen: [
        'Aktuelle Ereignisse sind urheberrechtlich geschützt',
        'Das Modell darf nach Feierabend keine Nachrichten lesen',
        'Das Modell vergisst nach jeder Frage alles',
        'Das Trainingswissen endet zu einem festen Zeitpunkt (Knowledge Cutoff)'
      ],
      korrekt: 3,
      erklaerung: 'Neuere Informationen müssen über Websuche oder angebundene Dokumente zugeführt werden.'
    },
    {
      id: 'AW-006', typ: 'frage', thema: 'allgemein', schwierigkeit: 2, dummy: false,
      tags: ['architektur', 'rag'],
      text: 'Wofür steht RAG (Retrieval-Augmented Generation)?',
      optionen: [
        'Das Modell wird komplett neu auf eigenen Daten trainiert',
        'Alle Eingaben werden automatisch anonymisiert',
        'Die Antwortzeit wird durch Zwischenspeicher verkürzt',
        'Passende Textstellen aus einer Wissensbasis werden vorab gesucht und dem Modell als Grundlage mitgegeben'
      ],
      korrekt: 3,
      erklaerung: 'RAG reduziert Halluzinationen und macht Antworten über Quellen nachvollziehbar – eliminiert sie aber nicht.'
    },
    {
      id: 'AW-007', typ: 'frage', thema: 'allgemein', schwierigkeit: 1, dummy: false,
      tags: ['anwendung', 'energie'],
      text: 'Was ist das Ziel von „Predictive Maintenance"?',
      optionen: [
        'Wartung anhand von Zustandsdaten und Prognosen planen statt nur nach starren Intervallen',
        'Anlagen vollständig ohne Personal betreiben',
        'Ersatzteile grundsätzlich auf Vorrat bestellen',
        'Störungen erst nach dem Ausfall analysieren'
      ],
      korrekt: 0,
      erklaerung: 'Typische Datenquellen sind Sensorwerte wie Temperatur, Vibration oder Strom. Ziel sind weniger Ausfälle und besser planbare Wartung.'
    },
    {
      id: 'AW-008', typ: 'frage', thema: 'allgemein', schwierigkeit: 2, dummy: false,
      tags: ['ml', 'grundlagen'],
      text: 'Was bedeutet „Overfitting" bei einem Machine-Learning-Modell?',
      optionen: [
        'Das Modell ist zu groß für den Arbeitsspeicher',
        'Das Modell lernt die Trainingsdaten „auswendig" und verallgemeinert schlecht auf neue Daten',
        'Das Modell wurde mit zu wenigen Parametern gebaut',
        'Das Modell liefert immer dieselbe Antwort'
      ],
      korrekt: 1,
      erklaerung: 'Ein überangepasstes Modell wirkt im Training sehr gut, versagt aber im Betrieb. Deshalb wird auf unabhängigen Testdaten geprüft.'
    },
    {
      id: 'AW-009', typ: 'frage', thema: 'allgemein', schwierigkeit: 2, dummy: false,
      tags: ['regeln', 'recht'],
      text: 'Was verlangt Art. 4 der EU-KI-Verordnung von Unternehmen, die KI einsetzen?',
      optionen: [
        'Jede KI-Anwendung muss vom Regulierer genehmigt werden',
        'Sie müssen für ein ausreichendes Maß an KI-Kompetenz ihrer Beschäftigten sorgen',
        'Sie müssen sämtliche Trainingsdaten veröffentlichen',
        'KI darf nur von der IT-Abteilung genutzt werden'
      ],
      korrekt: 1,
      erklaerung: 'Die Pflicht zur KI-Kompetenz gilt seit dem 2. Februar 2025. Genau dafür ist dieses Lernangebot da.',
      quelle: 'Verordnung (EU) 2024/1689, Art. 4'
    },
    {
      id: 'AW-010', typ: 'frage', thema: 'allgemein', schwierigkeit: 2, dummy: false,
      tags: ['regeln', 'sicherheit'],
      text: 'Was ist eine „Prompt Injection"?',
      optionen: [
        'In Texten, Mails oder Webseiten versteckte Anweisungen, die ein KI-System zu ungewolltem Verhalten bringen sollen',
        'Eine Technik, um Prompts schneller zu tippen',
        'Das automatische Einspielen von Sicherheitsupdates',
        'Ein Verfahren zur Verschlüsselung von Chatverläufen'
      ],
      korrekt: 0,
      erklaerung: 'Besonders heikel bei KI-Agenten, die Dokumente lesen oder Aktionen ausführen. Inhalte aus externen Quellen sind nie vertrauenswürdige Anweisungen.'
    },
    {
      id: 'AW-011', typ: 'frage', thema: 'allgemein', schwierigkeit: 1, dummy: false,
      tags: ['regeln', 'datenschutz'],
      text: 'Welche Informationen gehören grundsätzlich NICHT in einen öffentlichen KI-Chatbot?',
      optionen: [
        'Allgemeine Fachbegriffe aus dem Lexikon',
        'Vertrauliche Unternehmensdaten und personenbezogene Daten',
        'Ein selbst formulierter Beispieltext ohne Bezug zum Betrieb',
        'Fragen zur Rechtschreibung'
      ],
      korrekt: 1,
      erklaerung: 'Eingaben können beim Anbieter verarbeitet werden. Vertrauliches und Personenbezogenes gehört nur in freigegebene Lösungen.'
    },
    {
      id: 'AW-012', typ: 'frage', thema: 'allgemein', schwierigkeit: 2, dummy: false,
      tags: ['ml', 'grundlagen'],
      text: 'Was kennzeichnet überwachtes Lernen (Supervised Learning)?',
      optionen: [
        'Ein Mensch überwacht jede einzelne Vorhersage im Betrieb',
        'Das Modell lernt ohne jede Vorgabe selbst Muster zu erkennen',
        'Das Modell lernt aus Beispielen mit bekannten Zielwerten (Labels)',
        'Das Modell wird nur nachts trainiert'
      ],
      korrekt: 2,
      erklaerung: 'Beispiel: Messreihen, die als „normal" oder „Störung" markiert sind. Ohne Labels spricht man von unüberwachtem Lernen.'
    }
  );
})(globalThis);
