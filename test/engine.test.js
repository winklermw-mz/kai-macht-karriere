/* Tests der Spiellogik (ohne Browser).   Aufruf:  node --test test/engine.test.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const root = path.join(__dirname, '..', 'js');
['core/rng.js', 'core/board-def.js', 'core/engine.js', 'core/badges.js',
 'content/fragen-allgemein.js', 'content/fragen-strategie.js', 'content/szenarien.js', 'content/praxis-ereignisse.js',
 'content/karriere-fragen.js', 'content/karriere-szenarien.js', 'content/spaetfolgen.js', 'content/netzwerk.js'].forEach(f => require(path.join(root, f)));

const FA = globalThis.FA;
const E = FA.engine;
const B = FA.board;
const { validate } = require('../tools/validate-content.js');

const newGame = (names = ['A', 'B'], seed = 42) => E.createGame({ names, seed });
const place = (p, id) => { p.node = id; p.history = []; };
/** geht n Schritte, wählt an Abzweigungen den Zweig lane (Index) */
function walk(s, p, n, pick = 0) {
  for (let i = 0; i < n; i++) {
    const o = E.options(s, p);
    if (!o.length) break;
    E.stepTo(s, p, o[o.length > 1 ? pick : 0]);
    if (E.mustStop(s, p)) break;
  }
}

/* ---------- Brett ---------- */

test('Brett: Graph ist zusammenhängend, jeder Knoten erreicht das Ziel', () => {
  const reach = (from, dir) => {
    const seen = new Set([from]); const q = [from];
    while (q.length) { const id = q.pop(); for (const n of (dir === 'fwd' ? B.nodes[id].next : B.list.filter(x => x.next.includes(id)).map(x => x.id))) if (!seen.has(n)) { seen.add(n); q.push(n); } }
    return seen;
  };
  assert.equal(reach(B.START, 'fwd').size, B.list.length, 'nicht alle Knoten vom Start erreichbar');
  assert.equal(reach(B.ZIEL, 'back').size, B.list.length, 'nicht alle Knoten führen zum Ziel');
});

test('Brett: genau 3 Abzweigungen mit je 2 Optionen und passenden Beschreibungen', () => {
  const forks = B.list.filter(n => n.next.length > 1);
  assert.deepEqual(forks.map(n => n.id).sort(), ['f3', 'g2', 'start']);
  forks.forEach(n => { assert.equal(n.next.length, 2); assert.equal(n.fork.options.length, 2); });
});

test('Brett: Felder überlappen nicht, Kanten nicht zu lang, alles im Raster', () => {
  const L = B.list;
  for (let i = 0; i < L.length; i++) {
    assert.ok(L[i].x > 20 && L[i].x < B.W - 20 && L[i].y > 20 && L[i].y < B.H - 20, L[i].id + ' außerhalb');
    for (let j = i + 1; j < L.length; j++) assert.ok(Math.hypot(L[i].x - L[j].x, L[i].y - L[j].y) >= 40, 'Überlappung ' + L[i].id + '/' + L[j].id);
    L[i].next.forEach(t => assert.ok(Math.hypot(L[i].x - B.nodes[t].x, L[i].y - B.nodes[t].y) < 130, 'Kante zu lang ' + L[i].id + '->' + t));
  }
});

test('Brett: Meilensteine, 6 Projektfelder mit eindeutiger projektId', () => {
  assert.deepEqual(B.list.filter(n => n.gate).map(n => n.id).sort(), ['g1', 'g2', 'g4', 'gl', 'gx']);
  const pj = B.list.filter(n => n.key === 'projekt');
  assert.equal(pj.length, 6);
  assert.equal(new Set(pj.map(n => n.projektId)).size, 6);
});

test('Brett: jede Route vom Start ins Ziel passiert alle vier Meilenstein-IDs', () => {
  const routes = [[0, 0, 0], [0, 0, 1], [0, 1, 0], [1, 1, 1], [1, 0, 1]];
  for (const r of routes) {
    const gates = new Set(); let id = B.START; let ci = 0; let guard = 0;
    while (id !== B.ZIEL && guard++ < 500) {
      const n = B.nodes[id]; if (n.gate) gates.add(n.gate.id);
      id = n.next[n.next.length > 1 ? r[ci++] : 0];
    }
    assert.equal(id, B.ZIEL);
    assert.deepEqual([...gates].sort(), ['m1', 'm2', 'm3', 'm4']);
  }
});

/* ---------- Zufall und Drehrad ---------- */

test('RNG: gleicher Seed = gleiche Folge', () => {
  const a = FA.createRng(7), b = FA.createRng(7), c = FA.createRng(8);
  const sa = [a.next(), a.next(), a.next()];
  assert.deepEqual(sa, [b.next(), b.next(), b.next()]);
  assert.notDeepEqual(sa, [c.next(), c.next(), c.next()]);
});

test('Drehrad liefert 1..6, alle Werte kommen vor', () => {
  const s = newGame(); const seen = new Set();
  for (let i = 0; i < 1000; i++) { const v = E.spin(s); assert.ok(v >= 1 && v <= 6); seen.add(v); }
  assert.equal(seen.size, 6);
});

/* ---------- Bewegung ---------- */

test('Schritt nur zu gültigem Nachfolger; Phase wird mitgeführt', () => {
  const s = newGame(); const p = s.players[0];
  assert.throws(() => E.stepTo(s, p, 'g1'));
  E.stepTo(s, p, 'A1');
  assert.equal(p.phase, 'ausbildung');
  place(p, 'start');
  E.stepTo(s, p, 'S1');
  assert.equal(p.phase, 'studium');
});

test('Meilenstein stoppt Bewegung, bestandener nicht mehr', () => {
  const s = newGame(); const p = s.players[0];
  place(p, 'A9');
  walk(s, p, 5);
  assert.equal(p.node, 'g1');
  assert.equal(E.mustStop(s, p), true);
  p.gatesPassed.push('m1');
  assert.equal(E.mustStop(s, p), false);
  walk(s, p, 3);
  assert.equal(p.node, 'F3');
});

test('Meilenstein m3 gilt für beide Lanes (Fachlaufbahn und Teamleitung)', () => {
  const s = newGame(); const p = s.players[0];
  p.gatesPassed.push('m3');
  place(p, 'gx'); assert.equal(E.mustStop(s, p), false);
  place(p, 'gl'); assert.equal(E.mustStop(s, p), false);
});

test('Nach Meilenstein 4 folgt das Szenario „Der letzte Arbeitstag“, dann der Ruhestand', () => {
  assert.deepEqual(B.nodes.g4.next, ['RZ1']);
  assert.deepEqual(B.nodes.RZ1.next, ['ziel']);
  assert.equal(B.nodes.RZ1.key, 'szenario');
  const s0 = newGame(); const p0 = s0.players[0];
  place(p0, 'RZ1');
  const enc = E.resolveField(s0, p0);
  assert.equal(enc.kind, 'szenario'); assert.equal(enc.card.id, 'KS-020');
  place(p0, 'RZ1'); assert.equal(E.resolveField(s0, p0).card.id, 'KS-020', 'auch beim zweiten Besuch dasselbe Szenario');
  assert.equal(B.nodes.g4.gate.id, 'm4');
  const s = newGame(); const p = s.players[0];
  place(p, 'R5');
  walk(s, p, 10);
  assert.equal(p.node, 'g4');
});

test('Ziel stoppt und wird nicht überschritten', () => {
  const s = newGame(); const p = s.players[0];
  p.gatesPassed.push('m4');
  place(p, 'R6');
  walk(s, p, 10);
  assert.equal(p.node, 'ziel');
  assert.deepEqual(E.options(s, p), []);
});

test('Ereignis-Bewegung: vorwärts stoppt an Abzweigung, rückwärts folgt dem Verlauf', () => {
  const s = newGame(); const p = s.players[0];
  place(p, 'C4');
  const fw = E.moveSimple(s, p, 5);
  assert.equal(p.node, 'f3');                // Abzweigung: Stopp
  assert.deepEqual(fw.path, ['C5', 'f3']);
  const bw = E.moveSimple(s, p, -2);
  assert.equal(bw.to, 'C4');
  const s2 = newGame(); const q = s2.players[0];
  E.stepTo(s2, q, 'S1'); E.stepTo(s2, q, 'S2');
  E.moveSimple(s2, q, -5);
  assert.equal(q.node, 'start');
});

/* ---------- Karten ---------- */

test('Stapel: keine Wiederholung bis alle Karten gezogen wurden', () => {
  const s = newGame();
  const total = s.cards.filter(c => c.typ === 'szenario').length;
  const drawn = Array.from({ length: total }, () => E.draw(s, 'szenario').id);
  assert.equal(new Set(drawn).size, total);
  assert.ok(E.draw(s, 'szenario'));
});

test('Phasenkarten: bevorzugt passende Lebensphase, sonst allgemeine, nie fremde Phase', () => {
  const s = newGame(); const p = s.players[0];
  place(p, 'F1'); p.phase = 'festanstellung';
  for (let i = 0; i < 12; i++) {
    const c = E.drawForPhase(s, 'szenario', null, 'festanstellung');
    assert.ok(!c.phase || c.phase === 'alle' || c.phase === 'festanstellung', 'fremde Phase: ' + c.id + ' ' + c.phase);
  }
  const first = E.drawForPhase(newGame(), 'ereignis', null, 'geschaeftsleitung');
  assert.equal(first.phase, 'geschaeftsleitung');
});

test('Feldauflösung: Projektfeld liefert die passende Projektkarte', () => {
  const s = newGame(); const p = s.players[0];
  const node = B.list.find(n => n.key === 'projekt' && n.projektId === 'campus');
  place(p, node.id);
  const enc = E.resolveField(s, p);
  assert.equal(enc.kind, 'projekt');
  assert.equal(enc.card.projektId, 'campus');
});

test('Projekt: Erfolg gibt Karte und Kompetenz, Teilerfolg/Fehlschlag nicht', () => {
  const s = newGame(); const p = s.players[0];
  const card = s.cards.find(c => c.projektId === 'bhkw');
  const best = card.herausforderung.optionen.findIndex(o => o.ergebnis === 'erfolg');
  const bad = card.herausforderung.optionen.findIndex(o => o.ergebnis === 'fehl');
  E.evaluateProject(s, p, card, bad);
  assert.deepEqual(p.projects, []);
  assert.ok(p.r > 0);
  E.evaluateProject(s, p, card, best);
  assert.deepEqual(p.projects, ['bhkw']);
  E.evaluateProject(s, p, card, best);
  assert.equal(p.projects.length, 1, 'keine Doppelzählung');
});

test('Zahltag gibt Kompetenz', () => {
  const s = newGame(); const p = s.players[0];
  place(p, 'q');
  const enc = E.resolveField(s, p);
  assert.equal(enc.kind, 'zahltag');
  assert.equal(p.k, 1);
});

test('Frage, Szenario, Praxis, Ereignis werten korrekt', () => {
  const s = newGame(); const p = s.players[0];
  const q = s.cards.find(c => c.id === 'AW-004');
  assert.equal(E.evaluateQuestion(s, p, q, (q.korrekt + 1) % 4).correct, false);
  assert.equal(p.k, 0);
  assert.equal(E.evaluateQuestion(s, p, q, q.korrekt).dk, 2);
  E.evaluateScenario(s, p, s.cards.find(c => c.id === 'SZ-001'), 0);
  assert.equal(p.r, 2);
  assert.equal(E.evaluatePractice(s, p, s.cards.find(c => c.id === 'PX-001'), 4).dk, 2);
  place(p, 'F5');
  const ev = E.applyEvent(s, p, s.cards.find(c => c.id === 'EV-008'));
  assert.equal(ev.dk, 1);
  assert.equal(p.node, 'F6');
  E.applyEvent(s, p, s.cards.find(c => c.id === 'EV-005'));
  assert.equal(p.skip, 1);
});

test('Kompetenz und Risiko fallen nie unter 0', () => {
  const s = newGame(); const p = s.players[0];
  E.applyEvent(s, p, { effekt: { k: -3, r: -3 } });
  assert.equal(p.k, 0); assert.equal(p.r, 0);
});

/* ---------- Meilensteine ---------- */

test('Meilenstein-Test: 2 verschiedene Fragen aus passendem Pool', () => {
  const s = newGame(); const p = s.players[0];
  place(p, 'g2');
  for (let i = 0; i < 4; i++) {
    const enc = E.resolveField(s, p);
    assert.equal(enc.kind, 'gate');
    assert.equal(enc.cards.length, 2);
    assert.notEqual(enc.cards[0].id, enc.cards[1].id);
    enc.cards.forEach(c => assert.ok(c.tags.includes('regeln')));
  }
});

test('Meilenstein bestehen vs. durchfallen mit Wiederholung', () => {
  const s = newGame(); const p = s.players[0], q = s.players[1];
  const gate = B.nodes.g1.gate;
  assert.equal(E.resolveGate(s, p, gate, [false, true]).passed, true);
  assert.deepEqual(p.gatesPassed, ['m1']);
  assert.equal(p.k, 1);
  place(q, 'g1');
  assert.equal(E.resolveGate(s, q, gate, [false, false]).passed, false);
  s.current = 1;
  const t = E.beginTurn(s);
  assert.equal(t.kind, 'gate');
  assert.equal(t.gate.id, 'm1');
});

/* ---------- Zugfolge ---------- */

test('Zugfolge: Aussetzen, Fertige überspringen, Runde zählt hoch', () => {
  const s = newGame(['A', 'B', 'C']);
  s.players[0].skip = 1;
  assert.equal(E.beginTurn(s).kind, 'skip');
  s.players[1].finished = true;
  E.endTurn(s); assert.equal(s.current, 2); assert.equal(s.round, 1);
  E.endTurn(s); assert.equal(s.current, 0); assert.equal(s.round, 2);
});

test('Ruhestand: Bonus 3/2/1, Spielende, Rangliste', () => {
  const s = newGame(['A', 'B', 'C', 'D']);
  assert.deepEqual(s.players.map(p => E.finish(s, p).bonus), [3, 0, 0, 0], 'nur wer zuerst ankommt, bekommt den Zielbonus');
  E.endTurn(s);
  assert.equal(s.phase, 'DONE');
  s.players[1].r = 5;
  const rank = E.ranking(s).map(p => p.name);
  assert.equal(rank[0], 'A'); assert.equal(rank[3], 'B');
});

test('Determinismus: gleicher Seed zieht dieselben Karten', () => {
  const seq = seed => { const s = newGame(['A'], seed); return Array.from({ length: 8 }, () => E.draw(s, 'frage').id); };
  assert.deepEqual(seq(5), seq(5));
  assert.notDeepEqual(seq(5), seq(6));
});

/* ---------- Laufbahn-Profile ---------- */

test('Profil: Abzweigung setzt Laufbahn, Projektzweig wird erkannt', () => {
  const s = newGame(); const p = s.players[0];
  E.stepTo(s, p, 'S1');
  assert.equal(p.tracks.start, 'studium');
  place(p, 'g2'); E.stepTo(s, p, 'L1');
  assert.equal(p.tracks.karriere, 'fuehrung');
  place(p, 'f3'); E.stepTo(s, p, 'P21');
  assert.equal(p.tracks.projekt, 'digital');
  assert.deepEqual(E.profile(p).map(t => t.id).sort(), ['digital', 'fuehrung', 'studium']);
  Object.values(B.nodes.start.fork.options).concat(B.nodes.g2.fork.options, B.nodes.f3.fork.options).forEach(o => assert.ok(E.TRACKS[o.track], o.label));
});

test('Profil Studium: +1 K bei richtig, +1 R bei falsch; Ausbildung: Praxis +1', () => {
  const s = newGame(); const p = s.players[0]; p.tracks = { start: 'studium' };
  const q = s.cards.find(c => c.id === 'AW-004');
  assert.equal(E.evaluateQuestion(s, p, q, q.korrekt).dk, (q.schwierigkeit || 1) + 1);
  assert.equal(E.evaluateQuestion(s, p, q, (q.korrekt + 1) % 4).dr, 1);
  const a = newGame().players[0]; a.tracks = { start: 'ausbildung' };
  assert.equal(E.evaluatePractice(s, a, s.cards.find(c => c.id === 'PX-001'), 4).dk, 3);
  assert.equal(E.evaluatePractice(s, a, s.cards.find(c => c.id === 'PX-001'), 0).dk, 0);
});

test('Profil Teamleitung: Szenario-Kompetenz doppelt, Risiko +1, Zahltag +1', () => {
  const s = newGame(); const p = s.players[0]; p.tracks = { karriere: 'fuehrung' };
  const sz = s.cards.find(c => c.id === 'SZ-001');
  const good = sz.optionen.findIndex(o => o.k > 0), bad = sz.optionen.findIndex(o => o.r > 0);
  assert.equal(E.evaluateScenario(s, p, sz, good).dk, sz.optionen[good].k * 2);
  assert.equal(E.evaluateScenario(s, p, sz, bad).dr, sz.optionen[bad].r + 1);
  place(p, 'q');
  assert.equal(E.resolveField(s, p).dk, 2);
});

test('Profil Projekte: Infrastruktur +2/+2, Digital zählt Teilerfolg, Portfolio-Bonus', () => {
  const s = newGame(); const p = s.players[0]; p.tracks = { projekt: 'infra' };
  const card = s.cards.find(c => c.projektId === 'bhkw');
  const o = card.herausforderung.optionen, ok = o.findIndex(x => x.ergebnis === 'erfolg'), bad = o.findIndex(x => x.ergebnis === 'fehl');
  assert.equal(E.evaluateProject(s, p, card, ok).dk, (o[ok].k || 0) + 2);
  assert.equal(E.evaluateProject(s, p, card, bad).dr, (o[bad].r || 0) + 2);
  const d = newGame().players[0]; d.tracks = { projekt: 'digital' };
  const gr = s.cards.find(c => c.projektId === 'green-rocks'), part = gr.herausforderung.optionen.findIndex(x => x.ergebnis === 'teil');
  if (part >= 0) { E.evaluateProject(s, d, gr, part); assert.deepEqual(d.projects, ['green-rocks']); }
  const f = newGame(); const fp = f.players[0]; fp.tracks = { projekt: 'infra' }; fp.projects = ['bhkw', 'motorenkraftwerk', 'batteriespeicher'];
  assert.equal(E.finish(f, fp).portfolio, E.PORTFOLIO_BONUS);
});

/* ---------- Ereignisse mit Wahl, Kompetenz-Börse, Abzeichen ---------- */

test('Ereignis mit Wahl: gewählte Variante wirkt, Bewegung inklusive', () => {
  const s = newGame(); const p = s.players[0];
  const card = s.cards.find(c => c.id === 'KE-007');
  assert.ok(Array.isArray(card.wahl) && card.wahl.length === 3);
  assert.equal(E.applyEvent(s, p, card, 0).dk, 2);
  assert.equal(E.applyEvent(s, p, card, 1).dr, 3);
  assert.equal(p.eventsChosen, 2);
  const ab = s.cards.find(c => c.id === 'KE-016');
  place(p, 'P13');
  const r = E.applyEvent(s, p, ab, 1);
  assert.equal(r.move.path.length, 2);
  assert.ok(s.cards.filter(c => c.typ === 'ereignis' && c.wahl).length >= 8);
});

test('Kompetenz-Börse: Kauf kostet Kompetenz, nur einmal, nur mit genug K', () => {
  const s = newGame(); const p = s.players[0];
  assert.equal(E.buyPerk(s, p, 'netzwerk').ok, false);
  p.k = 5;
  assert.equal(E.buyPerk(s, p, 'netzwerk').ok, true);
  assert.equal(p.k, 3);
  assert.equal(E.buyPerk(s, p, 'netzwerk').ok, false);
  place(p, 'q');
  assert.equal(E.resolveField(s, p).dk, 2);
});

test('Mentor fängt Risiko ab; Wunschzahl einmal je Phase; KI-Assistent blendet zwei falsche aus', () => {
  const s = newGame(); const p = s.players[0]; p.k = 20;
  E.buyPerk(s, p, 'mentor');
  E.applyEvent(s, p, { effekt: { r: 2 } });
  assert.equal(p.r, 0); assert.equal(p.shield, 1);
  E.applyEvent(s, p, { effekt: { r: 2 } });
  assert.equal(p.r, 1); assert.equal(p.absorbed, 3);
  E.buyPerk(s, p, 'wunsch'); p.phase = 'festanstellung';
  assert.equal(E.canWish(p), true);
  assert.equal(E.useWish(s, p, 9), 6);   // auf das Rad begrenzt
  assert.equal(E.canWish(p), false);
  p.phase = 'weiterbildung';
  assert.equal(E.canWish(p), true);
  E.buyPerk(s, p, 'assistent');
  const q = s.cards.find(c => c.id === 'AW-004');
  const hide = E.useJoker(s, p, q);
  assert.equal(hide.length, 2); assert.ok(!hide.includes(q.korrekt));
  E.useJoker(s, p, q); assert.equal(E.jokersLeft(p), 0); assert.deepEqual(E.useJoker(s, p, q), []);
});

test('Abzeichen: Auswertung, Speicherung, über Spiele gesammelt', () => {
  const store = FA.badges.memoryStore();
  const s = newGame(); const p = s.players[0];
  p.tracks = { start: 'ausbildung', karriere: 'experte', projekt: 'infra' };
  p.projects = ['bhkw', 'motorenkraftwerk', 'batteriespeicher']; p.gatesPassed = ['m1', 'm2', 'm3', 'm4']; p.gateFails = 0; p.r = 1;
  const a = FA.badges.evaluate(p, { rounds: 15, score: 31 }, store);
  const ids = a.newly.map(b => b.id);
  ['erster', 'weste', 'durchmarsch', 'bestform', 'zuegig', 'portfolio'].forEach(id => assert.ok(ids.includes(id), id));
  assert.ok(!ids.includes('bauherr'));
  const q = newGame().players[0];
  q.tracks = { start: 'studium', karriere: 'fuehrung', projekt: 'digital' }; q.projects = ['green-rocks', 'grosswaermepumpe', 'campus']; q.r = 9; q.gateFails = 2;
  const b = FA.badges.evaluate(q, { rounds: 25, score: 5 }, store);
  ['praxis-theorie', 'fach-fuehrung', 'allrounder', 'bauherr'].forEach(id => assert.ok(b.newly.map(x => x.id).includes(id), id));
  assert.ok(!b.newly.map(x => x.id).includes('erster'));
  assert.equal(b.data.games, 2); assert.equal(b.data.best, 31); assert.equal(b.newBest, false);
});

/* ---------- Simulation ---------- */

function simulate(seed, names, skill) {
  const s = E.createGame({ names, seed });
  const pickQ = card => skill == null ? s.rng.int(0, 3) : (s.rng.next() < skill ? card.korrekt : (card.korrekt + 1 + s.rng.int(0, card.optionen.length - 2)) % card.optionen.length);
  const pickS = card => { if (skill == null || s.rng.next() >= skill) return s.rng.int(0, 2); const i = card.optionen.findIndex(o => (o.k || 0) >= 2 && !(o.r > 0)); return i < 0 ? 0 : i; };
  let guard = 0, turns = 0;
  while (s.phase !== 'DONE' && guard++ < 5000) {
    const p = E.current(s);
    const t = E.beginTurn(s);
    turns++;
    const doEnc = enc => {
      if (enc.kind === 'frage') { if (!E.evaluateQuestion(s, p, enc.card, pickQ(enc.card)).correct) E.setback(s, p); }
      else if (enc.kind === 'szenario') E.evaluateScenario(s, p, enc.card, pickS(enc.card));
      else if (enc.kind === 'praxis') E.evaluatePractice(s, p, enc.card, s.rng.int(0, enc.card.checkliste.length));
      else if (enc.kind === 'projekt') E.evaluateProject(s, p, enc.card, s.rng.int(0, 2));
      else if (enc.kind === 'gate') { const g = E.resolveGate(s, p, enc.gate, enc.cards.map(() => s.rng.next() < 0.6)); if (g.passed) E.buyPerk(s, p, Object.keys(E.PERKS)[s.rng.int(0, 3)]); }
      else if (enc.kind === 'ereignis') {
        const ev = E.applyEvent(s, p, enc.card, enc.card.wahl ? s.rng.int(0, enc.card.wahl.length - 1) : 0);
        if (E.nodeOf(p).key === 'ziel') E.finish(s, p);
        else if (ev.move && ev.move.gate) doEnc(E.resolveField(s, p));
      }
    };
    if (t.kind === 'gate') E.resolveGate(s, p, t.gate, t.cards.map(() => s.rng.next() < 0.6));
    else if (t.kind === 'roll') {
      E.takeFolge(s, p);
      let remaining = E.spin(s);
      while (remaining-- > 0) {
        const o = E.options(s, p);
        if (!o.length) break;
        E.stepTo(s, p, o[o.length > 1 ? s.rng.int(0, o.length - 1) : 0]);
        if (E.mustStop(s, p)) break;
      }
      if (E.nodeOf(p).key === 'ziel') E.finish(s, p); else doEnc(E.resolveField(s, p));
    }
    E.takeAudit(s, p);
    E.endTurn(s);
  }
  return { s, turns };
}

test('Simulation: 40 Zufallsspiele mit 1 bis 4 Personen terminieren konsistent', () => {
  let maxRounds = 0, totalRounds = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const n = 1 + (seed % 4);
    const { s } = simulate(seed, ['A', 'B', 'C', 'D'].slice(0, n));
    assert.equal(s.phase, 'DONE', 'Seed ' + seed + ' terminiert nicht');
    s.players.forEach(p => {
      assert.ok(p.finished && p.k >= 0 && p.r >= 0);
      assert.deepEqual(p.gatesPassed.sort(), ['m1', 'm2', 'm3', 'm4'], 'Alle Meilensteine müssen bestanden sein');
      assert.equal(p.album.length, 5);
      assert.deepEqual([p.album[0].szene, p.album[1].szene, p.album[3].szene], ['m1', 'm2', 'm4']);
      assert.ok(Object.keys(E.ENDINGS).includes(p.ending) && p.album[4].szene === 'end-' + p.ending);
      assert.ok(['m3x', 'm3l'].includes(p.album[2].szene));
      p.album.forEach((a, i) => { assert.ok(a.attempts >= 1); if (i) assert.ok(a.round >= p.album[i - 1].round); });
    });
    maxRounds = Math.max(maxRounds, s.round); totalRounds += s.round;
  }
  console.log('      Runden je Spiel: Ø ' + (totalRounds / 40).toFixed(1) + ', max ' + maxRounds);
});

test('Realistische Spieler (75 % richtig): Spieldauer, Enden, Netzwerk, Spätfolgen', () => {
  const N = 120, end = {}, rounds = [], nets = [], folgen = [], scores = [];
  for (let seed = 1; seed <= N; seed++) {
    const { s } = simulate(seed, ['A'], 0.75);
    const p = s.players[0];
    assert.equal(s.phase, 'DONE');
    end[p.ending] = (end[p.ending] || 0) + 1; rounds.push(s.round); nets.push(p.contacts.length); folgen.push(p.folgenDone.length); scores.push(E.score(p));
    assert.ok(p.contacts.every(id => FA.KONTAKTE[id]));
    assert.equal(new Set(p.contacts).size, p.contacts.length);
  }
  const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
  const sorted = scores.slice().sort((a, b) => a - b);
  console.log('      Runden Ø ' + avg(rounds) + ' · Wertung Ø ' + avg(scores) + ' (Median ' + sorted[N >> 1] + ', P75 ' + sorted[Math.floor(N * 0.75)] + ') · Kontakte Ø ' + avg(nets) + ' · Spätfolgen Ø ' + avg(folgen));
  console.log('      Enden: ' + JSON.stringify(end));
  assert.ok(Object.keys(end).length >= 3, 'Enden zu einseitig verteilt');
});

test('Spätfolge: Entscheidung wird geplant und später ausgelöst', () => {
  const s = E.createGame({ names: ['A'], seed: 5 }); const p = s.players[0];
  const sz = FA.content.find(c => c.id === 'SZ-001');
  E.evaluateScenario(s, p, sz, 0);
  assert.equal(p.folgen.length, 1);
  const f = p.folgen[0];
  assert.equal(f.id, 'SF-001'); assert.ok(f.due >= s.round + 3 && f.due <= s.round + 5);
  assert.equal(E.takeFolge(s, p), null, 'noch nicht fällig');
  s.round = f.due;
  const r0 = p.r, res = E.takeFolge(s, p);
  assert.equal(res.card.id, 'SF-001'); assert.equal(res.quelle.id, 'SZ-001');
  assert.equal(p.r, r0 + 2); assert.equal(p.skip, 1);
  assert.deepEqual(p.folgenDone, ['SF-001']); assert.equal(p.folgen.length, 0);
  E.evaluateScenario(s, p, sz, 0);
  assert.equal(p.folgen.length, 0, 'jede Spätfolge nur einmal');
  // positive Folge bringt einen Kontakt
  E.evaluateScenario(s, p, sz, 1);
  s.round = p.folgen[0].due;
  const plus = E.takeFolge(s, p);
  assert.equal(plus.kontakt, 'ivo'); assert.ok(p.contacts.includes('ivo'));
});

test('Kollegen-Netzwerk: kennenlernen und einmal je Lebensphase fragen', () => {
  const s = E.createGame({ names: ['A'], seed: 9 }); const p = s.players[0];
  p.phase = 'festanstellung';
  assert.deepEqual(E.noteTopics(p, ['datenschutz']), [], 'Dana nur in ihrem Abschnitt (Fachlaufbahn/Teamleitung)');
  p.phase = 'ausbildung';
  assert.deepEqual(E.noteTopics(p, ['sicherheit']), ['ivo'], 'passendes Thema im eigenen Abschnitt');
  p.phase = 'weiterbildung';
  assert.deepEqual(E.noteTopics(p, ['llm']), [], 'Mike braucht zwei passende Antworten');
  assert.deepEqual(E.noteTopics(p, ['rag']), ['mike']);
  p.phase = 'festanstellung';
  assert.deepEqual(E.noteTopics(p, ['energie']), ['kemal'], 'fremdes Thema zählt halb (zusammen mit der Datenschutz-Antwort oben)');
  p.phase = 'fuehrung';
  assert.deepEqual(E.noteTopics(p, ['energie']), ['dana'], 'kurzer Abschnitt: eine gute Antwort genügt');
  p.phase = 'festanstellung';
  const card = { tags: ['datenschutz'], optionen: ['a', 'b', 'c', 'd'], korrekt: 2 };
  assert.deepEqual(E.contactsFor(p, card), ['dana']);
  const hide = E.useContact(s, p, 'dana', card, [0]);
  assert.equal(hide.length, 1); assert.ok(hide[0] !== 2 && hide[0] !== 0);
  assert.deepEqual(E.contactsFor(p, card), [], 'verbraucht');
  p.phase = 'experte';
  assert.deepEqual(E.contactsFor(p, card), [], 'auch in der nächsten Phase nicht wieder da');
  assert.deepEqual(E.contactsFor(p, { tags: ['beschaffung'] }), ['ivo']);
  assert.deepEqual(E.contactsFor(p, { tags: ['wetter'] }), []);
});

test('Kollegen-Netzwerk: jede Person hat einen eigenen Abschnitt und Platz auf der Karte', () => {
  const seen = new Set();
  Object.entries(FA.KONTAKTE).forEach(([id, k]) => {
    assert.ok(k.bereich && k.bereich.length && k.treff, id);
    k.bereich.forEach(ph => { assert.ok(B.PHASES[ph], id + ': ' + ph); assert.ok(!seen.has(ph), 'Abschnitt doppelt: ' + ph); seen.add(ph); });
    assert.ok(B.lanes[k.ort.lane] && B.nodes[B.lanes[k.ort.lane][0]].phase && k.bereich.includes(B.nodes[B.lanes[k.ort.lane][0]].phase), id + ': Ort liegt im Abschnitt');
  });
});

test('Ruhestand: fünf Enden je nach Weg', () => {
  const s = E.createGame({ names: ['A'], seed: 3 }); const p = s.players[0];
  p.album = [{ szene: 'm4', attempts: 1 }]; p.gateFails = 0; p.contacts = ['ivo', 'kemal']; p.k = 10; p.r = 0;
  p.tracks = { start: 'studium', karriere: 'experte', projekt: 'infra' };
  assert.equal(E.ending(p), 'dozent');
  p.tracks = { start: 'ausbildung', karriere: 'fuehrung', projekt: 'digital' };
  assert.equal(E.ending(p), 'zeitzeuge');
  p.gateFails = 1;
  assert.equal(E.ending(p), 'garten');
  p.k = 60; assert.equal(E.ending(p), 'reise');
  p.tracks.karriere = 'experte'; p.contacts = Object.keys(FA.KONTAKTE);
  assert.equal(E.ending(p), 'botschafter');
  assert.deepEqual(Object.keys(E.ENDINGS).sort(), ['botschafter', 'dozent', 'garten', 'reise', 'zeitzeuge']);
});

test('Party: zu zweit auf demselben Feld, nicht am Start', () => {
  const s = E.createGame({ names: ['A', 'B'], seed: 4 }); const [a, b] = s.players;
  assert.equal(E.partyPartner(s, a), null, 'am Start keine Party');
  place(a, 'F1'); place(b, 'F2');
  assert.equal(E.partyPartner(s, a), null);
  place(b, 'F1');
  assert.equal(E.partyPartner(s, a), b);
  a.contacts = ['dana', 'ivo']; b.contacts = ['mike'];
  const ka = a.k, kb = b.k, r = E.party(s, a, b);
  assert.equal(a.k, ka + 1); assert.equal(b.k, kb + 1);
  assert.equal(r.toP, 'mike'); assert.ok(['dana', 'ivo'].includes(r.toOther));
  assert.ok(a.contacts.includes('mike') && b.contacts.includes(r.toOther));
  assert.equal(r.season, 'sommer');
  assert.equal(E.partyPartner(s, a), null, 'Sommerfest nur einmal pro Spiel');
  place(a, 'F5'); place(b, 'F5');
  assert.equal(E.partyPartner(s, a), null, 'auch auf einem anderen Sommerfeld nicht');
  place(a, 'W3'); place(b, 'W3');
  assert.equal(E.partyPartner(s, a), b, 'Herbstfeier ist noch offen');
  assert.equal(E.party(s, a, b).season, 'herbst');
  assert.deepEqual(s.partiesDone, ['sommer', 'herbst']);
  const solo = E.createGame({ names: ['A'], seed: 4 }); place(solo.players[0], 'F1');
  assert.equal(E.partyPartner(solo, solo.players[0]), null, 'Einzelspiel ohne Party');
});

test('Falsche Antwort: 1 bis 3 Felder zurück, nie hinter Abzweigung oder Meilenstein', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const s = E.createGame({ names: ['A'], seed }); const p = s.players[0];
    for (let k = 0; k < 6 + (seed % 9); k++) { const o = E.options(s, p); if (!o.length) break; E.stepTo(s, p, o[0]); }
    const before = p.history.slice(), node = p.node;
    const sb = E.setback(s, p);
    assert.ok(sb.steps >= 1 && sb.steps <= 3);
    assert.ok(sb.path.length <= sb.steps);
    assert.equal(sb.from, node);
    sb.path.forEach(id => { const n = B.nodes[id]; assert.ok(!n.gate && n.next.length === 1, 'Sperre überschritten: ' + id); });
    assert.deepEqual(p.history, before.slice(0, before.length - sb.path.length));
    if (sb.path.length) assert.equal(p.node, sb.path[sb.path.length - 1]);
  }
});

test('Content: Validator meldet keine Fehler', () => {
  assert.deepEqual(validate(FA.content, B).errors, []);
});

test('Debug: Beamen setzt Feld, Lebensphase und Laufbahn-Profil', () => {
  const s = newGame(); const p = s.players[0];
  const n = E.beam(s, p, 'L4');
  assert.equal(p.node, 'L4'); assert.equal(n.phase, 'fuehrung'); assert.equal(p.phase, 'fuehrung');
  assert.equal(p.tracks.karriere, 'fuehrung');
  assert.deepEqual(p.history, []);
  E.beam(s, p, 'P13'); assert.equal(p.tracks.projekt, 'infra');
  assert.throws(() => E.beam(s, p, 'gibtsnicht'));
});

test('Lernbilanz: Fragen und Szenarien zählen je Themenfeld', () => {
  const s = newGame(); const p = s.players[0];
  const q = (tags, ok) => E.evaluateQuestion(s, p, { tags, optionen: ['a', 'b', 'c', 'd'], korrekt: 0, thema: 'allgemein' }, ok ? 0 : 1);
  q(['datenschutz'], true); q(['datenschutz', 'llm'], false); q(['llm'], true); q(['rag'], true); q(['regeln'], false); q(['shadow-ai'], false);
  E.evaluateScenario(s, p, { id: 'X', tags: ['strategie'], optionen: [{ k: 2 }, { k: 0, r: 2 }] }, 0);
  const rep = E.learnReport(p), row = id => rep.rows.find(r => r.id === id);
  assert.deepEqual([row('datenschutz').ok, row('datenschutz').n], [1, 2]);
  assert.deepEqual([row('grundlagen').ok, row('grundlagen').n], [2, 2]);
  assert.deepEqual([row('sicherheit').ok, row('sicherheit').n], [0, 2]);
  assert.deepEqual([row('strategie').ok, row('strategie').n], [1, 1]);
  assert.equal(rep.weakest.id, 'sicherheit'); assert.equal(rep.strongest.id, 'grundlagen');
  assert.equal(E.lernfeldOf({ tags: ['energie', 'llm'] }), 'technik');
});

test('Risiko mit Folgen: Sicherheitsprüfung bei 4, 8, 12 Risikopunkten', () => {
  const s = newGame(); const p = s.players[0];
  p.r = 3; assert.equal(E.takeAudit(s, p), null);
  p.r = 4; const a = E.takeAudit(s, p);
  assert.deepEqual([a.nr, a.skip, a.dr, a.next], [1, 1, -1, 8]);
  assert.equal(p.r, 3); assert.equal(p.skip, 1);
  assert.equal(E.takeAudit(s, p), null, 'nicht zweimal für dieselbe Schwelle');
  assert.equal(E.beginTurn(s).kind, 'skip', 'nächste Runde aussetzen');
  p.r = 9; assert.equal(E.takeAudit(s, p).nr, 2); assert.equal(E.nextAuditAt(p), 12);
});
