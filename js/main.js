/* Kai unterwegs – Spielablauf (verbindet Engine und Oberfläche).
   URL-Parameter für die Entwicklung:  ?seed=123  (reproduzierbar)   ?debug  (Drehwert erzwingen, Figur beamen) */
(function (root) {
  'use strict';
  const FA = root.FA;
  const E = FA.engine;
  const B = FA.board;
  const M = FA.ui.modal;
  const { h, sleep, reducedMotion } = FA.ui;

  const params = new URLSearchParams(location.search);
  const seedParam = params.has('seed') ? Number(params.get('seed')) : undefined;

  let state = null;
  let ui = null;
  const visual = {};   // angezeigter Knoten je Spieler (für die Schrittanimation)

  const fmt = d => [d.dk ? (d.dk > 0 ? '+' : '') + d.dk + ' K' : '', d.dr ? (d.dr > 0 ? '+' : '') + d.dr + ' R' : ''].filter(Boolean).join(', ');
  const text = t => h('p', { class: 'q' }, t);

  async function showAt(p, id, ms) {
    visual[p.id] = id;
    ui.setTokens(state, visual);
    if (!reducedMotion()) await sleep(ms || 200);
  }
  async function animatePath(p, path) {
    for (const id of path) await showAt(p, id);
    visual[p.id] = p.node;
  }
  /** Rückschritt: Figur schwitzt, rutscht Feld für Feld rückwärts. */
  async function animateSetback(p, path) {
    ui.emote(p, 'sweat', '-' + path.length);
    if (!reducedMotion()) await sleep(550);
    ui.setMode(p, 'back');
    for (const id of path) await showAt(p, id, 300);
    ui.setMode(p, null);
    visual[p.id] = p.node;
  }

  /** KI-Assistent für eine Frage (falls gekauft und noch verfügbar). */
  function joker(p, card) {
    const left = E.jokersLeft(p);
    return left ? { left, use: () => { const hide = E.useJoker(state, p, card); ui.log(p.name + ' fragt den KI-Assistenten'); ui.render(state, visual); return hide; } } : null;
  }

  /* ---------- Meilenstein-Test ---------- */
  async function runGate(p, enc) {
    const results = [], met = [];
    for (let i = 0; i < enc.cards.length; i++) {
      const card = enc.cards[i];
      const order = E.shuffledOrder(state, card.optionen.length);
      const r = await M.question({
        card, kind: 'gate', order,
        sub: enc.gate.titel + ' · ' + enc.gate.untertitel + ' · Frage ' + (i + 1) + '/' + enc.cards.length,
        evaluate: c => E.evaluateQuestion(state, p, card, c), joker: joker(p, card), contacts: contactsHelp(p, card)
      });
      results.push(r.correct);
      met.push(...(r.kontakte || []));
      ui.render(state, visual);
    }
    const res = E.resolveGate(state, p, enc.gate, results);
    ui.render(state, visual);
    await meetContacts(p, met);
    if (res.passed) {
      ui.log(p.name + ' besteht ' + enc.gate.titel + ' (' + res.correctCount + '/' + res.total + ')');
      ui.celebrate(p.node);
      if (!reducedMotion()) await sleep(1400);
      await M.info({ kind: 'gate', sub: enc.gate.titel, title: 'Meilenstein geschafft! 🚩', art: FA.ui.scenes.canvas(enc.gate.szene),
        body: text(res.correctCount + ' von ' + res.total + ' Fragen richtig. Bonus: +' + res.bonus + ' Kompetenz. ' + enc.gate.untertitel + ': erreicht!'), button: 'Weiter' });
      if (enc.gate.id === 'm1') {   // Kompetenz-Börse nur einmal: nach Meilenstein 1
        await M.shop({ p, perks: E.PERKS, sub: enc.gate.titel, buy: id => {
          const r = E.buyPerk(state, p, id);
          if (r.ok) { ui.log(p.name + ' investiert ' + r.cost + ' K: ' + E.PERKS[id].label); ui.render(state, visual); }
          return r;
        } });
      }
    } else {
      ui.log(p.name + ' fällt durch ' + enc.gate.titel + ' – Wiederholung');
      await M.info({ kind: 'gate', sub: enc.gate.titel, title: 'Noch nicht bestanden',
        body: text('Keine Frage richtig. Du bleibst auf dem Meilenstein und wiederholst den Test in deinem nächsten Zug mit neuen Fragen.'), button: 'Verstanden' });
    }
  }

  /** Kontakte aus dem Netzwerk, die bei dieser Frage helfen können. */
  function contactsHelp(p, card) {
    const KT = FA.KONTAKTE || {};
    return E.contactsFor(p, card).map(id => ({ id, name: KT[id].name, rolle: KT[id].rolle, icon: KT[id].icon, tipp: 'Die eine Antwort kannst du streichen.',
      use: hidden => { const hide = E.useContact(state, p, id, card, hidden); ui.log(p.name + ' fragt ' + KT[id].name); ui.render(state, visual); return hide; } }));
  }
  /** Zeigt neu kennengelernte Kontakte nacheinander. */
  async function meetContacts(p, ids, why) {
    for (const id of ids || []) { await M.kontakt(id, why); ui.render(state, visual); }
  }
  /** Kapitelkarte beim ersten Betreten einer Lebensphase. */
  const seenChapters = {};   // je Person
  async function chapterCheck(p) {
    const ph = p.phase, seen = seenChapters[p.id] = seenChapters[p.id] || new Set(['start']);
    if (!B.PHASES[ph] || seen.has(ph)) return;
    seen.add(ph);
    ui.render(state, visual);
    await FA.ui.chapter.show({ n: seen.size - 1, phase: ph, label: B.PHASES[ph].label, season: FA.iso.SEASON_OF[ph], color: B.PHASES[ph].color, who: state.players.length > 1 ? p.name : '' });
  }

  /** Party, wenn zu zweit beide Figuren auf demselben Feld stehen (nicht am Start). */
  async function partyCheck(p) {
    const other = E.partyPartner(state, p);
    if (!other) return;
    const res = E.party(state, p, other), season = res.season;
    ui.celebrate(p.node); ui.emote(p, 'heart'); ui.emote(other, 'heart');
    ui.render(state, visual);
    ui.log(p.name + ' und ' + other.name + ' feiern zusammen');
    if (!reducedMotion()) await sleep(900);
    await M.party({ p, other, res, season });
    ui.render(state, visual);
  }

  /* ---------- Begegnung auf einem Feld ---------- */
  async function handleEncounter(p, enc) {
    switch (enc.kind) {
      case 'frage': {
        const card = enc.card;
        const kind = card.thema === 'strategie' ? 'strategie' : 'wissen';
        const order = E.shuffledOrder(state, card.optionen.length);
        const r = await M.question({ card, kind, order, sub: p.name + ' · ' + B.PHASES[p.phase].label, joker: joker(p, card), contacts: contactsHelp(p, card),
          evaluate: c => { const res = E.evaluateQuestion(state, p, card, c); if (!res.correct) res.setback = E.setback(state, p); return res; } });
        ui.log(p.name + ': ' + (r.correct ? 'richtig' : 'falsch') + (r.dk ? ' (' + fmt(r) + ')' : ''));
        if (r.correct) ui.emote(p, 'star');
        if (r.setback && r.setback.path.length) { await animateSetback(p, r.setback.path); ui.render(state, visual); }
        await meetContacts(p, r.kontakte);
        break;
      }
      case 'szenario': {
        const r = await M.scenario({ card: enc.card, sub: p.name + ' · ' + B.PHASES[p.phase].label, evaluate: i => E.evaluateScenario(state, p, enc.card, i) });
        ui.log(p.name + ': Szenario „' + enc.card.titel + '" (' + (fmt(r) || '±0') + ')');
        await meetContacts(p, r.kontakte);
        break;
      }
      case 'praxis': {
        const r = await M.practice({ card: enc.card, sub: p.name + ' · ' + B.PHASES[p.phase].label, evaluate: n => E.evaluatePractice(state, p, enc.card, n) });
        ui.log(p.name + ': Praxis „' + enc.card.titel + '" (' + (fmt(r) || '±0') + ')');
        await meetContacts(p, r.kontakte);
        break;
      }
      case 'projekt': {
        const r = await M.projekt({ card: enc.card, sub: p.name, evaluate: i => E.evaluateProject(state, p, enc.card, i) });
        ui.log(p.name + ': Projekt „' + enc.card.titel + '" ' + (r.abgeschlossen ? 'abgeschlossen' : r.ergebnis === 'teil' ? 'verzögert' : 'im Stocken') + ' (' + (fmt(r) || '±0') + ')');
        break;
      }
      case 'zahltag':
        await M.info({ kind: 'zahltag', sub: p.name, title: 'Zahltag! 💶',
          body: text('Dein Know-how zahlt sich aus: +' + enc.dk + ' Kompetenz.'), button: 'Super' });
        ui.log(p.name + ': Zahltag (+' + enc.dk + ' K)');
        break;
      case 'ereignis': {
        let res;
        if (enc.card.wahl) {
          res = await M.eventChoice({ card: enc.card, sub: p.name + ' · ' + B.PHASES[p.phase].label, evaluate: i => E.applyEvent(state, p, enc.card, i) });
        } else {
          res = E.applyEvent(state, p, enc.card);
          await M.event({ card: enc.card, effekt: { k: res.dk, r: res.dr, skip: res.skip, move: res.move ? (res.move.path.length * Math.sign(enc.card.effekt.move)) : 0 } });
        }
        ui.log(p.name + ': Lebensereignis „' + enc.card.titel + '"');
        ui.render(state, visual);
        if (res.move) {
          await animatePath(p, res.move.path);
          await chapterCheck(p);
          await afterMove(p, res.move, false);
        }
        break;
      }
      case 'gate':
        await runGate(p, enc);
        break;
      default:
        break;
    }
    ui.render(state, visual);
  }

  /** full=true: Feld normal auflösen (nach dem Drehen). full=false: nach Ereignis-Bewegung nur Ziel/Meilenstein. */
  async function afterMove(p, mv, full) {
    if (E.nodeOf(p).key === 'ziel') {
      const fin = E.finish(state, p);
      ui.render(state, visual);
      ui.log(p.name + ' geht in den Ruhestand');
      ui.celebrate(p.node);
      if (!reducedMotion()) await sleep(1600);
      const late = state.players.length > 1 && !fin.bonus, firstP = state.players.find(q => q.finishOrder === 1);
      await M.info({ kind: 'ziel', sub: p.name, title: 'Feierabend! 🏡',
        art: FA.ui.scenes.canvas('end-' + fin.ending),
        body: text((late ? firstP.name + ' war schneller im Ziel – für dich gibt es leider keinen Zielbonus mehr.' : 'Zielbonus: +' + fin.bonus + ' Kompetenz' + (state.players.length > 1 ? ' – du bist zuerst angekommen!' : '.')) + (fin.portfolio ? ' Portfolio komplett: +' + fin.portfolio + ' Kompetenz!' : '') + ' Dein Weg führt dich ' + ({ garten: 'in den Schrebergarten', dozent: 'als Gastdozent an die Hochschule', zeitzeuge: 'als Zeitzeuge auf Führungen über die Aue', reise: 'auf große Reise', botschafter: 'als KI-Botschafter auf die Bühne' })[fin.ending] + '.'), button: 'Weiter' });
      await partyCheck(p);
      return;
    }
    await partyCheck(p);
    if (full || mv.gate) await handleEncounter(p, E.resolveField(state, p));
  }

  /* ---------- Bewegung mit Wegewahl ---------- */
  async function moveWithChoices(p, steps) {
    let remaining = steps;
    while (remaining > 0) {
      const opts = E.options(state, p);
      if (!opts.length) break;
      let id = opts[0];
      if (opts.length > 1) {
        const fork = E.nodeOf(p).fork;
        const i = await M.choose({ fork, sub: p.name + ' · ' + remaining + ' Feld(er) übrig', kind: 'start' });
        id = opts[i];
        ui.log(p.name + ' wählt: ' + fork.options[i].label + (fork.options[i].track ? ' – Profil „' + E.TRACKS[fork.options[i].track].label + '"' : ''));
      }
      E.stepTo(state, p, id);
      await showAt(p, id);
      remaining--;
      if (E.mustStop(state, p)) break;
    }
    visual[p.id] = p.node;
  }

  /* ---------- Ein Zug ---------- */
  let lastTurnId = null;
  async function playTurn() {
    const p = E.current(state);
    ui.render(state, visual);
    if (state.players.length > 1 && lastTurnId !== p.id) { lastTurnId = p.id; await ui.announce(p.name + ' ist dran', p.color); }
    const t = E.beginTurn(state);

    if (t.kind === 'skip') {
      ui.log(p.name + ' setzt aus');
      await M.info({ kind: 'ereignis', sub: p.name, title: p.name + ' setzt aus', body: text('Diese Runde passiert nichts. Beim nächsten Zug geht es weiter.'), button: 'OK' });
    } else if (t.kind === 'gate') {
      ui.log(p.name + ' wiederholt ' + t.gate.titel);
      await M.info({ kind: 'gate', sub: t.gate.titel, title: 'Nachsitzen: ' + t.gate.untertitel, body: text(p.name + ', du wiederholst den Meilenstein-Test mit neuen Fragen.'), button: 'Los' });
      await runGate(p, t);
    } else {
      const f = E.takeFolge(state, p);
      if (f) {
        ui.render(state, visual);
        ui.log(p.name + ': Spätfolge „' + f.card.titel + '"');
        await M.folge(f, p.name + ' · ' + B.PHASES[p.phase].label);
        if (f.move && f.move.path.length) { await animatePath(p, f.move.path); ui.render(state, visual); }
        if (f.kontakt) await meetContacts(p, [f.kontakt], 'Deine kluge Entscheidung hat sich herumgesprochen.');
        ui.render(state, visual);
      }
      ui.setStatus(p.name + ', du bist dran.');
      let forced = await ui.waitRoll(E.canWish(p));
      while (forced && forced.beam) {   // Debug: Beamen kostet keinen Zug
        E.beam(state, p, forced.beam);
        visual[p.id] = p.node;
        ui.setTokens(state, visual); ui.render(state, visual);
        ui.log('🛸 ' + p.name + ' gebeamt nach ' + forced.beam);
        await chapterCheck(p);
        if (forced.trigger) await afterMove(p, { gate: false }, true);
        if (state.phase === 'DONE' || p.finished) return E.endTurn(state);
        await auditCheck(p);
        if (p.skip > 0) return E.endTurn(state);
        ui.render(state, visual);
        ui.setStatus(p.name + ', du bist dran.');
        forced = await ui.waitRoll(E.canWish(p));
      }
      ui.setStatus('');
      let value;
      if (forced === 'wish') {
        value = E.useWish(state, p, await M.pickNumber());
        ui.log(p.name + ' nutzt die Wunschzahl');
        ui.render(state, visual);
      } else value = forced || E.spin(state);
      await ui.animateWheel(value);
      ui.log(p.name + ' dreht ' + value);
      await moveWithChoices(p, value);
      await chapterCheck(p);
      await afterMove(p, { gate: false }, true);
    }
    await auditCheck(p);
    E.endTurn(state);
  }

  /** Risiko mit Folgen: Ab 4, 8, 12 … Risikopunkten prüft die Informationssicherheit – eine Runde aussetzen. */
  async function auditCheck(p) {
    const au = E.takeAudit(state, p);
    if (!au) return;
    ui.render(state, visual);
    ui.emote(p, 'sweat');
    ui.log('🔎 ' + p.name + ': Sicherheitsprüfung Nr. ' + au.nr);
    await M.audit(p, au);
    ui.render(state, visual);
  }

  /* ---------- Start ---------- */
  async function start() {
    ui = FA.ui.createUI(document.getElementById('app'), {
      debug: params.has('debug'),
      onRules: () => M.rules(),
      onBadges: () => M.badges(),
      onNew: () => { if (window.confirm('Neues Spiel starten? Der aktuelle Spielstand geht verloren.')) location.reload(); }
    });
    if (!/[?&](debug|notitle)\b/.test(location.search)) await FA.ui.title.show();
    const names = await M.setup();
    state = E.createGame({ names, seed: seedParam });
    FA.game = state;
    state.players.forEach(p => { visual[p.id] = p.node; });
    ui.log('Karriere gestartet. Viel Erfolg, ' + names.join(' und ') + '!');
    ui.render(state, visual);

    while (state.phase !== 'DONE') await playTurn();

    ui.render(state, visual);
    const order = E.ranking(state), multi = order.length > 1;
    if (multi) await M.ranking(order, E.score, state.round);
    for (let i = 0; i < order.length; i++) {
      const pl = order[i];
      const award = FA.badges.evaluate(pl, { rounds: state.round, score: E.score(pl) });
      award.newly.forEach(b => ui.log('Abzeichen: ' + b.titel));
      await M.end(pl, E.score, state.round, award, { multi, next: i < order.length - 1 ? 'Weiter zu ' + order[i + 1].name : 'Neues Spiel' });
    }
    location.reload();
  }

  document.addEventListener('DOMContentLoaded', start);
})(globalThis);
