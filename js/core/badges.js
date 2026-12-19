/* Kai unterwegs – Abzeichen (über mehrere Spiele, nur lokal im Browser gespeichert, keine Übertragung).
   DOM-frei: der Speicher wird übergeben (Browser: localStorage, Tests: Objekt im Speicher). */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});
  const KEY = 'kaiunterwegs.badges.v1';

  const ALL_PROJECTS = ['bhkw', 'motorenkraftwerk', 'batteriespeicher', 'green-rocks', 'grosswaermepumpe', 'campus'];
  const ALL_TRACKS = ['ausbildung', 'studium', 'experte', 'fuehrung', 'infra', 'digital'];

  /** check(p, game, hist): game = {rounds, score}; hist = gesammelte Daten aller Spiele inkl. diesem. */
  const LIST = [
    { id: 'erster', icon: '🏡', titel: 'Erster Feierabend', text: 'Ein Spiel bis in den Ruhestand gespielt.', check: () => true },
    { id: 'weste', icon: '🤍', titel: 'Weiße Weste', text: 'Mit höchstens 2 Risiko in den Ruhestand gegangen.', check: p => p.r <= 2 },
    { id: 'durchmarsch', icon: '🚩', titel: 'Durchmarsch', text: 'Alle Meilensteine im ersten Versuch bestanden.', check: p => p.gateFails === 0 && p.gatesPassed.length >= 4 },
    { id: 'wissen', icon: '💡', titel: 'Wissensprofi', text: 'Mindestens 80 % der Fragen richtig (ab 15 Fragen).', check: p => p.answered >= 15 && p.correct / p.answered >= 0.8 },
    { id: 'bestform', icon: '🏆', titel: 'Bestform', text: 'Eine Wertung von 30 oder mehr erreicht.', check: (p, g) => g.score >= 30 },
    { id: 'zuegig', icon: '⚡', titel: 'Zügig in Rente', text: 'In höchstens 16 Runden im Ruhestand.', check: (p, g) => g.rounds <= 16 },
    { id: 'portfolio', icon: '🏗️', titel: 'Portfolio komplett', text: 'Alle drei Projekte des eigenen Projektzweigs abgeschlossen.', check: p => { const bp = FA.engine.branchProjects(p); return bp.length > 0 && bp.every(id => p.projects.includes(id)); } },
    { id: 'investor', icon: '💰', titel: 'Investor', text: 'Zwei Weiterbildungen in der Kompetenz-Börse gekauft.', check: p => Object.keys(p.perks || {}).length >= 2 },
    { id: 'abgesichert', icon: '🛡️', titel: 'Gut beraten', text: 'Der Mentor hat Risiko abgefangen.', check: p => (p.absorbed || 0) > 0 },
    { id: 'praxis-theorie', icon: '🎓', titel: 'Praxis & Theorie', text: 'Ausbildung und Studium je einmal gespielt.', check: (p, g, h) => ['ausbildung', 'studium'].every(t => h.tracks.includes(t)) },
    { id: 'fach-fuehrung', icon: '👔', titel: 'Fach & Führung', text: 'Fachlaufbahn und Teamleitung je einmal gespielt.', check: (p, g, h) => ['experte', 'fuehrung'].every(t => h.tracks.includes(t)) },
    { id: 'allrounder', icon: '🌟', titel: 'Allrounder', text: 'Alle sechs Laufbahn-Profile gespielt.', check: (p, g, h) => ALL_TRACKS.every(t => h.tracks.includes(t)) },
    { id: 'vernetzt', icon: '🤝', titel: 'Gut vernetzt', text: 'Alle sechs Kontakte im Kollegen-Netzwerk kennengelernt.', check: p => (p.contacts || []).length >= Object.keys(FA.KONTAKTE || {}).length && (p.contacts || []).length > 0 },
    { id: 'weitblick', icon: '🔭', titel: 'Weitblick', text: 'Zwei positive Spätfolgen eigener Entscheidungen erlebt.', check: p => (p.folgenDone || []).filter(id => /^SF-1/.test(id)).length >= 2 },
    { id: 'lebensabende', icon: '🌅', titel: 'Vier Lebensabende', text: 'Alle vier Ruhestands-Enden erlebt (über mehrere Spiele).', check: (p, g, h) => ['garten', 'mentor', 'reise', 'botschafter'].every(e => (h.endings || []).includes(e)) },
    { id: 'bauherr', icon: '🏭', titel: 'Bauherr der Aue', text: 'Alle sechs KMW-Projekte abgeschlossen (über mehrere Spiele).', check: (p, g, h) => ALL_PROJECTS.every(id => h.projects.includes(id)) }
  ];

  function memoryStore() { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); } }; }
  function browserStore() {
    try { const ls = root.localStorage; const t = '__fa_test'; ls.setItem(t, '1'); ls.removeItem(t); return ls; } catch (e) { return memoryStore(); }
  }

  function load(store) {
    try {
      const d = JSON.parse((store || browserStore()).getItem(KEY) || 'null');
      if (d && d.unlocked) return { unlocked: d.unlocked, tracks: d.tracks || [], projects: d.projects || [], endings: d.endings || [], games: d.games || 0, best: d.best == null ? null : d.best };
    } catch (e) { /* defekter Speicher: neu beginnen */ }
    return { unlocked: {}, tracks: [], projects: [], endings: [], games: 0, best: null };
  }
  function save(data, store) { try { (store || browserStore()).setItem(KEY, JSON.stringify(data)); } catch (e) { /* Speicher voll oder gesperrt */ } }

  /** Wertet ein beendetes Spiel aus, speichert und liefert neu freigeschaltete Abzeichen. */
  function evaluate(p, game, store) {
    store = store || browserStore();
    const d = load(store);
    const uniq = a => Array.from(new Set(a));
    d.tracks = uniq(d.tracks.concat(Object.values(p.tracks || {})));
    d.projects = uniq(d.projects.concat(p.projects || []));
    d.endings = uniq(d.endings.concat(p.ending ? [p.ending] : []));
    d.games += 1;
    const newBest = d.best == null || game.score > d.best;
    if (newBest) d.best = game.score;
    const newly = [];
    LIST.forEach(b => {
      if (d.unlocked[b.id]) return;
      let ok = false;
      try { ok = !!b.check(p, game, d); } catch (e) { ok = false; }
      if (ok) { d.unlocked[b.id] = new Date().toISOString().slice(0, 10); newly.push(b); }
    });
    save(d, store);
    return { newly, data: d, newBest };
  }

  FA.badges = { LIST, KEY, load, save, evaluate, memoryStore };
})(globalThis);
