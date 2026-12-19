/* Content: Kollegen-Netzwerk. Fiktive Ansprechpartner – bitte durch echte Rollen/Kontakte der KMW ersetzen.
   tags:    Themen-Tags von Fragen/Szenarien, bei denen die Person hilft und über die man sie kennenlernt.
   bereich: Lebensphasen, in denen man die Person kennenlernen kann (ihr Abschnitt auf dem Spielplan).
   ort:     Lane und Position (0…1), an der die Person auf der Karte steht.
   schwelle: gute Antworten bis zum Kennenlernen (passendes Thema zählt 1, anderes 0,5; Standard 1).
             Gleicht unterschiedlich lange Abschnitte aus. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.KONTAKTE = {
    dana:  { name: 'Dana',  rolle: 'Datenschutz', icon: '🔒', shirt: '#2e6fb5', hair: '#3a2418', long: true,
             bereich: ['experte', 'fuehrung'], ort: { lane: 'L', fr: 0.55 }, schwelle: 0.5, treff: 'Fachlaufbahn und Teamleitung',
             tags: ['datenschutz', 'personal', 'recht', 'regeln', 'fuehrung', 'architektur'], zitat: 'Personenbezogene Daten? Lass uns kurz drüberschauen.' },
    ivo:   { name: 'Ivo',   rolle: 'Informationssicherheit', icon: '🛡️', shirt: '#2c3e50', hair: '#1e1410',
             bereich: ['ausbildung', 'studium'], ort: { lane: 'S', fr: 0.45 }, treff: 'Ausbildung und Studium',
             tags: ['sicherheit', 'shadow-ai', 'beschaffung', 'regeln'], zitat: 'Lieber einmal zu viel melden als einmal zu wenig.' },
    kemal: { name: 'Kemal', rolle: 'Business-IT', icon: '💻', shirt: '#27ae60', hair: '#2b1d14', glasses: true,
             bereich: ['festanstellung'], ort: { lane: 'F', fr: 0.4 }, treff: 'Festanstellung',
             tags: ['tools', 'entwicklung', 'architektur', 'dokumente', 'prozess', 'organisation'], zitat: 'Neue Software, neuer Laptop, Schnittstelle zu SAP? Ich kümmere mich darum.' },
    mike:  { name: 'Mike',  rolle: 'KAI-Team (KI-Kompetenzteam)', icon: '🤖', shirt: '#f08a24', hair: '#7a4a28',
             bereich: ['weiterbildung'], ort: { lane: 'W', fr: 0.6 }, schwelle: 2, treff: 'Weiterbildung',
             tags: ['llm', 'rag', 'ml', 'grundlagen', 'anwendung', 'energie', 'qualitaet', 'innovation', 'wissen', 'predictive-maintenance', 'human-in-the-loop', 'governance', 'strategie', 'lernen'],
             zitat: 'Welches Modell, welche Daten, welcher Zweck? Dann reden wir.' }
  };
})(globalThis);
