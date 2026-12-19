/* Content: Kollegen-Netzwerk. Fiktive Ansprechpartner – bitte durch echte Rollen/Kontakte der KMW ersetzen.
   tags: Themen-Tags von Fragen/Szenarien, bei denen die Person hilft und über die man sie kennenlernt. */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  FA.KONTAKTE = {
    dana:  { name: 'Dana',  rolle: 'Datenschutz', icon: '🔒', shirt: '#2e6fb5', hair: '#3a2418', long: true,
             tags: ['datenschutz', 'personal'], zitat: 'Personenbezogene Daten? Lass uns kurz drüberschauen.' },
    ivo:   { name: 'Ivo',   rolle: 'Informationssicherheit', icon: '🛡️', shirt: '#2c3e50', hair: '#1e1410',
             tags: ['sicherheit', 'shadow-ai', 'beschaffung'], zitat: 'Lieber einmal zu viel melden als einmal zu wenig.' },
    kemal: { name: 'Kemal', rolle: 'KI-Team der Business-IT', icon: '🤖', shirt: '#27ae60', hair: '#2b1d14', glasses: true,
             tags: ['llm', 'rag', 'architektur', 'ml', 'tools', 'entwicklung', 'grundlagen', 'anwendung'], zitat: 'Welches Modell, welche Daten, welcher Zweck? Dann reden wir.' },
    bea:   { name: 'Bea',   rolle: 'Betriebsrat', icon: '🤝', shirt: '#8e44ad', hair: '#c0703a', long: true,
             tags: ['fuehrung', 'organisation', 'lernen'], zitat: 'Gute Regeln entstehen gemeinsam.' },
    ruth:  { name: 'Ruth',  rolle: 'Recht & Compliance', icon: '⚖️', shirt: '#7f1d1d', hair: '#8a8f96', long: true, glasses: true,
             tags: ['recht', 'regeln', 'governance', 'strategie'], zitat: 'Erst die Pflichten klären, dann loslegen.' },
    nico:  { name: 'Nico',  rolle: 'Netzleitstelle', icon: '⚡', shirt: '#f08a24', hair: '#7a4a28',
             tags: ['energie', 'qualitaet', 'prozess', 'innovation', 'wissen', 'predictive-maintenance', 'human-in-the-loop', 'dokumente'], zitat: 'Am Ende zählt, dass das Netz stabil bleibt.' }
  };
})(globalThis);
