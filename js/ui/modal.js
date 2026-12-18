/* Feierabend 4.0 – Dialoge (Karten, Setup, Regeln, Endwertung) auf Basis von <dialog>.
   Alle Funktionen liefern ein Promise, das nach dem Schließen mit dem Ergebnis auflöst. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h } = FA.ui;
  const B = FA.board;

  const META = B.TYPES;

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
  function question({ card, kind, sub, order, evaluate }) {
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
              chips({ k: result.dk }));
            next.hidden = false;
            next.focus();
          }
        }, h('span', { class: 'letter', 'aria-hidden': 'true' }, 'ABCD'[pos]), h('span', { class: 'otext' }, card.optionen[orig])));
      });
      return h('div', { class: 'card' },
        head(kind, sub, card),
        h('div', { class: 'card-body' },
          h('p', { class: 'q' }, card.text), list, fb, h('div', { class: 'actions' }, next)));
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
          h('h2', { class: 'card-title' }, card.titel),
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
        h('h2', { class: 'card-title' }, card.titel),
        h('p', { class: 'q' }, card.text),
        chips(effekt),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'OK')))));
  }

  /** Allgemeiner Infodialog. */
  function info({ kind, title, sub, body, button }) {
    return show(close => h('div', { class: 'card' },
      head(kind || 'start', sub || '', null),
      h('div', { class: 'card-body' },
        title ? h('h2', { class: 'card-title' }, title) : null,
        body,
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, button || 'OK')))));
  }

  /** Wegewahl an einer Abzweigung. fork = {titel, options:[{label, desc}]}. Resolve: gewählter Index. */
  function choose({ fork, sub, kind }) {
    return show(close => h('div', { class: 'card' },
      head(kind || 'start', sub || 'Abzweigung', null),
      h('div', { class: 'card-body' },
        h('h2', { class: 'card-title' }, '🔀 ' + fork.titel),
        h('div', { class: 'options' }, fork.options.map((o, i) => h('button', { class: 'option', type: 'button', onclick: () => close(i) },
          h('span', { class: 'letter', 'aria-hidden': 'true' }, 'AB'[i]),
          h('span', { class: 'otext' }, h('strong', null, o.label), h('br'), o.desc)))))));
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
                result.ergebnis === 'erfolg' ? '🏗️ Projekt erfolgreich abgeschlossen!' : result.ergebnis === 'teil' ? 'Projekt abgeschlossen, aber mit Verzögerung.' : 'Das Projekt gerät ins Stocken.'),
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
      const inputs = [0, 1, 2, 3].map(i => h('input', {
        type: 'text', maxlength: '20', class: 'name-input',
        value: 'Spieler ' + (i + 1), 'aria-label': 'Name von Spieler ' + (i + 1)
      }));
      const rows = inputs.map((inp, i) => h('div', { class: 'name-row', hidden: i > 0 },
        h('span', { class: 'swatch', style: { '--pc': FA.engine.PLAYER_COLORS[i] }, 'aria-hidden': 'true' }, i + 1), inp));
      const count = h('select', {
        id: 'pcount',
        onchange: () => rows.forEach((r, i) => { r.hidden = i >= Number(count.value); })
      }, [1, 2, 3, 4].map(n => h('option', { value: n }, n === 1 ? '1 Person (Solo)' : n + ' Personen (Hot-Seat an einem Rechner)')));
      const form = h('form', {
        class: 'card-body',
        onsubmit: e => {
          e.preventDefault();
          close(inputs.slice(0, Number(count.value)).map(i => i.value.trim()));
        }
      },
        h('h2', { class: 'card-title' }, 'Willkommen bei Feierabend 4.0'),
        h('p', { class: 'q' }, 'Du beginnst deine Karriere bei der KMW: von der Ausbildung oder dem Studium über Festanstellung, Fachlaufbahn oder Teamleitung, Weiterbildung und große Projekte bis zum Mentoring und dem Ruhestand. Auf jedem Abschnitt begleiten dich Fragen und Probleme rund um KI. Sammle Kompetenz, vermeide Risiko und komm gut in den Feierabend.'),
        h('label', { class: 'field-label', for: 'pcount' }, 'Wer spielt?'), count,
        h('div', { class: 'name-rows' }, rows),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'submit' }, 'Spiel starten')));
      return h('div', { class: 'card' }, head('start', 'Neues Spiel', null), form);
    });
  }

  const LEGEND = {
    wissen: 'Frage zu KI im Allgemeinen. Richtig = Kompetenzpunkte (je nach Schwierigkeit).',
    strategie: 'Frage zur KI-Strategie bei KMW: Regeln, Entwicklungsschritte, Ansprechpartner.',
    szenario: 'Berufssituation mit drei Optionen. Jede Option wirkt auf Kompetenz und Risiko.',
    praxis: 'Kleine Aufgabe mit Checkliste und ehrlicher Selbsteinschätzung (bis zu 2 Kompetenz).',
    ereignis: 'Lebensereignis wie im Original: Hochzeit, Eigenheim, Nachwuchs, Glück und Pech. Bonus, Malus, vor/zurück oder aussetzen.',
    projekt: 'Ein echtes KMW-Bauvorhaben mit KI-Herausforderung. Gute Entscheidung = Projekt abgeschlossen (+3 Kompetenz, Projektkarte).',
    zahltag: 'Zahltag: Dein Know-how zahlt sich aus (+1 Kompetenz).',
    gate: 'Pflicht-Stopp (Abschluss, Festanstellung, Karrieresprung, Wissensübergabe vor dem Ruhestand) mit 2 Fragen. Mindestens 1 richtig, sonst Wiederholung im nächsten Zug.',
    ziel: 'Ruhestand = Feierabend. Wer ankommt, erhält Bonus-Kompetenz (3 / 2 / 1). Das Spiel endet, wenn alle da sind.'
  };

  function rules() {
    const legend = Object.keys(LEGEND).map(key => h('li', null, h('span', { class: 'legend-ico', 'aria-hidden': 'true' }, META[key].icon),
      h('div', null, h('strong', null, META[key].label), h('br'), LEGEND[key])));
    return info({
      kind: 'start', sub: 'Spielregeln', title: 'So funktioniert Feierabend 4.0',
      body: [
        h('ol', { class: 'rules' },
          h('li', null, 'Wer am Zug ist, dreht das Rad (1 bis 10) und zieht entlang des Karrierewegs.'),
          h('li', null, 'An Abzweigungen (🔀) entscheidest du, wie deine Laufbahn weitergeht.'),
          h('li', null, 'Das Zielfeld bestimmt, was passiert (siehe unten).'),
          h('li', null, 'Gewertet wird: Kompetenz minus Risiko, inklusive Zielbonus.')),
        h('ul', { class: 'legend' }, legend)
      ],
      button: 'Verstanden'
    });
  }

  function end(ranking, score) {
    const rows = ranking.map((p, i) => h('tr', null,
      h('td', null, (i + 1) + '.'),
      h('td', null, h('span', { class: 'swatch sm', style: { '--pc': p.color }, 'aria-hidden': 'true' }, p.name[0].toUpperCase()), ' ', p.name),
      h('td', null, p.k), h('td', null, p.r), h('td', null, p.projects.length), h('td', { class: 'strong' }, score(p))));
    return show(close => h('div', { class: 'card' },
      head('ziel', 'Endwertung', null),
      h('div', { class: 'card-body' },
        h('h2', { class: 'card-title' }, 'Feierabend! 🌙'),
        h('table', { class: 'result' },
          h('thead', null, h('tr', null, h('th', null, 'Platz'), h('th', null, 'Name'), h('th', null, 'Kompetenz'), h('th', null, 'Risiko'), h('th', null, 'Projekte'), h('th', null, 'Wertung'))),
          h('tbody', null, rows)),
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'Neues Spiel')))));
  }

  FA.ui.modal = { show, question, scenario, practice, event, info, choose, projekt, setup, rules, end };
})(globalThis);
