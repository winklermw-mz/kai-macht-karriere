/* Tests der Spiellogik (ohne Browser).   Aufruf:  node --test test/engine.test.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');

const root = path.join(__dirname, '..', 'js');
['core/rng.js', 'core/board-def.js', 'core/engine.js',
 'content/fragen-allgemein.js', 'content/fragen-strategie.js', 'content/szenarien.js', 'content/praxis-ereignisse.js',
 'content/karriere-fragen.js', 'content/karriere-szenarien.js'].forEach(f => require(path.join(root, f)));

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

test('Drehrad liefert 1..10, alle Werte kommen vor', () => {
  const s = newGame(); const seen = new Set();
  for (let i = 0; i < 1000; i++) { const v = E.spin(s); assert.ok(v >= 1 && v <= 10); seen.add(v); }
  assert.equal(seen.size, 10);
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

test('Meilenstein 4 steht direkt vor dem Ruhestand', () => {
  assert.deepEqual(B.nodes.g4.next, ['ziel']);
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
  place(p, 'C8');
  const fw = E.moveSimple(s, p, 5);
  assert.equal(p.node, 'f3');                // Abzweigung: Stopp
  assert.deepEqual(fw.path, ['C9', 'f3']);
  const bw = E.moveSimple(s, p, -2);
  assert.equal(bw.to, 'C8'.replace('8', '8'));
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
  const first = E.drawForPhase(newGame(), 'ereignis', null, 'ruhestand');
  assert.equal(first.phase, 'ruhestand');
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
  assert.deepEqual(s.players.map(p => E.finish(s, p).bonus), [3, 2, 1, 0]);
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

/* ---------- Simulation ---------- */

function simulate(seed, names) {
  const s = E.createGame({ names, seed });
  let guard = 0, turns = 0;
  while (s.phase !== 'DONE' && guard++ < 5000) {
    const p = E.current(s);
    const t = E.beginTurn(s);
    turns++;
    const doEnc = enc => {
      if (enc.kind === 'frage') E.evaluateQuestion(s, p, enc.card, s.rng.int(0, 3));
      else if (enc.kind === 'szenario') E.evaluateScenario(s, p, enc.card, s.rng.int(0, 2));
      else if (enc.kind === 'praxis') E.evaluatePractice(s, p, enc.card, s.rng.int(0, enc.card.checkliste.length));
      else if (enc.kind === 'projekt') E.evaluateProject(s, p, enc.card, s.rng.int(0, 2));
      else if (enc.kind === 'gate') E.resolveGate(s, p, enc.gate, enc.cards.map(() => s.rng.next() < 0.6));
      else if (enc.kind === 'ereignis') {
        const ev = E.applyEvent(s, p, enc.card);
        if (E.nodeOf(p).key === 'ziel') E.finish(s, p);
        else if (ev.move && ev.move.gate) doEnc(E.resolveField(s, p));
      }
    };
    if (t.kind === 'gate') E.resolveGate(s, p, t.gate, t.cards.map(() => s.rng.next() < 0.6));
    else if (t.kind === 'roll') {
      let remaining = E.spin(s);
      while (remaining-- > 0) {
        const o = E.options(s, p);
        if (!o.length) break;
        E.stepTo(s, p, o[o.length > 1 ? s.rng.int(0, o.length - 1) : 0]);
        if (E.mustStop(s, p)) break;
      }
      if (E.nodeOf(p).key === 'ziel') E.finish(s, p); else doEnc(E.resolveField(s, p));
    }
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
    });
    maxRounds = Math.max(maxRounds, s.round); totalRounds += s.round;
  }
  console.log('      Runden je Spiel: Ø ' + (totalRounds / 40).toFixed(1) + ', max ' + maxRounds);
});

test('Content: Validator meldet keine Fehler', () => {
  assert.deepEqual(validate(FA.content, B).errors, []);
});
