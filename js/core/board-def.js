/* Kai unterwegs – Brettdefinition: Karriere bei der KMW als Graph mit organischem Pfad.
   Die Felder liegen gleichmäßig verteilt auf Catmull-Rom-Kurven (Koordinaten in einem 1600x1000-Raum).
   Abzweigungen: Start (Ausbildung | Studium), Probezeit-Meilenstein (Fachlaufbahn | Teamleitung),
   Projektphase (Infrastruktur | Digital & Wärme).
   Muster-Codes: w=Wissen t=KMW-Strategie z=Szenario p=Praxis e=Lebensereignis j=Projekt $=Zahltag .=Weg */
(function (root) {
  'use strict';
  const FA = (root.FA = root.FA || {});

  const TYPES = {
    start:     { label: 'Schulabschluss',  icon: '🎓' },
    wissen:    { label: 'Wissen',          icon: '💡' },
    strategie: { label: 'KMW-Strategie',   icon: '🎯' },
    szenario:  { label: 'Szenario',        icon: '⚖️' },
    praxis:    { label: 'Praxis',          icon: '⌨️' },
    ereignis:  { label: 'Lebensereignis',  icon: '🎲' },
    projekt:   { label: 'Projekt',         icon: '🏗️' },
    zahltag:   { label: 'Zahltag',         icon: '💶' },
    weg:       { label: 'Weg',             icon: '' },
    gate:      { label: 'Meilenstein',     icon: '🚩' },
    ziel:      { label: 'Feierabend',      icon: '🏡' }
  };
  const CODES = { w: 'wissen', t: 'strategie', z: 'szenario', p: 'praxis', e: 'ereignis', j: 'projekt', '$': 'zahltag', '.': 'weg' };

  const PHASES = {
    start:         { label: 'Schulabschluss', color: '#7aa6c9' },
    ausbildung:    { label: 'Ausbildung',     color: '#3f9d5a' },
    studium:       { label: 'Studium',        color: '#2f8f8f' },
    festanstellung:{ label: 'Festanstellung', color: '#2f6fdd' },
    experte:       { label: 'Fachlaufbahn',   color: '#7b45c9' },
    fuehrung:      { label: 'Teamleitung',    color: '#c2245f' },
    weiterbildung: { label: 'Weiterbildung',  color: '#0f9d8a' },
    projekt:       { label: 'Projekte',       color: '#b45309' },
    geschaeftsleitung: { label: 'Geschäftsleitung', color: '#5d4037' },
    ruhestand:     { label: 'Ruhestand',      color: '#c9a227' }
  };

  const tag = (c, t) => (c.tags || []).includes(t);

  /* Meilensteine (Pflicht-Stopp). Test-Pool über pick(). */
  const GATES = {
    m1:  { id: 'm1', szene: 'm1', titel: 'Meilenstein 1', untertitel: 'Abschlussprüfung',
           pick: c => c.thema === 'allgemein' && !tag(c, 'regeln') },
    m2:  { id: 'm2', szene: 'm2', titel: 'Meilenstein 2', untertitel: 'Festanstellung nach der Probezeit',
           pick: c => tag(c, 'regeln') },
    m3x: { id: 'm3', szene: 'm3x', titel: 'Meilenstein 3', untertitel: 'Karrieresprung zur Fachexpertin / zum Fachexperten',
           pick: c => c.phase === 'experte' || ['architektur', 'ml', 'rag'].some(t => tag(c, t)) },
    m3l: { id: 'm3', szene: 'm3l', titel: 'Meilenstein 3', untertitel: 'Karrieresprung zur Teamleitung',
           pick: c => c.phase === 'fuehrung' || c.thema === 'strategie' },
    m4:  { id: 'm4', szene: 'm4', titel: 'Meilenstein 4', untertitel: 'Wissensübergabe vor dem Ruhestand',
           pick: c => c.phase === 'ruhestand' || tag(c, 'wissen') || tag(c, 'regeln') }
  };

  /* ---------- Kurven ---------- */
  function curve(pts, steps) {
    const P = [pts[0]].concat(pts, [pts[pts.length - 1]]);
    const out = [];
    for (let i = 1; i < P.length - 2; i++) {
      const [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      for (let s = 0; s < steps; s++) {
        const t = s / steps, t2 = t * t, t3 = t2 * t;
        const f = k => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  /** n gleichmäßig (nach Bogenlänge) verteilte Punkte im Inneren der Polylinie. */
  function sample(poly, n) {
    const L = [0];
    for (let i = 1; i < poly.length; i++) L.push(L[i - 1] + Math.hypot(poly[i][0] - poly[i - 1][0], poly[i][1] - poly[i - 1][1]));
    const total = L[L.length - 1];
    const res = [];
    let j = 1;
    for (let k = 1; k <= n; k++) {
      const target = total * k / (n + 1);
      while (j < L.length - 1 && L[j] < target) j++;
      const u = (target - L[j - 1]) / ((L[j] - L[j - 1]) || 1);
      res.push([poly[j - 1][0] + (poly[j][0] - poly[j - 1][0]) * u, poly[j - 1][1] + (poly[j][1] - poly[j - 1][1]) * u]);
    }
    return res;
  }

  /* ---------- Graph aufbauen ---------- */
  const nodes = {};
  const roads = [];      // SVG-Pfade der Straßen
  const lanes = {};      // Name -> Knoten-IDs

  function addNode(id, x, y, key, phase, extra) {
    nodes[id] = Object.assign({ id, x: Math.round(x), y: Math.round(y), key, phase: phase || null, next: [], gate: null, fork: null, projektId: null },
      TYPES[key], { key }, extra || {});
    return nodes[id];
  }

  function lane(name, fromId, toId, ctrl, pattern, phase) {
    const a = nodes[fromId], b = nodes[toId];
    const poly = curve([[a.x, a.y]].concat(ctrl, [[b.x, b.y]]), 24);
    roads.push('M' + poly.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'));
    const pts = sample(poly, pattern.length);
    const ids = pts.map((p, i) => addNode(name + (i + 1), p[0], p[1], CODES[pattern[i]], phase).id);
    a.next.push(ids[0]);
    ids.forEach((id, i) => { nodes[id].next = [i < ids.length - 1 ? ids[i + 1] : toId]; });
    lanes[name] = ids;
    return ids;
  }

  addNode('start', 90, 900, 'start', 'start');
  addNode('g1', 700, 880, 'gate', null, { gate: GATES.m1 });
  addNode('g2', 110, 590, 'gate', 'festanstellung', { gate: GATES.m2 });
  addNode('gx', 640, 330, 'gate', 'experte', { gate: GATES.m3x });
  addNode('gl', 680, 460, 'gate', 'fuehrung', { gate: GATES.m3l });
  addNode('q', 740, 385, 'zahltag', null);
  addNode('w', 1110, 425, 'weg', 'weiterbildung');
  addNode('f3', 1380, 300, 'weg', 'projekt');
  addNode('m4', 560, 160, 'weg', null);
  addNode('g4', 215, 68, 'gate', 'ruhestand', { gate: GATES.m4 });
  addNode('ziel', 110, 110, 'ziel', 'ruhestand');

  lane('A', 'start', 'g1', [[260, 950], [480, 950]], 'wp.ezt$pwz', 'ausbildung');
  lane('S', 'start', 'g1', [[200, 830], [400, 770], [545, 780]], 'w.zwtpe$wzw', 'studium');
  lane('F', 'g1', 'g2', [[790, 800], [900, 700], [820, 620], [620, 640], [430, 610], [250, 640]], 'wt.ez$wptezw.t$z', 'festanstellung');
  lane('X', 'g2', 'gx', [[150, 470], [300, 385], [470, 345]], 'tpwze$tw', 'experte');
  lane('L', 'g2', 'gl', [[250, 540], [420, 500], [570, 480]], 'tzwpe$zt', 'fuehrung');
  // Nach Meilenstein 3 je ein Feld, dann münden beide Wege im Zahltag-Feld vor der Weiterbildung
  lane('XQ', 'gx', 'q', [[690, 335], [728, 352]], 'w', 'experte');
  lane('LQ', 'gl', 'q', [[706, 438], [718, 408]], 't', 'fuehrung');
  lane('W', 'q', 'w', [[790, 460], [890, 512], [1010, 520], [1090, 478]], 'tw.ez$pwtz', 'weiterbildung');
  lane('C', 'w', 'f3', [[1200, 420], [1300, 368]], 'we$tz', 'projekt');
  lane('P1', 'f3', 'm4', [[1480, 190], [1330, 105], [1080, 95], [820, 120]], 'zejw.tjp$zwejz', 'projekt');
  lane('P2', 'f3', 'm4', [[1290, 235], [1110, 245], [900, 255], [700, 220]], 'wje.zjt$pzw.ej', 'projekt');
  lane('R', 'm4', 'g4', [[450, 95], [330, 62]], 'tz$zte', 'geschaeftsleitung');
  // Zwischen M4 und dem Ruhestand: das Szenario „Der letzte Arbeitstag“
  lane('RZ', 'g4', 'ziel', [[165, 80]], 'z', 'ruhestand');
  nodes.RZ1.cardId = 'KS-020';

  /* Projektfelder: je Lane drei reale KMW-Vorhaben (siehe js/content/karriere-szenarien.js) */
  const PROJEKTE = { P1: ['bhkw', 'motorenkraftwerk', 'batteriespeicher'], P2: ['green-rocks', 'grosswaermepumpe', 'campus'] };
  Object.keys(PROJEKTE).forEach(name => {
    lanes[name].filter(id => nodes[id].key === 'projekt').forEach((id, i) => { nodes[id].projektId = PROJEKTE[name][i]; });
  });

  /* Abzweigungen (Reihenfolge der Optionen = Reihenfolge von next[]) */
  nodes.start.fork = { titel: 'Wie startest du bei der KMW?', options: [
    { label: 'Ausbildung', track: 'ausbildung', desc: 'Z. B. Elektroniker für Automatisierungstechnik, Industriemechaniker oder Industriekaufmann (3 bis 3,5 Jahre). Viel Praxis im Betrieb.' },
    { label: 'Studium mit Werkstudentenstelle', track: 'studium', desc: 'Studium in Vollzeit, parallel als Werkstudent bei der KMW (in Vorlesungszeiten max. 20 Std./Woche). Mehr Theorie und Wissen.' }] };
  nodes.g2.fork = { titel: 'Wie geht es nach der Probezeit weiter?', options: [
    { label: 'Fachlaufbahn', track: 'experte', desc: 'Du wirst Expertin oder Experte: Tiefe im Fach, Technik und Architektur.' },
    { label: 'Teamleitung', track: 'fuehrung', desc: 'Du übernimmst Verantwortung für ein Team: Führung, Regeln, Entscheidungen.' }] };
  nodes.f3.fork = { titel: 'Welche Projekte begleitest du?', options: [
    { label: 'Infrastruktur', track: 'infra', desc: 'Erzeugung und Netz: Blockheizkraftwerk, Motorenkraftwerk, Batteriespeicher.' },
    { label: 'Digital & Wärme', track: 'digital', desc: 'Green-Rocks-Rechenzentrum, Großwärmepumpe, KMW Campus.' }] };

  const list = Object.keys(nodes).map(id => nodes[id]);

  FA.board = {
    W: 1600, H: 1000, TYPES, PHASES, GATES, nodes, list, roads, lanes,
    START: 'start', ZIEL: 'ziel'
  };
})(globalThis);
