/* Kai macht Karriere – Spiel-Engine (ohne DOM, komplett testbar)

   Ablauf eines Zuges (orchestriert vom UI):
     beginTurn -> spin -> [options -> stepTo]* -> resolveField -> evaluateXxx / applyEvent -> endTurn
   Das Brett ist ein Graph (FA.board.nodes). Wer auf einem Knoten mit mehreren Nachfolgern
   weiterzieht, wählt die Abzweigung (UI fragt, Engine führt nur aus). */
(function (root) {
  'use strict';

  const FA = (root.FA = root.FA || {});
  const B = FA.board;

  const PLAYER_COLORS = ['#ffd166', '#4cc9f0', '#f78fb3', '#95e06c'];
  const FINISH_BONUS = [3];         // Zielbonus nur für die erste Person im Ruhestand
  const GATE_PASS_BONUS = 1;
  const GATE_QUESTIONS = 2;
  const GATE_MIN_CORRECT = 1;
  const SPIN_MAX = 6;               // Drehrad 1..6
  const ZAHLTAG_BONUS = 1;
  const PORTFOLIO_BONUS = 3;        // alle drei Projekte des gewählten Zweigs abgeschlossen

  /* Laufbahn-Profile: jede Abzweigung prägt den Rest der Karriere */
  const TRACKS = {
    ausbildung: { slot: 'start', label: 'Praxisprofi', icon: '🔧', pro: 'Praxisaufgaben bringen mehr', contra: 'Fragen bringen weniger',
      plus: 'Praxisaufgaben +1 Kompetenz', minus: 'eher leichte Fragen (weniger Punkte je Frage)' },
    studium: { slot: 'start', label: 'Theoriestark', icon: '🎓', pro: 'Richtige Antworten bringen mehr', contra: 'Schwerere Fragen, Fehler kosten',
      plus: 'jede richtige Antwort +1 Kompetenz', minus: 'schwerere Fragen; falsche Antwort +1 Risiko' },
    experte: { slot: 'karriere', label: 'Fachexpertise', icon: '🧪', pro: 'Bonus bei KI-Wissensfragen', contra: 'Kein Extra am Zahltag',
      plus: 'Wissensfragen zu KI allgemein +1 Kompetenz', minus: 'keine Führungszulage' },
    fuehrung: { slot: 'karriere', label: 'Führungsverantwortung', icon: '👔', pro: 'Szenarien bringen doppelt', contra: 'Riskante Entscheidungen wiegen schwerer',
      plus: 'Szenarien: Kompetenzgewinn doppelt; Zahltag +1', minus: 'Szenarien: jedes Risiko +1 zusätzlich' },
    infra: { slot: 'projekt', label: 'Großprojekte', icon: '🏗️', pro: 'Großer Bonus bei Erfolg', contra: 'Hohes Risiko bei Fehlschlag',
      plus: 'Projekterfolg +2 Kompetenz extra', minus: 'Fehlschlag +2 Risiko extra' },
    digital: { slot: 'projekt', label: 'Agil & digital', icon: '💡', pro: 'Teilerfolg reicht schon', contra: 'Kein Extra-Bonus bei Erfolg',
      plus: 'Teilerfolg zählt als abgeschlossenes Projekt', minus: 'kein Extra-Bonus bei Erfolg' }
  };
  const has = (p, t) => !!p.tracks && Object.values(p.tracks).includes(t);

  /* Kompetenz-Börse: einmalig nach Meilenstein 1 Kompetenz in Weiterbildungen investieren (je einmal) */
  const PERKS = {
    wunsch:    { label: 'Wunschzahl', icon: '🎯', cost: 3, desc: 'Einmal je Lebensphase bestimmst du die Zahl am Rad selbst.' },
    mentor:    { label: 'Mentor', icon: '🛡️', cost: 3, desc: 'Fängt die nächsten 3 Risikopunkte ab.' },
    netzwerk:  { label: 'Gehaltsgespräch', icon: '💶', cost: 2, desc: 'Jeder Zahltag bringt +1 Kompetenz extra.' },
    assistent: { label: 'KI-Assistent', icon: '🤖', cost: 2, desc: 'Zweimal: Bei einer Frage blendet der Assistent zwei falsche Antworten aus.' }
  };
  const MENTOR_SHIELD = 3, ASSISTENT_USES = 2;
  const owns = (p, id) => !!(p.perks && p.perks[id]);

  /* ---------- Spielaufbau ---------- */

  function createGame(opts) {
    opts = opts || {};
    const names = (opts.names && opts.names.length ? opts.names : ['Spieler 1']).slice(0, 4);
    const seed = (opts.seed == null || Number.isNaN(opts.seed)) ? (Date.now() & 0x7fffffff) : opts.seed;
    return {
      seed,
      rng: FA.createRng(seed),
      cards: (opts.content || FA.content || []).slice(),
      queues: {},
      players: names.map((name, id) => ({
        id,
        name: String(name).trim() || ('Spieler ' + (id + 1)),
        color: PLAYER_COLORS[id],
        node: B.START, phase: 'start', history: [],
        k: 0, r: 0, skip: 0, audits: 0, auditPending: false, learn: {},
        projects: [],                 // abgeschlossene Projekte (projektId)
        finished: false, finishOrder: null,
        gatesPassed: [], gatePending: false,
        album: [],                    // erreichte Meilensteine fürs Erinnerungsalbum: { szene, round, try }
        answered: 0, correct: 0,
        tracks: {},                   // Laufbahn-Profile: { start, karriere, projekt }
        perks: {}, shield: 0, absorbed: 0, // Kompetenz-Börse
        gateFails: 0, eventsChosen: 0,
        folgen: [], folgenDone: [],   // geplante Spätfolgen { id, due, quelle } und bereits erlebte
        contacts: [], contactHits: {}, contactUsed: {},   // Kollegen-Netzwerk
        ending: null
      })),
      current: 0, round: 1, finishCounter: 0, phase: 'PLAY'
    };
  }

  const current = state => state.players[state.current];
  const score = p => p.k - p.r;
  const nodeOf = p => B.nodes[p.node];

  /* ---------- Kartenstapel ---------- */

  const generic = c => !c.phase || c.phase === 'alle';

  /** Zieht eine Karte (gefiltert). refill=false: nur ungezogene Karten, sonst null. */
  function draw(state, typ, filter, refill) {
    const all = state.cards.filter(c => c.typ === typ);
    let q = state.queues[typ];
    if (!q) q = state.queues[typ] = state.rng.shuffle(all);
    let idx = q.findIndex(c => !filter || filter(c));
    if (idx < 0) {
      if (refill === false) return null;
      const used = all.filter(c => !q.includes(c));
      q = state.queues[typ] = q.concat(state.rng.shuffle(used));
      idx = q.findIndex(c => !filter || filter(c));
      if (idx < 0) return null;
    }
    return q.splice(idx, 1)[0];
  }

  /** Bevorzugt Karten der aktuellen Lebensphase, sonst allgemeine Karten. */
  function drawForPhase(state, typ, base, phase) {
    base = base || (() => true);
    return draw(state, typ, c => base(c) && c.phase === phase, false)
        || draw(state, typ, c => base(c) && generic(c), false)
        || draw(state, typ, c => base(c) && (c.phase === phase || generic(c)), true);
  }

  function shuffledOrder(state, n) {
    return state.rng.shuffle(Array.from({ length: n }, (_, i) => i));
  }

  /* ---------- Drehrad & Bewegung ---------- */

  function spin(state) { return state.rng.int(1, SPIN_MAX); }

  const options = (state, p) => nodeOf(p).next.slice();

  function stepTo(state, p, id) {
    if (!nodeOf(p).next.includes(id)) throw new Error('Ungültiger Schritt ' + p.node + ' -> ' + id);
    p.history.push(p.node);
    p.node = id;
    const n = nodeOf(p);
    if (n.phase) p.phase = n.phase;
    updateTracks(p, id);
    return n;
  }

  /** Debug: Figur direkt auf ein Feld setzen („Beamen“). Lebensphase und Laufbahn-Profil folgen dem Zielfeld. */
  function beam(state, p, id) {
    const n = B.nodes[id];
    if (!n) throw new Error('Unbekanntes Feld ' + id);
    p.node = id; p.history = [];
    if (n.phase) p.phase = n.phase;
    updateTracks(p, id);
    return n;
  }

  /** Merkt sich, welchen Zweig jemand an einer Abzweigung gewählt hat. */
  function updateTracks(p, id) {
    p.tracks = p.tracks || {};
    const n = B.nodes[id];
    if (n.phase && TRACKS[n.phase]) p.tracks[TRACKS[n.phase].slot] = n.phase;
    if (/^P1\d/.test(id)) p.tracks.projekt = 'infra';
    if (/^P2\d/.test(id)) p.tracks.projekt = 'digital';
  }
  function profile(p) { return Object.values(p.tracks || {}).map(t => Object.assign({ id: t }, TRACKS[t])); }
  /** Projekte des gewählten Zweigs (für den Portfolio-Bonus). */
  function branchProjects(p) {
    const lane = p.tracks && p.tracks.projekt === 'infra' ? 'P1' : p.tracks && p.tracks.projekt === 'digital' ? 'P2' : null;
    return lane ? B.lanes[lane].map(id => B.nodes[id].projektId).filter(Boolean) : [];
  }

  /** Muss der Zug auf dem aktuellen Feld enden? (Ziel oder nicht bestandener Meilenstein) */
  function mustStop(state, p) {
    const n = nodeOf(p);
    return n.key === 'ziel' || !!(n.gate && !p.gatesPassed.includes(n.gate.id));
  }

  /** Vereinfachte Bewegung für Ereignisse. Vorwärts: stoppt an Abzweigungen, Meilensteinen, Ziel.
      Rückwärts: entlang der besuchten Felder. */
  function moveSimple(state, p, steps) {
    const from = p.node;
    const path = [];
    if (steps >= 0) {
      for (let i = 0; i < steps; i++) {
        const nx = options(state, p);
        if (nx.length !== 1) break;
        stepTo(state, p, nx[0]);
        path.push(p.node);
        if (mustStop(state, p)) break;
      }
    } else {
      for (let i = 0; i < -steps && p.history.length; i++) {
        p.node = p.history.pop();
        path.push(p.node);
        const n = nodeOf(p);
        if (n.phase) p.phase = n.phase;
      }
    }
    const n = nodeOf(p);
    return { from, to: p.node, path, gate: !!(n.gate && !p.gatesPassed.includes(n.gate.id)) };
  }

  function finish(state, p) {
    p.finished = true;
    p.gatePending = false;
    p.finishOrder = ++state.finishCounter;
    const bonus = FINISH_BONUS[p.finishOrder - 1] || 0;
    const bp = branchProjects(p);
    const portfolio = bp.length && bp.every(id => p.projects.includes(id)) ? PORTFOLIO_BONUS : 0;
    p.k += bonus + portfolio;
    p.folgen = [];
    p.ending = ending(p);
    p.album.push({ szene: 'end-' + p.ending, round: state.round, attempts: 1 });
    return { place: p.finishOrder, bonus, portfolio, ending: p.ending };
  }

  /* ---------- Feld auflösen ---------- */

  function gateEncounter(state, p, gate) {
    const cards = [];
    for (let i = 0; i < GATE_QUESTIONS; i++) {
      const notYet = c => !cards.includes(c);
      const c = draw(state, 'frage', x => notYet(x) && gate.pick(x)) || draw(state, 'frage', notYet);
      if (c) cards.push(c);
    }
    return { kind: 'gate', gate, cards };
  }

  function resolveField(state, p) {
    const n = nodeOf(p);
    const ph = n.phase || p.phase;
    switch (n.key) {
      case 'wissen':
      case 'strategie': {
        const base = c => c.thema === (n.key === 'wissen' ? 'allgemein' : 'strategie');
        const lvl = c => c.schwierigkeit || 1;
        const pref = has(p, 'studium') ? c => lvl(c) >= 2 : has(p, 'ausbildung') ? c => lvl(c) === 1 : null;
        const card = (pref && draw(state, 'frage', c => base(c) && pref(c) && (c.phase === ph || generic(c)), false))
          || drawForPhase(state, 'frage', base, ph);
        return card ? { kind: 'frage', card } : { kind: 'none' };
      }
      case 'szenario':
      case 'praxis':
      case 'ereignis': {
        const fixed = n.cardId && state.cards.find(c => c.id === n.cardId);   // festes Feld, z. B. der letzte Arbeitstag
        const card = fixed || drawForPhase(state, n.key, null, ph);
        return card ? { kind: n.key, card } : { kind: 'none' };
      }
      case 'projekt': {
        const card = state.cards.find(c => c.typ === 'projekt' && c.projektId === n.projektId);
        return card ? { kind: 'projekt', card } : { kind: 'none' };
      }
      case 'zahltag': {
        const dk = ZAHLTAG_BONUS + (has(p, 'fuehrung') ? 1 : 0) + (owns(p, 'netzwerk') ? 1 : 0);
        apply(p, { k: dk });
        return { kind: 'zahltag', dk };
      }
      case 'gate':
        return p.gatesPassed.includes(n.gate.id) ? { kind: 'none' } : gateEncounter(state, p, n.gate);
      case 'ziel':
        return { kind: 'ziel' };
      default:
        return { kind: 'none' };
    }
  }

  /* ---------- Auswertung ---------- */

  /** Wendet Kompetenz/Risiko an; der Mentor fängt Risiko ab. Liefert das tatsächlich gebuchte Risiko. */
  function apply(p, d) {
    let r = d.r || 0;
    if (r > 0 && p.shield > 0) { const a = Math.min(r, p.shield); p.shield -= a; p.absorbed = (p.absorbed || 0) + a; r -= a; }
    p.k = Math.max(0, p.k + (d.k || 0));
    p.r = Math.max(0, p.r + r);
    return r;
  }

  /* ---------- Lernbilanz: Themenfelder ---------- */
  const LERNFELDER = {
    grundlagen: { label: 'KI-Grundlagen & Werkzeuge', kurz: 'KI-Grundlagen', icon: '🤖', tags: ['llm', 'rag', 'grundlagen', 'wissen', 'dokumente', 'lernen', 'tools', 'entwicklung', 'architektur'],
      tipp: 'Grundlagenkurs „KI im Arbeitsalltag“ und Sprechstunde des KAI-Teams' },
    datenschutz: { label: 'Datenschutz & Recht', kurz: 'Datenschutz', icon: '🔒', tags: ['datenschutz', 'personal', 'recht'],
      tipp: 'Datenschutz-Unterweisung und Rücksprache mit dem Datenschutz' },
    sicherheit: { label: 'Informationssicherheit & Regeln', kurz: 'Informationssicherheit', icon: '🛡️', tags: ['sicherheit', 'shadow-ai', 'beschaffung', 'regeln'],
      tipp: 'KI-Nutzungsrichtlinie und Awareness-Training der Informationssicherheit' },
    technik: { label: 'KI in Technik & Betrieb', kurz: 'Technik & Betrieb', icon: '⚡', tags: ['energie', 'ml', 'predictive-maintenance', 'anwendung'],
      tipp: 'Anwendungsbeispiele aus Leitwarte und Instandhaltung beim KAI-Team' },
    qualitaet: { label: 'Qualität & menschliche Kontrolle', kurz: 'Qualität & Kontrolle', icon: '🔍', tags: ['qualitaet', 'human-in-the-loop', 'prozess'],
      tipp: 'Leitfaden „KI-Ergebnisse prüfen“ und Austausch im Team' },
    strategie: { label: 'Strategie & Führung', kurz: 'Strategie & Führung', icon: '🧭', tags: ['strategie', 'governance', 'innovation', 'organisation', 'fuehrung'],
      tipp: 'KI-Strategie der KMW und Führungskräfte-Dialog' }
  };
  const LERN_ORDER = ['sicherheit', 'datenschutz', 'technik', 'qualitaet', 'strategie', 'grundlagen'];
  /** Ordnet eine Karte genau einem Lernfeld zu (erstes passendes Tag in fester Reihenfolge). */
  function lernfeldOf(card) {
    const tags = (card && card.tags) || [];
    for (const id of LERN_ORDER) if (tags.some(t => LERNFELDER[id].tags.includes(t))) return id;
    return card && card.thema === 'strategie' ? 'strategie' : 'grundlagen';
  }
  function noteLearn(p, card, ok) {
    const id = lernfeldOf(card), e = (p.learn = p.learn || {})[id] = p.learn[id] || { ok: 0, n: 0 };
    e.n++; if (ok) e.ok++;
  }
  /** Lernbilanz: je Feld Treffer, Quote und Einschätzung; dazu stärkstes und schwächstes Feld. */
  function learnReport(p) {
    const rows = Object.keys(LERNFELDER).map(id => { const e = (p.learn || {})[id] || { ok: 0, n: 0 }; return Object.assign({ id, ok: e.ok, n: e.n, quote: e.n ? e.ok / e.n : null }, LERNFELDER[id]); });
    const rated = rows.filter(r => r.n >= 2).sort((a, b) => a.quote - b.quote || b.n - a.n);
    return { rows, weakest: rated.length && rated[0].quote < 0.75 ? rated[0] : null, strongest: rated.length ? rated[rated.length - 1] : null };
  }

  /* ---------- Risiko mit Folgen: Sicherheitsprüfung bei 4, 8, 12 … Risikopunkten ---------- */
  const AUDIT_STEP = 4, AUDIT_RELIEF = 1;
  const nextAuditAt = p => AUDIT_STEP * ((p.audits || 0) + 1);
  /** Prüft, ob eine Sicherheitsprüfung fällig ist; wenn ja: eine Runde aussetzen, Maßnahmen senken das Risiko um 1. */
  function takeAudit(state, p) {
    if (p.finished || p.r < nextAuditAt(p)) return null;
    p.audits = (p.audits || 0) + 1;
    p.skip += 1;
    p.r = Math.max(0, p.r - AUDIT_RELIEF);
    return { nr: p.audits, skip: 1, dr: -AUDIT_RELIEF, next: nextAuditAt(p) };
  }

  function evaluateQuestion(state, p, card, choice) {
    const correct = choice === card.korrekt;
    let dk = correct ? (card.schwierigkeit || 1) : 0, dr = 0;
    if (correct && has(p, 'studium')) dk += 1;
    if (correct && has(p, 'experte') && card.thema === 'allgemein') dk += 1;
    if (!correct && has(p, 'studium')) dr += 1;
    dr = apply(p, { k: dk, r: dr });
    p.answered++;
    if (correct) p.correct++;
    noteLearn(p, card, correct);
    return { correct, dk, dr, kontakte: correct ? noteTopics(p, card.tags) : [] };
  }

  /** Falsche Antwort auf einer Frage (nicht am Meilenstein): 1 bis 3 Felder zurück.
      Abzweigungen und Meilensteine sind Sperren: Dorthin geht es nicht zurück, damit Laufbahnwahl und Tests gültig bleiben. */
  const SETBACK_MAX = 3;
  function setback(state, p) { return backSteps(state, p, state.rng.int(1, SETBACK_MAX), true); }
  /** Geht bis zu `steps` Felder zurück; Abzweigungen und Meilensteine sind Sperren. */
  function backSteps(state, p, steps, count) {
    const from = p.node, path = [];
    for (let i = 0; i < steps && p.history.length; i++) {
      const prev = B.nodes[p.history[p.history.length - 1]];
      if (!prev || prev.gate || prev.next.length > 1) break;
      p.node = p.history.pop();
      path.push(p.node);
      if (prev.phase) p.phase = prev.phase;
    }
    if (count) p.setbacks = (p.setbacks || 0) + path.length;
    return { steps, from, to: p.node, path, blocked: path.length < steps };
  }

  function evaluateScenario(state, p, card, idx) {
    const o = card.optionen[idx];
    let dk = o.k || 0, dr = o.r || 0;
    if (has(p, 'fuehrung')) { dk *= 2; if (dr > 0) dr += 1; }
    dr = apply(p, { k: dk, r: dr });
    p.answered++;
    scheduleFolgen(state, p, card.id, idx);
    const best = (o.k || 0) >= 2 && !(o.r > 0);
    noteLearn(p, card, best);
    return { dk, dr, feedback: o.feedback || '', kontakte: best ? noteTopics(p, card.tags) : [] };
  }

  /** Projekt-Herausforderung. ergebnis: 'erfolg' (Projektkarte), 'teil' oder 'fehl'. */
  function evaluateProject(state, p, card, idx) {
    const o = card.herausforderung.optionen[idx];
    let dk = o.k || 0, dr = o.r || 0;
    if (has(p, 'infra') && o.ergebnis === 'erfolg') dk += 2;
    if (has(p, 'infra') && o.ergebnis === 'fehl') dr += 2;
    dr = apply(p, { k: dk, r: dr });
    p.answered++;
    const done = o.ergebnis === 'erfolg' || (o.ergebnis === 'teil' && has(p, 'digital'));
    if (done && !p.projects.includes(card.projektId)) p.projects.push(card.projektId);
    return { dk, dr, feedback: o.feedback || '', ergebnis: o.ergebnis, abgeschlossen: done };
  }

  function evaluatePractice(state, p, card, ticked) {
    let dk = Math.round((ticked / card.checkliste.length) * 2);
    if (ticked > 0 && has(p, 'ausbildung')) dk += 1;
    apply(p, { k: dk });
    return { dk, dr: 0, kontakte: ticked * 2 >= card.checkliste.length ? noteTopics(p, card.tags) : [] };
  }

  /** Lebensereignis. Bei Karten mit `wahl` bestimmt choice die gewählte Variante. */
  function applyEvent(state, p, card, choice) {
    const opt = card.wahl ? card.wahl[choice || 0] : null;
    const e = (opt ? opt.effekt : card.effekt) || {};
    if (opt) { p.eventsChosen = (p.eventsChosen || 0) + 1; scheduleFolgen(state, p, card.id, choice || 0); }
    const dr = apply(p, e);
    if (e.skip) p.skip += e.skip;
    const mv = e.move ? moveSimple(state, p, e.move) : null;
    return { dk: e.k || 0, dr, skip: e.skip || 0, move: mv, feedback: opt ? opt.feedback || '' : '' };
  }

  /* ---------- Spätfolgen ---------- */
  /** Plant Spätfolgen zu einer Entscheidung (Karten-ID + gewählte Option). */
  function scheduleFolgen(state, p, cardId, option) {
    const planned = [];
    state.cards.filter(c => c.typ === 'folge' && (c.ausloeser || []).some(a => a.karte === cardId && a.option === option)).forEach(c => {
      if (p.folgen.some(f => f.id === c.id) || p.folgenDone.includes(c.id)) return;
      const [a, b] = c.nach || [3, 5];
      p.folgen.push({ id: c.id, due: state.round + state.rng.int(a, b), quelle: cardId, option, round: state.round });
      planned.push(c.id);
    });
    return planned;
  }
  /** Löst eine fällige Spätfolge aus (höchstens eine pro Zug). Liefert null, wenn nichts fällig ist. */
  function takeFolge(state, p) {
    if (p.finished) return null;
    const i = p.folgen.findIndex(f => f.due <= state.round);
    if (i < 0) return null;
    const f = p.folgen.splice(i, 1)[0];
    const card = state.cards.find(c => c.id === f.id);
    if (!card) return null;
    p.folgenDone.push(f.id);
    const e = card.effekt || {};
    const dr = apply(p, { k: e.k, r: e.r });
    if (e.skip) p.skip += e.skip;
    let move = null;
    if (e.move < 0) move = backSteps(state, p, -e.move, false);
    else if (e.move > 0) move = moveSimple(state, p, e.move);
    const kontakt = card.kontakt && meet(p, card.kontakt) ? card.kontakt : null;
    const quelle = state.cards.find(c => c.id === f.quelle) || null;
    const opt = quelle ? (quelle.wahl || quelle.optionen || [])[f.option] : null;
    return { card, quelle, wahl: opt ? opt.text : '', rounds: state.round - f.round, dk: e.k || 0, dr, skip: e.skip || 0, move, kontakt };
  }

  /* ---------- Kollegen-Netzwerk ---------- */
  const KONTAKT_SCHWELLE = 1;   // so viele gute Antworten zu Themen einer Person (in ihrem Abschnitt), dann lernt man sie kennen
  const KT = () => FA.KONTAKTE || {};
  function meet(p, id) {
    if (!KT()[id] || p.contacts.includes(id)) return false;
    p.contacts.push(id);
    return true;
  }
  /** Zählt gute Antworten im Abschnitt einer Person: passendes Thema zählt voll, jedes andere halb.
      Liefert neu kennengelernte Kontakte. */
  function noteTopics(p, tags) {
    const met = [];
    Object.entries(KT()).forEach(([id, k]) => {
      if (p.contacts.includes(id)) return;
      if (k.bereich && !k.bereich.includes(p.phase)) return;   // nur im eigenen Abschnitt des Spielplans
      const passt = (tags || []).some(t => k.tags.includes(t));
      if (!passt && !k.bereich) return;
      p.contactHits[id] = (p.contactHits[id] || 0) + (passt ? 1 : 0.5);
      if (p.contactHits[id] >= (k.schwelle || KONTAKT_SCHWELLE) && meet(p, id)) met.push(id);
    });
    return met;
  }
  /** Kontakt schon um Rat gefragt? Jede Person hilft nur einmal pro Spiel. */
  const contactSpent = (p, id) => { const u = (p.contactUsed || {})[id]; return Array.isArray(u) ? u.length > 0 : !!u; };
  /** Bekannte Kontakte, die bei dieser Frage helfen können (jede Person einmal pro Spiel). */
  function contactsFor(p, card) {
    return p.contacts.filter(id => (card.tags || []).some(t => KT()[id].tags.includes(t)) && !contactSpent(p, id));
  }
  /** Kontakt fragen: blendet eine falsche Antwort aus. */
  function useContact(state, p, id, card, hidden) {
    if (!contactsFor(p, card).includes(id)) return [];
    p.contactUsed[id] = true;
    const wrong = card.optionen.map((_, i) => i).filter(i => i !== card.korrekt && !(hidden || []).includes(i));
    return state.rng.shuffle(wrong).slice(0, 1);
  }

  /* ---------- Party: zwei Personen treffen sich auf einem Feld (nicht am Start) ---------- */
  const PARTY_BONUS = 1;
  /** Liefert die Person, die auf demselben Feld steht (oder null). */
  /** Jahreszeit der Feier nach Lebensphase; jede der vier Feiern gibt es höchstens einmal pro Spiel. */
  const PARTY_SEASON = { start: 'fruehling', ausbildung: 'fruehling', studium: 'fruehling', festanstellung: 'sommer', experte: 'sommer', fuehrung: 'sommer',
    weiterbildung: 'herbst', projekt: 'herbst', geschaeftsleitung: 'herbst', ruhestand: 'winter' };
  const partySeason = p => PARTY_SEASON[(nodeOf(p) && nodeOf(p).phase) || p.phase] || 'sommer';
  function partyPartner(state, p) {
    if (state.players.length < 2 || p.node === B.START) return null;
    if ((state.partiesDone || []).includes(partySeason(p))) return null;
    return state.players.find(q => q !== p && q.node === p.node) || null;
  }
  /** Beide +1 Kompetenz; jede Seite stellt der anderen einen Kontakt vor, den sie noch nicht kennt. */
  function party(state, p, other) {
    apply(p, { k: PARTY_BONUS }); apply(other, { k: PARTY_BONUS });
    const share = (from, to) => {
      const c = (from.contacts || []).filter(id => !(to.contacts || []).includes(id));
      if (!c.length) return null;
      const id = c[state.rng.int(0, c.length - 1)];
      return meet(to, id) ? id : null;
    };
    const toP = share(other, p), toOther = share(p, other);
    p.parties = (p.parties || 0) + 1; other.parties = (other.parties || 0) + 1;
    const season = partySeason(p);
    state.partiesDone = (state.partiesDone || []).concat(season);
    return { dk: PARTY_BONUS, toP, toOther, season };
  }

  /* ---------- Ruhestand: verschiedene Enden ---------- */
  const ENDINGS = {
    botschafter: { titel: 'KI-Botschafter im Unruhestand', icon: '🎤', text: 'Mit Fachwissen und einem großen Netzwerk bleibst du gefragt: Du hältst Vorträge, berätst Stadtwerke und Start-ups und erklärst auf Konferenzen, wie KI in der Energiewirtschaft verantwortungsvoll gelingt.' },
    dozent:      { titel: 'Gastdozent an der Hochschule', icon: '🎓', text: 'Dein Wissen hast du vorbildlich übergeben, und das hat sich herumgesprochen. Mit einem Lehrauftrag zu KI in der Energiewirtschaft zeigst du Studierenden, was in keinem Lehrbuch steht: wie KI im echten Kraftwerksalltag funktioniert und wo ihre Grenzen liegen.' },
    zeitzeuge:   { titel: 'Zeitzeuge und Kraftwerksführer', icon: '🦺', text: 'Niemand kennt die Ingelheimer Aue so gut wie du. Als Zeitzeuge führst du Schulklassen und Besuchergruppen über das Gelände, erzählst vom alten Kraftwerk und zeigst, wie Energiewende und KI heute zusammenspielen.' },
    reise:       { titel: 'Unterwegs im Wohnmobil', icon: '🚐', text: 'Die Karriere war ein voller Erfolg. Jetzt geht es im Wohnmobil die Küsten Europas entlang, mit gelegentlichen Postkarten ans alte Team.' },
    garten:      { titel: 'Feierabend im Schrebergarten', icon: '🌻', text: 'Tomaten, Sonnenblumen und eine Bank mit Blick auf den Rhein: Im Schrebergarten genießt du den verdienten Ruhestand.' }
  };
  const REISE_SCORE = 30, BOTSCHAFTER_SCORE = 34;
  /** Bestimmt das Ende aus Laufbahn, Netzwerk, Meilenstein M4 und Wertung. */
  function ending(p) {
    const net = (p.contacts || []).length;
    const m4 = (p.album || []).find(a => a.szene === 'm4');
    const vorbildlich = m4 && m4.attempts === 1 && (p.gateFails || 0) === 0;
    if ((has(p, 'digital') || has(p, 'experte')) && net >= 4 && score(p) >= BOTSCHAFTER_SCORE) return 'botschafter';
    // Vorbildliche Wissensübergabe: ein eher theoretischer Weg (mind. zwei von Studium, Fachlaufbahn, Digital & Wärme)
    // führt an die Hochschule, ein praktischer Weg auf Führungen über die Ingelheimer Aue
    if (vorbildlich && net >= 2) return ['studium', 'experte', 'digital'].filter(t => has(p, t)).length >= 2 ? 'dozent' : 'zeitzeuge';
    if (score(p) >= REISE_SCORE) return 'reise';
    return 'garten';
  }

  /* ---------- Kompetenz-Börse ---------- */
  function buyPerk(state, p, id) {
    const def = PERKS[id];
    if (!def) return { ok: false, reason: 'unbekannt' };
    if (owns(p, id)) return { ok: false, reason: 'schon gekauft' };
    if (p.k < def.cost) return { ok: false, reason: 'zu wenig Kompetenz' };
    p.k -= def.cost;
    p.perks[id] = { uses: id === 'assistent' ? ASSISTENT_USES : null, phasesUsed: [] };
    if (id === 'mentor') p.shield += MENTOR_SHIELD;
    return { ok: true, cost: def.cost };
  }
  const canWish = p => owns(p, 'wunsch') && !p.perks.wunsch.phasesUsed.includes(p.phase);
  function useWish(state, p, value) {
    if (!canWish(p)) throw new Error('Wunschzahl nicht verfügbar');
    p.perks.wunsch.phasesUsed.push(p.phase);
    return Math.max(1, Math.min(SPIN_MAX, value | 0));
  }
  const jokersLeft = p => owns(p, 'assistent') ? p.perks.assistent.uses : 0;
  /** KI-Assistent: liefert zwei falsche Antwortindizes zum Ausblenden. */
  function useJoker(state, p, card) {
    if (!jokersLeft(p)) return [];
    p.perks.assistent.uses--;
    const wrong = card.optionen.map((_, i) => i).filter(i => i !== card.korrekt);
    return state.rng.shuffle(wrong).slice(0, 2);
  }

  function resolveGate(state, p, gate, results) {
    const correctCount = results.filter(Boolean).length;
    const passed = correctCount >= GATE_MIN_CORRECT;
    if (passed) {
      if (!p.gatesPassed.includes(gate.id)) {
        p.gatesPassed.push(gate.id);
        p.album.push({ szene: gate.szene || gate.id, round: state.round, attempts: (p.gateTries || 0) + 1 });
      }
      p.gateTries = 0;
      p.gatePending = false;
      apply(p, { k: GATE_PASS_BONUS });
    } else {
      p.gatePending = true;
      p.gateFails = (p.gateFails || 0) + 1;
      p.gateTries = (p.gateTries || 0) + 1;
    }
    return { passed, correctCount, total: results.length, bonus: passed ? GATE_PASS_BONUS : 0 };
  }

  /* ---------- Zugfolge ---------- */

  function beginTurn(state) {
    const p = current(state);
    if (p.skip > 0) { p.skip--; return { kind: 'skip' }; }
    if (p.gatePending) return gateEncounter(state, p, nodeOf(p).gate);
    return { kind: 'roll' };
  }

  function endTurn(state) {
    if (state.players.every(p => p.finished)) { state.phase = 'DONE'; return state; }
    const n = state.players.length;
    let i = state.current;
    do { i = (i + 1) % n; } while (state.players[i].finished);
    if (i <= state.current) state.round++;
    state.current = i;
    return state;
  }

  function ranking(state) {
    return state.players.slice().sort((a, b) =>
      score(b) - score(a) || (a.finishOrder || 99) - (b.finishOrder || 99));
  }

  FA.engine = { LERNFELDER, lernfeldOf, learnReport, takeAudit, nextAuditAt, AUDIT_STEP, contactSpent, beam,
    TRACKS, PORTFOLIO_BONUS, PERKS, ENDINGS, PARTY_BONUS, party, partyPartner, REISE_SCORE, KONTAKT_SCHWELLE, ending, scheduleFolgen, takeFolge, backSteps, noteTopics, contactsFor, useContact, buyPerk, canWish, useWish, jokersLeft, useJoker, setback, SETBACK_MAX, profile, branchProjects, PLAYER_COLORS, FINISH_BONUS, GATE_PASS_BONUS, GATE_QUESTIONS, GATE_MIN_CORRECT, SPIN_MAX,
    createGame, current, score, nodeOf, draw, drawForPhase, shuffledOrder, spin, options, stepTo, mustStop,
    moveSimple, finish, resolveField, gateEncounter, evaluateQuestion, evaluateScenario,
    evaluateProject, evaluatePractice, applyEvent, resolveGate, beginTurn, endTurn, ranking
  };
})(globalThis);
