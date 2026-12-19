/* Content: Kollegen-Netzwerk. Fiktive Ansprechpartner – bitte durch echte Rollen/Kontakte der KMW ersetzen.
   tags: Themen-Tags von Fragen/Szenarien, bei denen die Person hilft und über die man sie kennenlernt. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.KONTAKTE = {
    dana:  { name: 'Dana',  rolle: 'Datenschutz', icon: '🔒', shirt: '#2e6fb5', hair: '#3a2418', long: true,
             tags: ['datenschutz', 'personal', 'recht'], zitat: 'Personenbezogene Daten? Lass uns kurz drüberschauen.' },
    ivo:   { name: 'Ivo',   rolle: 'Informationssicherheit', icon: '🛡️', shirt: '#2c3e50', hair: '#1e1410',
             tags: ['sicherheit', 'shadow-ai', 'beschaffung', 'regeln'], zitat: 'Lieber einmal zu viel melden als einmal zu wenig.' },
    kemal: { name: 'Kemal', rolle: 'Business-IT', icon: '💻', shirt: '#27ae60', hair: '#2b1d14', glasses: true,
             tags: ['tools', 'entwicklung', 'architektur', 'dokumente', 'prozess', 'organisation'], zitat: 'Neue Software, neuer Laptop, Schnittstelle zu SAP? Ich kümmere mich darum.' },
    mike:  { name: 'Mike',  rolle: 'KAI-Team (KI-Kompetenzteam)', icon: '🤖', shirt: '#f08a24', hair: '#7a4a28',
             tags: ['llm', 'rag', 'ml', 'grundlagen', 'anwendung', 'energie', 'qualitaet', 'innovation', 'wissen', 'predictive-maintenance', 'human-in-the-loop', 'governance', 'strategie', 'lernen'],
             zitat: 'Welches Modell, welche Daten, welcher Zweck? Dann reden wir.' }
  };
})(globalThis);
