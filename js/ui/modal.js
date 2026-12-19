/* Kai unterwegs – Dialoge (Karten, Setup, Regeln, Endwertung) auf Basis von <dialog>.
   Alle Funktionen liefern ein Promise, das nach dem Schließen mit dem Ergebnis auflöst. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h } = FA.ui;
  const B = FA.board;

  const META = Object.assign({}, B.TYPES, { folge: { icon: '⏳', label: 'Spätfolge' }, netzwerk: { icon: '🤝', label: 'Netzwerk' }, party: { icon: '🎉', label: 'Party' }, pruefung: { icon: '🔎', label: 'Sicherheitsprüfung' } });

  /** Öffnet einen modalen Dialog. build(close) liefert den Inhalt; close(wert) schließt. */
  function show(build, opts) {
    opts = opts || {};
    return new Promise(resolve => {
      const d = document.createElement('dialog');
      d.className = 'modal';
      let result;
      let done = false;
      const close = v => { done = true; result = v; d.close(); };
      d.append(build(close));
      // ESC soll Pflichtkarten nicht wegklicken (Chrome schließt beim zweiten ESC trotzdem -> wieder öffnen)
      d.addEventListener('cancel', e => { if (!opts.dismissable) e.preventDefault(); });
      d.addEventListener('close', () => {
        if (!done && !opts.dismissable) { d.showModal(); return; }
        d.remove();
        resolve(result);
      });
      document.body.append(d);
      d.showModal();
    });
  }

  /* ---------- Bausteine ---------- */

  function head(kind, sub, card) {
    const m = META[kind];
    return h('header', { class: 'card-head t-' + kind },
      h('span', { class: 'badge' }, m.icon + ' ' + m.label),
      sub ? h('span', { class: 'sub' }, sub) : null,
      card && card.dummy
        ? h('span', { class: 'badge dummy', title: 'Dieser Inhalt ist ein Platzhalter und noch nicht fachlich abgestimmt.' }, 'Platzhalter')
        : null);
  }

  function chip(text, tone) { return h('span', { class: 'chip ' + tone }, text); }

  function chips(e) {
    const out = [];
    if (e.k) out.push(chip((e.k > 0 ? '+' : '') + e.k + ' Kompetenz', e.k > 0 ? 'good' : 'bad'));
    if (e.r) out.push(chip((e.r > 0 ? '+' : '') + e.r + ' Risiko', e.r > 0 ? 'bad' : 'good'));
    if (e.move) out.push(chip(e.move > 0 ? '↗ ' + e.move + ' Feld(er) vor' : '↙ ' + (-e.move) + ' Feld(er) zurück', e.move > 0 ? 'good' : 'bad'));
    if (e.skip) out.push(chip('⏸ eine Runde aussetzen', 'bad'));
    return h('div', { class: 'chips' }, out);
  }

  /* ---------- Karten ---------- */

  /** Wissens-/Strategiefrage. evaluate(originalIndex) -> {correct, dk}. Resolve: Ergebnis von evaluate. */
  /** Themenbild über Frage/Szenario (passend zu den Tags der Karte). */
  function vignette(card) {
    const S = FA.ui.scenes;
    if (!S || !S.topicOf) return null;
    const c = S.canvas(S.topicOf(card));
    if (c) c.classList.add('vignette');
    return c;
  }
  function question({ card, kind, sub, order, evaluate, joker, contacts }) {
    return show(close => {
      let answered = false;
      let result = null;
      const list = h('div', { class: 'options' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const next = h('button', { class: 'btn primary', type: 'button', hidden: true, onclick: () => close(result) }, 'Weiter');
      order.forEach((orig, pos) => {
        list.append(h('button', {
          class: 'option', type: 'button',
          onclick: ev => {
            if (answered) return;
            answered = true;
            result = evaluate(orig);
            [...list.children].forEach((b, i) => {
              b.disabled = true;
              if (order[i] === card.korrekt) b.classList.add('correct');
            });
            if (!result.correct) ev.currentTarget.classList.add('wrong');
            fb.append(
              h('p', { class: 'verdict ' + (result.correct ? 'ok' : 'no') }, result.correct ? 'Richtig!' : 'Leider falsch.'),
              result.correct ? null : h('p', null, 'Richtig wäre: ', h('strong', null, card.optionen[card.korrekt])),
              card.erklaerung ? h('p', { class: 'expl' }, card.erklaerung) : null,
              chips({ k: result.dk, r: result.dr }),
              result.setback ? h('p', { class: 'setback' }, result.setback.path.length
                ? '⬅ Zurück auf dem Karriereweg: ' + result.setback.path.length + (result.setback.path.length === 1 ? ' Feld.' : ' Felder.')
                : '🛡 Glück gehabt: Hinter eine Abzweigung oder einen Meilenstein geht es nicht zurück.') : null);
            if (jbtn) jbtn.disabled = true;
            cbtns.forEach(b => { b.disabled = true; });
            next.hidden = false;
            next.focus();
          }
        }, h('span', { class: 'letter', 'aria-hidden': 'true' }, 'ABCD'[pos]), h('span', { class: 'otext' }, card.optionen[orig])));
      });
      const jbtn = joker && joker.left > 0 ? h('button', {
        class: 'btn ghost joker', type: 'button', title: 'Blendet zwei falsche Antworten aus',
        onclick: () => {
          const hide = joker.use();
          [...list.children].forEach((b, i) => { if (hide.includes(order[i])) { b.disabled = true; b.classList.add('struck'); } });
          jbtn.disabled = true; jbtn.textContent = '🤖 Assistent hat geholfen';
        }
      }, '🤖 KI-Assistent (' + joker.left + '×)') : null;
      const hidden = [];
      const cbtns = (contacts || []).map(c => {
        const b = h('button', { class: 'btn ghost contact-help', type: 'button', title: c.rolle + ': blendet eine falsche Antwort aus (nur einmal im Spiel)',
          onclick: () => {
            const hide = c.use([...list.children].filter(x => x.classList.contains('struck')).map(x => order[[...list.children].indexOf(x)]));
            [...list.children].forEach((x, i) => { if (hide.includes(order[i])) { x.disabled = true; x.classList.add('struck'); } });
            cbtns.forEach(o => { o.disabled = true; });
            b.textContent = c.icon + ' ' + c.name + ': „' + c.tipp + '“';
          } }, FA.ui.scenes.portrait(c.id, true), ' ' + c.name + ' fragen');
        return b;
      });
      return h('div', { class: 'card' },
        head(kind, sub, card),
        h('div', { class: 'card-body' },
          vignette(card), h('p', { class: 'q' }, card.text), list, fb, h('div', { class: 'actions' }, cbtns, jbtn, next)));
    });
  }

  /** Szenario. evaluate(index) -> {dk, dr, feedback}. */
  function scenario({ card, sub, evaluate }) {
    return show(close => {
      let answered = false;
      let result = null;
      const list = h('div', { class: 'options' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const next = h('button', { class: 'btn primary', type: 'button', hidden: true, onclick: () => close(result) }, 'Weiter');
      card.optionen.forEach((o, i) => {
        list.append(h('button', {
          class: 'option', type: 'button',
          onclick: ev => {
            if (answered) return;
            answered = true;
            result = evaluate(i);
            [...list.children].forEach(b => { b.disabled = true; });
            ev.currentTarget.classList.add('chosen');
            fb.append(h('p', { class: 'expl' }, result.feedback), chips({ k: result.dk, r: result.dr }));
            next.hidden = false;
            next.focus();
          }
        }, h('span', { class: 'letter', 'aria-hidden': 'true' }, 'ABC'[i]), h('span', { class: 'otext' }, o.text)));
      });
      return h('div', { class: 'card' },
        head('szenario', sub, card),
        h('div', { class: 'card-body' },
          vignette(card), h('h2', { class: 'card-title' }, card.titel),
          h('p', { class: 'q' }, card.text), list, fb, h('div', { class: 'actions' }, next)));
    });
  }

  /** Praxisaufgabe mit Checkliste. evaluate(anzahlAbgehakt) -> {dk}. */
  function practice({ card, sub, evaluate }) {
    return show(close => {
      let result = null;
      const boxes = card.checkliste.map(t =>
        h('label', { class: 'check' }, h('input', { type: 'checkbox' }), h('span', null, t)));
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const next = h('button', { class: 'btn primary', type: 'button', hidden: true, onclick: () => close(result) }, 'Weiter');
      const submit = h('button', {
        class: 'btn primary', type: 'button',
        onclick: () => {
          const n = boxes.filter(l => l.querySelector('input').checked).length;
          result = evaluate(n);
          boxes.forEach(l => { l.querySelector('input').disabled = true; });
          submit.hidden = true;
          fb.append(
            h('p', { class: 'verdict ok' }, n + ' von ' + boxes.length + ' Punkten erfüllt.'),
            card.hinweis ? h('p', { class: 'expl' }, card.hinweis) : null,
            chips({ k: result.dk }));
          next.hidden = false;
          next.focus();
        }
      }, 'Selbsteinschätzung abgeben');
      return h('div', { class: 'card' },
        head('praxis', sub, card),
        h('div', { class: 'card-body' },
          h('h2', { class: 'card-title' }, card.titel),
          h('p', { class: 'q' }, card.aufgabe),
          h('p', { class: 'muted' }, 'Hake ab, was du erfüllt hast (ehrliche Selbsteinschätzung):'),
          h('div', { class: 'checks' }, boxes), fb,
          h('div', { class: 'actions' }, submit, next)));
    });
  }

  /** Ereigniskarte. effektResult = Ergebnis von applyEvent (nur zur Anzeige). */
  function event({ card, effekt }) {
    return show(close => h('div', { class: 'card' },
      head('ereignis', 'Ereignis', card),
      h('div', { class: 'card-body' },
        eventArt(card),
        h('h2', { class: 'card-title' }, card.titel),
        h('p', { class: 'q' }, card.text),
        chips(effekt),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'OK')))));
  }

  /** Party: beide Personen stehen auf demselben Feld. */
  const PARTY = {
    fruehling: { titel: 'Maifest im Campus-Garten', text: 'Unter dem Maibaum wird gegrillt' },
    sommer: { titel: 'Sommerfest am Rheinufer', text: 'Am Rhein gibt es Lichterketten, Musik und den KMW-Foodtruck' },
    herbst: { titel: 'Weinfest auf der Aue', text: 'Am Weinstand gibt es rheinhessischen Wein und Zwiebelkuchen' },
    winter: { titel: 'Weihnachtsfeier', text: 'Unter dem Lichterbaum gibt es Glühwein und Plätzchen' }
  };
  function party({ p, other, res, season }) {
    const P = PARTY[season] || PARTY.sommer, KT = FA.KONTAKTE || {};
    const intro = (who, to, id) => id ? h('li', null, '🤝 ' + who.name + ' stellt ' + to.name + ' ', h('b', null, KT[id].name), ' (' + KT[id].rolle + ') vor.') : null;
    const shared = [intro(other, p, res.toP), intro(p, other, res.toOther)].filter(Boolean);
    return show(close => h('div', { class: 'card' },
      head('party', p.name + ' & ' + other.name, null),
      h('div', { class: 'card-body' },
        FA.ui.scenes.canvas('party-' + season, { data: { a: { name: p.name, color: p.color }, b: { name: other.name, color: other.color } } }),
        h('h2', { class: 'card-title' }, '🎉 ' + P.titel),
        h('p', { class: 'q' }, p.name + ' und ' + other.name + ' landen auf demselben Feld. ' + P.text + ', und beim Feiern tauscht ihr Erfahrungen mit KI im Arbeitsalltag aus.'),
        h('p', null, 'Ihr lernt voneinander: ', h('b', null, 'beide +' + res.dk + ' Kompetenz'), '.'),
        shared.length ? h('ul', { class: 'party-intros' }, shared) : h('p', { class: 'hint' }, (p.contacts || []).length || (other.contacts || []).length ? 'Neue Kontakte gab es diesmal nicht – ihr kennt schon dieselben Leute.' : 'Eure Netzwerke sind noch leer – aber immerhin kennt ihr euch jetzt besser.'),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'Prost & weiter!')))));
  }

  /** Rangliste nach einem Spiel zu zweit. */
  function ranking(players, score, rounds) {
    const medals = ['🥇', '🥈', '🥉'];
    const EN = FA.engine.ENDINGS;
    const winner = players[0], tie = players.length > 1 && score(players[0]) === score(players[1]);
    return show(close => h('div', { class: 'card' },
      head('ziel', 'Endwertung · ' + rounds + ' Runden', null),
      h('div', { class: 'card-body' },
        h('h2', { class: 'card-title' }, tie ? 'Unentschieden!' : '🏆 ' + winner.name + ' gewinnt!'),
        h('ol', { class: 'ranking' }, players.map((p, i) => h('li', { style: { '--pc': p.color } },
          h('span', { class: 'medal', 'aria-hidden': 'true' }, medals[i] || ''),
          h('span', { class: 'swatch', 'aria-hidden': 'true' }, p.name[0].toUpperCase()),
          h('span', { class: 'rname' }, p.name, p.finishOrder === 1 ? h('small', { class: 'first' }, ' · zuerst im Ziel (+3)') : null),
          h('span', { class: 'rscore' }, 'Wertung ', h('b', null, score(p))),
          h('small', { class: 'rend' }, p.ending && EN[p.ending] ? EN[p.ending].icon + ' ' + EN[p.ending].titel : '')))),
        h('p', { class: 'hint' }, 'Gleich folgt für jede Person der eigene Werdegang mit Pinnwand und Abzeichen.'),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'Werdegänge ansehen')))));
  }

  /** Spätfolge einer früheren Entscheidung. */
  function folge(res, sub) {
    const c = res.card, mv = res.move && res.move.path ? res.move.path.length : 0;
    return show(close => h('div', { class: 'card' },
      head('folge', sub || '', null),
      h('div', { class: 'card-body' },
        FA.ui.scenes.canvas(c.ton === 'plus' ? 'folge-plus' : 'folge-minus'),
        h('p', { class: 'folge-badge ' + c.ton }, c.ton === 'plus' ? '⏳ Deine Entscheidung zahlt sich aus' : '⏳ Deine Entscheidung holt dich ein'),
        h('h2', { class: 'card-title' }, c.titel),
        res.quelle ? h('p', { class: 'rueckblick' }, 'Rückblick, vor ' + res.rounds + (res.rounds === 1 ? ' Runde' : ' Runden') + ': „' + res.quelle.titel + '“', res.wahl ? h('br') : null, res.wahl ? h('em', null, 'Deine Wahl: ' + res.wahl) : null) : null,
        h('p', { class: 'q' }, c.text),
        c.lehre ? h('p', { class: 'expl' }, '💡 ' + c.lehre) : null,
        chips({ k: res.dk, r: res.dr }),
        mv ? h('p', { class: 'setback' }, '⬅ ' + mv + (mv === 1 ? ' Feld' : ' Felder') + ' zurück.') : null,
        res.skip ? h('p', { class: 'setback' }, '⏸ Du setzt ' + res.skip + '× aus.') : null,
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'Weiter')))));
  }
  /** Neuer Kontakt im Kollegen-Netzwerk. */
  function kontakt(id, why) {
    const k = (FA.KONTAKTE || {})[id];
    const tl = { datenschutz: 'Datenschutz', personal: 'Personal', sicherheit: 'Sicherheit', 'shadow-ai': 'Schatten-KI', beschaffung: 'Beschaffung', llm: 'Sprachmodelle', rag: 'RAG', architektur: 'Architektur', ml: 'Machine Learning', fuehrung: 'Führung', organisation: 'Organisation', recht: 'Recht', regeln: 'Regeln', governance: 'Governance', strategie: 'KI-Strategie', lernen: 'Lernen', energie: 'Energie', qualitaet: 'Qualität', tools: 'Tools', entwicklung: 'Softwareentwicklung', dokumente: 'Dokumente', prozess: 'Prozesse', grundlagen: 'KI-Grundlagen', anwendung: 'KI-Anwendungen', wissen: 'Wissensmanagement', innovation: 'Innovation' };
    const topics = k.tags.map(t => tl[t]).filter(Boolean).slice(0, 4).join(', ');
    return show(close => h('div', { class: 'card' },
      head('netzwerk', 'Kollegen-Netzwerk', null),
      h('div', { class: 'card-body' },
        FA.ui.scenes.canvas('kontakt-' + id),
        h('h2', { class: 'card-title' }, '🤝 Neuer Kontakt: ' + k.name),
        h('p', { class: 'rolle' }, k.icon + ' ' + k.rolle),
        h('p', { class: 'q' }, '„' + k.zitat + '“'),
        h('p', null, why || 'Deine guten Antworten sind aufgefallen.', ' Ab jetzt kannst du ', h('b', null, k.name), ' einmal im Spiel um Rat fragen, wenn eine Frage zu ', h('b', null, topics), ' passt: Eine falsche Antwort wird ausgeblendet.'),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'Danke, ' + k.name + '!')))));
  }

  /** Illustration zum Lebensereignis, falls vorhanden. */
  const eventArt = card => FA.ui.scenes && FA.ui.scenes.has(card.id) ? FA.ui.scenes.canvas(card.id) : null;

  /** Allgemeiner Infodialog. */
  function info({ kind, title, sub, body, button, art }) {
    return show(close => h('div', { class: 'card' },
      head(kind || 'start', sub || '', null),
      h('div', { class: 'card-body' },
        art || null,
        title ? h('h2', { class: 'card-title' }, title) : null,
        body,
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, button || 'OK')))));
  }

  /** Sicherheitsprüfung wegen zu hohen Risikos. */
  function audit(p, au) {
    const hart = au.nr > 1;
    return info({ kind: 'pruefung', sub: p.name + ' · Risiko ' + (p.r + 1) + ' erreicht',
      art: FA.ui.scenes.canvas('pruefung'),
      title: hart ? '🔎 Schon wieder: Sicherheitsprüfung' : '🔎 Sicherheitsprüfung',
      body: h('div', null,
        h('p', { class: 'q' }, hart
          ? 'Dein Risiko ist erneut gestiegen. Die Informationssicherheit schaut sich deine KI-Nutzung noch einmal genau an: Freigaben, Datenflüsse, Zugänge.'
          : 'Zu viele riskante Entscheidungen sind aufgefallen. Die Informationssicherheit prüft deine KI-Nutzung: Welche Tools, welche Daten, welche Freigaben?'),
        chips({ r: au.dr }),
        h('p', { class: 'setback' }, '⏸ Du setzt eine Runde aus und setzt die Maßnahmen um.'),
        h('p', { class: 'hint' }, 'Nächste Prüfung ab ' + au.next + ' Risikopunkten. Tipp: Bei Szenarien die sichere Option wählen und Fragen zu Regeln und Datenschutz ernst nehmen.')),
      button: 'Maßnahmen umsetzen' });
  }

  /** Lernbilanz am Spielende: Trefferquote je Themenfeld, dazu ein Tipp fürs schwächste Feld. */
  function learnReport(p) {
    const rep = FA.engine.learnReport(p);
    const shown = rep.rows.filter(r => r.n > 0);
    if (!shown.length) return null;
    return h('section', { class: 'learn-report' },
      h('p', { class: 'field-label' }, '📚 Deine Lernbilanz'),
      h('ul', { class: 'learn-rows' }, shown.map(r => {
        const pc = Math.round(100 * r.quote), cls = pc >= 75 ? 'good' : pc >= 50 ? 'mid' : 'low';
        return h('li', { class: 'learn-row ' + cls, title: r.ok + ' von ' + r.n + ' gut gelöst' },
          h('span', { class: 'learn-label' }, r.icon + ' ' + r.label),
          h('span', { class: 'learn-bar' }, h('span', { class: 'learn-fill', style: { width: pc + '%' } })),
          h('span', { class: 'learn-num' }, r.ok + '/' + r.n));
      })),
      rep.strongest ? h('p', { class: 'q' }, '💪 Stark in: ', h('b', null, rep.strongest.label), '.') : null,
      rep.weakest ? h('p', { class: 'q' }, '🎯 Hier lohnt sich ein zweiter Blick: ', h('b', null, rep.weakest.label), ' – zum Beispiel mit: ', rep.weakest.tipp, '. ', h('span', { class: 'badge dummy', title: 'Die genannten Angebote sind Platzhalter und an die internen Schulungen anzupassen.' }, 'Platzhalter')) : h('p', { class: 'q' }, '🎯 Kein Themenfeld unter 75 % – stark!'),
      h('p', { class: 'hint' }, 'Gezählt werden Fragen (richtig/falsch) und Szenarien (beste Option gewählt).'));
  }

  /** Wegewahl an einer Abzweigung. fork = {titel, options:[{label, desc}]}. Resolve: gewählter Index. */
  function choose({ fork, sub, kind }) {
    return show(close => h('div', { class: 'card' },
      head(kind || 'start', sub || 'Abzweigung', null),
      h('div', { class: 'card-body' },
        h('h2', { class: 'card-title' }, '🔀 ' + fork.titel),
        h('div', { class: 'options' }, fork.options.map((o, i) => h('button', { class: 'option', type: 'button', onclick: () => close(i) },
          h('span', { class: 'letter', 'aria-hidden': 'true' }, 'AB'[i]),
          h('span', { class: 'otext' }, h('strong', null, o.label), h('br'), o.desc,
            o.track && FA.engine.TRACKS[o.track] ? h('span', { class: 'track' },
              h('b', null, FA.engine.TRACKS[o.track].icon + ' Profil „' + FA.engine.TRACKS[o.track].label + '"'),
              h('span', { class: 'plus' }, '＋ ' + FA.engine.TRACKS[o.track].plus),
              h('span', { class: 'minus' }, '－ ' + FA.engine.TRACKS[o.track].minus)) : null)))),
        h('p', { class: 'hint' }, 'Dein Profil gilt für den Rest der Karriere.'))));
  }

  /** Projektkarte: reale KMW-Fakten plus KI-Herausforderung. evaluate(index) -> {dk, dr, feedback, ergebnis}. */
  function projekt({ card, sub, evaluate }) {
    return show(close => {
      let answered = false;
      let result = null;
      const list = h('div', { class: 'options' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const next = h('button', { class: 'btn primary', type: 'button', hidden: true, onclick: () => close(result) }, 'Weiter');
      card.herausforderung.optionen.forEach((o, i) => {
        list.append(h('button', {
          class: 'option', type: 'button',
          onclick: ev => {
            if (answered) return;
            answered = true;
            result = evaluate(i);
            [...list.children].forEach(b => { b.disabled = true; });
            ev.currentTarget.classList.add(result.ergebnis === 'erfolg' ? 'correct' : result.ergebnis === 'teil' ? 'chosen' : 'wrong');
            fb.append(
              h('p', { class: 'verdict ' + (result.ergebnis === 'erfolg' ? 'ok' : 'no') },
                result.ergebnis === 'erfolg' ? '🏗️ Projekt erfolgreich abgeschlossen!' : result.ergebnis === 'teil' ? (result.abgeschlossen ? 'Projekt mit Verzögerung abgeschlossen – agil zählt es trotzdem.' : 'Teilerfolg: Projekt verzögert, noch nicht abgeschlossen.') : 'Das Projekt gerät ins Stocken.'),
              h('p', { class: 'expl' }, result.feedback), chips({ k: result.dk, r: result.dr }));
            next.hidden = false;
            next.focus();
          }
        }, h('span', { class: 'letter', 'aria-hidden': 'true' }, 'ABC'[i]), h('span', { class: 'otext' }, o.text)));
      });
      return h('div', { class: 'card' },
        head('projekt', sub, card),
        h('div', { class: 'card-body' },
          h('h2', { class: 'card-title' }, card.titel),
          h('ul', { class: 'facts' }, card.fakten.map(f => h('li', null, f))),
          h('p', { class: 'src' }, 'Quelle: ' + card.quelle + ' (Stand 18.12.2026). Die folgende Herausforderung ist fiktiv.'),
          h('p', { class: 'q' }, card.herausforderung.text), list, fb, h('div', { class: 'actions' }, next)));
    });
  }

  /* ---------- Setup, Regeln, Endwertung ---------- */

  function setup() {
    return show(close => {
      const input = h('input', { id: 'pname', type: 'text', maxlength: '20', class: 'name-input', value: '', placeholder: 'Dein Name', autocomplete: 'off' });
      const input2 = h('input', { id: 'pname2', type: 'text', maxlength: '20', class: 'name-input', value: '', placeholder: 'Leer lassen für ein Einzelspiel', autocomplete: 'off' });
      const form = h('form', {
        class: 'card-body',
        onsubmit: e => {
          e.preventDefault();
          const a = input.value.trim() || 'Du', b = input2.value.trim();
          close(b ? [a, b === a ? b + ' 2' : b] : [a]);
        }
      },
        h('h2', { class: 'card-title' }, 'Willkommen bei Kai unterwegs'),
        h('p', { class: 'q' }, 'Du beginnst deine Karriere bei der KMW: von der Ausbildung oder dem Studium über Festanstellung, Fachlaufbahn oder Teamleitung, Weiterbildung und große Projekte bis in die Geschäftsleitung und den Ruhestand. Auf jedem Abschnitt begleiten dich Fragen und Probleme rund um KI. Sammle Kompetenz, vermeide Risiko und komm gut in den Feierabend.'),
        h('p', { class: 'q' }, 'An drei Abzweigungen wählst du deine Laufbahn. Jede Wahl gibt dir ein Profil mit Vor- und Nachteilen.'),
        h('label', { class: 'field-label', for: 'pname' }, 'Wie heißt du?'), input,
        h('details', { class: 'duo' },
          h('summary', null, '👥 Zu zweit spielen (optional)'),
          h('label', { class: 'field-label', for: 'pname2' }, 'Name der zweiten Person'), input2,
          h('p', { class: 'hint' }, 'Ihr spielt abwechselnd am selben Rechner. Wer zuerst den Feierabend erreicht, bekommt +3 Kompetenz als Zielbonus – wer danach ankommt, geht leer aus.')),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'submit' }, 'Karriere starten')));
      setTimeout(() => input.focus(), 50);
      return h('div', { class: 'card' }, head('start', 'Neues Spiel', null), form);
    });
  }

  const LEGEND = {
    wissen: 'Frage zu KI im Allgemeinen. Richtig = Kompetenzpunkte (je nach Schwierigkeit).',
    strategie: 'Frage zur KI-Strategie bei KMW: Regeln, Entwicklungsschritte, Ansprechpartner.',
    szenario: 'Berufssituation mit drei Optionen. Jede Option wirkt auf Kompetenz und Risiko.',
    praxis: 'Kleine Aufgabe mit Checkliste und ehrlicher Selbsteinschätzung (bis zu 2 Kompetenz).',
    ereignis: 'Lebensereignis wie im Original: Hochzeit, Eigenheim, Nachwuchs, Glück und Pech. Bei vielen entscheidest du selbst – die Folgen zeigen sich danach.',
    projekt: 'Ein echtes KMW-Bauvorhaben mit KI-Herausforderung. Gute Entscheidung = Projekt abgeschlossen (Projektkarte). Die Nummer auf dem Feld steht auch am Gebäude.',
    zahltag: 'Zahltag: Dein Know-how zahlt sich aus (+1 Kompetenz).',
    gate: 'Pflicht-Stopp (Abschluss, Festanstellung, Karrieresprung, Wissensübergabe vor dem Ruhestand) mit 2 Fragen. Mindestens 1 richtig, sonst Wiederholung im nächsten Zug.',
    ziel: 'Ruhestand = Feierabend: +3 Kompetenz für die erste Person im Ziel (zu zweit geht die zweite leer aus). Hast du alle drei Projekte deines Projektzweigs abgeschlossen, gibt es +3 Portfolio-Bonus.'
  };

  function rules() {
    const COLK = { gate: 'gate', ziel: 'ziel' };
    const legend = Object.keys(LEGEND).map(key => h('li', null, h('span', { class: 'legend-chip', 'aria-hidden': 'true', style: { background: FA.iso.COL[COLK[key] || key] } }),
      h('div', null, h('strong', null, META[key].label), h('br'), LEGEND[key])));
    return info({
      kind: 'start', sub: 'Spielregeln', title: 'So funktioniert Kai unterwegs',
      body: [
        h('ol', { class: 'rules' },
          h('li', null, 'Dreh das Rad (1 bis 6) und zieh entlang des Karrierewegs.'),
          h('li', null, 'An Abzweigungen (Wegweiser) wählst du deine Laufbahn. Jede Wahl gibt dir ein Profil mit Vor- und Nachteilen für den Rest des Spiels.'),
          h('li', null, 'Das Zielfeld bestimmt, was passiert (siehe unten). Die Wegfarbe zeigt die Lebensphase.'),
          h('li', null, 'Falsche Antwort auf eine Wissens- oder Strategiefrage: 1 bis 3 Felder zurück (Zufall). Hinter Abzweigungen und Meilensteine geht es nicht zurück; die Meilenstein-Tests selbst haben keinen Rückschritt.'),
          h('li', null, 'Spätfolgen: Manche Entscheidungen in Szenarien und Lebensereignissen kommen einige Runden später zurück – im Guten wie im Schlechten.'),
          h('li', null, 'Kollegen-Netzwerk: Vier Personen stehen in ihrem Abschnitt auf der Karte – Ivo (Informationssicherheit) in Ausbildung und Studium, Kemal (Business-IT) in der Festanstellung, Dana (Datenschutz) in Fachlaufbahn und Teamleitung, Mike (KAI-Team) in der Weiterbildung. Gute Antworten dort, besonders zu ihren Themen, bringen dir den Kontakt. Jede Person hilft danach genau einmal bei einer passenden Frage und blendet eine falsche Antwort aus – überlege dir also, wann du sie fragst.'),
          h('li', null, 'Dein Ruhestand hängt von deinem Weg ab: Schrebergarten, Wohnmobil-Reise, KI-Botschafter oder – bei vorbildlicher Wissensübergabe – Gastdozent an der Hochschule bzw. Zeitzeuge und Kraftwerksführer auf der Aue.'),
          h('li', null, 'Zu zweit: Ihr spielt abwechselnd am selben Rechner. Nur wer zuerst im Ruhestand ankommt, bekommt den Zielbonus. Landet ihr auf demselben Feld (außer am Start), gibt es eine Feier passend zur Jahreszeit: beide +1 Kompetenz und ihr stellt euch gegenseitig einen Kontakt vor. Jede der vier Feiern gibt es nur einmal pro Spiel.'),
          h('li', null, 'Gewertet wird: Kompetenz minus Risiko.'), h('li', null, 'Sicherheitsprüfung: Bei 4, 8, 12 … Risikopunkten prüft die Informationssicherheit deine KI-Nutzung. Du setzt eine Runde aus, die Maßnahmen senken dein Risiko um 1. In der Seitenleiste siehst du, wie nah die nächste Prüfung ist (z. B. R 3/4).'), h('li', null, 'Lernbilanz: Am Ende zeigt dir eine Übersicht, in welchen Themenfeldern du stark bist und wo sich ein zweiter Blick lohnt.')),
        h('ul', { class: 'legend' }, legend),
        h('h3', { class: 'rules-sub' }, 'Kompetenz-Börse'),
        h('p', { class: 'muted' }, 'Einmalig nach Meilenstein 1 kannst du Kompetenz in Weiterbildungen investieren (vier zur Auswahl, je einmal): ' + Object.values(FA.engine.PERKS).map(d => d.icon + ' ' + d.label + ' (' + d.cost + ' K)').join(', ') + '.'),
        h('h3', { class: 'rules-sub' }, 'Laufbahn-Profile'),
        h('ul', { class: 'legend profiles' }, Object.values(FA.engine.TRACKS).map(t => h('li', null, h('span', { class: 'legend-ico', 'aria-hidden': 'true' }, t.icon),
          h('div', null, h('strong', null, t.label), h('br'), '＋ ' + t.plus, h('br'), '－ ' + t.minus))))
      ],
      button: 'Verstanden'
    });
  }

  /** Pinnwand mit Polaroids der erreichten Meilensteine. */
  function album(p) {
    const S = FA.ui.scenes, list = (p.album || []).filter(a => S.CAPTIONS[a.szene]);
    if (!list.length) return null;
    const tilt = [-3, 2.5, -1.5, 3, -2];
    return h('section', { class: 'album', 'aria-label': 'Dein Werdegang in Bildern' },
      h('p', { class: 'field-label' }, '📸 Dein Werdegang'),
      h('ul', { class: 'polaroids' }, list.map((a, i) => h('li', { class: 'polaroid', style: { '--tilt': tilt[i % tilt.length] + 'deg', '--delay': (0.35 + i * 0.45) + 's' } },
        h('span', { class: 'pin', 'aria-hidden': 'true' }),
        h('div', { class: 'photo' }, S.canvas(a.szene, { still: true })),
        h('p', { class: 'caption' }, S.CAPTIONS[a.szene]),
        h('p', { class: 'meta' }, 'Runde ' + a.round + (a.attempts > 1 ? ' · ' + a.attempts + '. Versuch' : ''))))));
  }

  function end(p, score, rounds, award, opts) {
    opts = opts || {};
    const quote = p.answered ? Math.round(100 * p.correct / p.answered) : 0;
    const row = (k, v) => h('tr', null, h('th', null, k), h('td', null, v));
    const prof = FA.engine.profile(p);
    return show(close => h('div', { class: 'card' },
      head('ziel', opts.multi ? 'Werdegang von ' + p.name : 'Endwertung', null),
      h('div', { class: 'card-body' },
        h('h2', { class: 'card-title' }, 'Feierabend, ' + p.name + '!'),
        h('p', { class: 'score-big' }, 'Wertung: ', h('strong', null, score(p))),
        p.ending && FA.engine.ENDINGS[p.ending] ? h('section', { class: 'ending' },
          h('p', { class: 'field-label' }, FA.engine.ENDINGS[p.ending].icon + ' Dein Ruhestand: ' + FA.engine.ENDINGS[p.ending].titel),
          FA.ui.scenes.canvas('end-' + p.ending),
          h('p', { class: 'q' }, FA.engine.ENDINGS[p.ending].text)) : null,
        album(p),
        learnReport(p),
        h('table', { class: 'result' }, h('tbody', null,
          row('Kompetenz', p.k), row('Risiko', p.r), row('Sicherheitsprüfungen', p.audits || 0), row('Abgeschlossene Projekte', p.projects.length),
          row('Netzwerk', (p.contacts || []).length + ' von ' + Object.keys(FA.KONTAKTE || {}).length + ' Kontakten'),
          row('Spätfolgen erlebt', (p.folgenDone || []).length),
          row('Fragen richtig', p.correct + ' von ' + p.answered + ' (' + quote + ' %)'), row('Runden', rounds))),
        prof.length ? h('p', { class: 'q' }, 'Dein Profil: ' + prof.map(t => t.icon + ' ' + t.label).join(' · ')) : null,
        award && award.newBest && award.data.games > 1 ? h('p', { class: 'verdict ok' }, '🏆 Neue Bestwertung!') : null,
        award ? h('div', null,
          h('p', { class: 'field-label' }, award.newly.length ? 'Neue Abzeichen' : 'Abzeichen'),
          award.newly.length ? h('ul', { class: 'badge-grid' }, award.newly.map(b => badgeTile(b, award.data.unlocked[b.id]))) : h('p', { class: 'hint' }, 'Diesmal kein neues – probier eine andere Laufbahn!'),
          h('p', { class: 'hint' }, Object.keys(award.data.unlocked).length + ' von ' + FA.badges.LIST.length + ' Abzeichen gesammelt.')) : null,
        h('div', { class: 'actions' },
          (p.album || []).length ? h('button', { class: 'btn ghost save-album', type: 'button', title: 'Pinnwand als PNG-Bild herunterladen',
            onclick: ev => {
              const b = ev.currentTarget; b.disabled = true;
              FA.ui.album.download(p, { score: score(p), rounds })
                .then(name => { b.textContent = '✅ Gespeichert: ' + name; })
                .catch(() => { b.textContent = 'Speichern nicht möglich'; b.disabled = false; });
            } }, '📸 Pinnwand als Bild speichern') : null,
          h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, opts.next || 'Neues Spiel')))));
  }


  /** Lebensereignis mit Wahl. evaluate(index) -> {dk, dr, skip, move, feedback}. */
  function eventChoice({ card, sub, evaluate }) {
    return show(close => {
      let result = null;
      const list = h('div', { class: 'options' });
      const fb = h('div', { class: 'feedback', 'aria-live': 'polite' });
      const next = h('button', { class: 'btn primary', type: 'button', hidden: true, onclick: () => close(result) }, 'Weiter');
      card.wahl.forEach((o, i) => list.append(h('button', {
        class: 'option', type: 'button',
        onclick: ev => {
          if (result) return;
          result = evaluate(i);
          [...list.children].forEach(b => { b.disabled = true; });
          ev.currentTarget.classList.add('chosen');
          fb.append(result.feedback ? h('p', null, result.feedback) : null,
            chips({ k: result.dk, r: result.dr, skip: result.skip, move: result.move ? result.move.path.length * Math.sign(o.effekt.move || 0) : 0 }));
          next.hidden = false; next.focus();
        }
      }, h('span', { class: 'letter', 'aria-hidden': 'true' }, 'ABC'[i]), h('span', { class: 'otext' }, o.text))));
      return h('div', { class: 'card' },
        head('ereignis', sub || 'Lebensereignis', card),
        h('div', { class: 'card-body' },
          eventArt(card),
          h('h2', { class: 'card-title' }, card.titel),
          h('p', { class: 'q' }, card.text), h('p', { class: 'hint' }, 'Du entscheidest – die Folgen zeigen sich danach.'),
          list, fb, h('div', { class: 'actions' }, next)));
    });
  }

  /** Kompetenz-Börse nach einem Meilenstein. buy(id) -> {ok, reason}. */
  function shop({ p, perks, buy, sub }) {
    return show(close => {
      const kEl = h('strong', null, p.k);
      const list = h('div', { class: 'options shop' });
      const render = () => {
        kEl.textContent = p.k;
        list.textContent = '';
        Object.entries(perks).forEach(([id, d]) => {
          const owned = !!(p.perks && p.perks[id]), afford = p.k >= d.cost;
          list.append(h('div', { class: 'option shop-item' + (owned ? ' owned' : '') },
            h('span', { class: 'letter', 'aria-hidden': 'true' }, d.icon),
            h('span', { class: 'otext' }, h('strong', null, d.label), h('br'), d.desc),
            owned ? h('span', { class: 'price done' }, '✔ gekauft')
              : h('button', { class: 'btn primary price', type: 'button', disabled: !afford, title: afford ? 'Kaufen' : 'Zu wenig Kompetenz',
                onclick: () => { buy(id); render(); } }, d.cost + ' K')));
        });
      };
      render();
      return h('div', { class: 'card' },
        head('gate', sub || 'Kompetenz-Börse', null),
        h('div', { class: 'card-body' },
          h('h2', { class: 'card-title' }, '💰 Kompetenz-Börse'),
          h('p', { class: 'q' }, 'Investiere Kompetenz in eine Weiterbildung. Jede gibt es nur einmal. Achtung: Kompetenz zählt auch für die Wertung.'),
          h('p', { class: 'k-now' }, 'Deine Kompetenz: ', kEl),
          list,
          h('div', { class: 'actions' }, h('button', { class: 'btn ghost', type: 'button', onclick: () => close() }, 'Weiter'))));
    });
  }

  /** Wunschzahl wählen (1..SPIN_MAX). */
  function pickNumber() {
    return show(close => h('div', { class: 'card' },
      head('gate', 'Wunschzahl', null),
      h('div', { class: 'card-body' },
        h('h2', { class: 'card-title' }, '🎯 Welche Zahl soll das Rad zeigen?'),
        h('div', { class: 'numgrid' }, Array.from({ length: FA.engine.SPIN_MAX }, (_, i) => i + 1).map(n => h('button', { class: 'btn primary', type: 'button', onclick: () => close(n) }, String(n)))),
        h('p', { class: 'hint' }, 'Einmal je Lebensphase.'))));
  }

  function badgeTile(b, unlockedOn) {
    return h('li', { class: 'badge-tile' + (unlockedOn ? ' got' : ''), title: b.text },
      h('span', { class: 'b-ico', 'aria-hidden': 'true' }, unlockedOn ? b.icon : '🔒'),
      h('span', { class: 'b-txt' }, h('strong', null, b.titel), h('small', null, b.text + (unlockedOn ? ' · ' + unlockedOn.split('-').reverse().join('.') : ''))));
  }

  /** Sammlung aller Abzeichen. */
  function badges() {
    const d = FA.badges.load(), got = Object.keys(d.unlocked).length;
    return info({ kind: 'gate', sub: 'Abzeichen', title: '🏅 Deine Abzeichen (' + got + ' von ' + FA.badges.LIST.length + ')',
      body: [h('p', { class: 'hint' }, 'Gespeichert nur hier im Browser. Gespielte Karrieren: ' + d.games + (d.best != null ? ' · Bestwertung: ' + d.best : '')),
        h('ul', { class: 'badge-grid' }, FA.badges.LIST.map(b => badgeTile(b, d.unlocked[b.id])))], button: 'Schließen' });
  }

  FA.ui.modal = { audit, show, question, scenario, practice, event, eventChoice, shop, pickNumber, badges, info, choose, projekt, setup, rules, end, folge, kontakt, ranking, party };
})(globalThis);
