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
      const form = h('form', {
        class: 'card-body',
        onsubmit: e => { e.preventDefault(); close(input.value.trim() || 'Du'); }
      },
        h('h2', { class: 'card-title' }, 'Willkommen bei Feierabend 4.0'),
        h('p', { class: 'q' }, 'Du beginnst deine Karriere bei der KMW: von der Ausbildung oder dem Studium über Festanstellung, Fachlaufbahn oder Teamleitung, Weiterbildung und große Projekte bis zum Mentoring und dem Ruhestand. Auf jedem Abschnitt begleiten dich Fragen und Probleme rund um KI. Sammle Kompetenz, vermeide Risiko und komm gut in den Feierabend.'),
        h('p', { class: 'q' }, 'An drei Abzweigungen wählst du deine Laufbahn. Jede Wahl gibt dir ein Profil mit Vor- und Nachteilen.'),
        h('label', { class: 'field-label', for: 'pname' }, 'Wie heißt du?'), input,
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
    ereignis: 'Lebensereignis wie im Original: Hochzeit, Eigenheim, Nachwuchs, Glück und Pech. Bonus, Malus, vor/zurück oder aussetzen.',
    projekt: 'Ein echtes KMW-Bauvorhaben mit KI-Herausforderung. Gute Entscheidung = Projekt abgeschlossen (Projektkarte). Die Nummer auf dem Feld steht auch am Gebäude.',
    zahltag: 'Zahltag: Dein Know-how zahlt sich aus (+1 Kompetenz).',
    gate: 'Pflicht-Stopp (Abschluss, Festanstellung, Karrieresprung, Wissensübergabe vor dem Ruhestand) mit 2 Fragen. Mindestens 1 richtig, sonst Wiederholung im nächsten Zug.',
    ziel: 'Ruhestand = Feierabend: +3 Kompetenz. Hast du alle drei Projekte deines Projektzweigs abgeschlossen, gibt es +3 Portfolio-Bonus.'
  };

  function rules() {
    const COLK = { gate: 'gate', ziel: 'ziel' };
    const legend = Object.keys(LEGEND).map(key => h('li', null, h('span', { class: 'legend-chip', 'aria-hidden': 'true', style: { background: FA.iso.COL[COLK[key] || key] } }),
      h('div', null, h('strong', null, META[key].label), h('br'), LEGEND[key])));
    return info({
      kind: 'start', sub: 'Spielregeln', title: 'So funktioniert Feierabend 4.0',
      body: [
        h('ol', { class: 'rules' },
          h('li', null, 'Dreh das Rad (1 bis 10) und zieh entlang des Karrierewegs.'),
          h('li', null, 'An Abzweigungen (Wegweiser) wählst du deine Laufbahn. Jede Wahl gibt dir ein Profil mit Vor- und Nachteilen für den Rest des Spiels.'),
          h('li', null, 'Das Zielfeld bestimmt, was passiert (siehe unten). Die Wegfarbe zeigt die Lebensphase.'),
          h('li', null, 'Gewertet wird: Kompetenz minus Risiko.')),
        h('ul', { class: 'legend' }, legend),
        h('h3', { class: 'rules-sub' }, 'Laufbahn-Profile'),
        h('ul', { class: 'legend profiles' }, Object.values(FA.engine.TRACKS).map(t => h('li', null, h('span', { class: 'legend-ico', 'aria-hidden': 'true' }, t.icon),
          h('div', null, h('strong', null, t.label), h('br'), '＋ ' + t.plus, h('br'), '－ ' + t.minus))))
      ],
      button: 'Verstanden'
    });
  }

  function end(p, score, rounds) {
    const quote = p.answered ? Math.round(100 * p.correct / p.answered) : 0;
    const row = (k, v) => h('tr', null, h('th', null, k), h('td', null, v));
    const prof = FA.engine.profile(p);
    return show(close => h('div', { class: 'card' },
      head('ziel', 'Endwertung', null),
      h('div', { class: 'card-body' },
        h('h2', { class: 'card-title' }, 'Feierabend, ' + p.name + '!'),
        h('p', { class: 'score-big' }, 'Wertung: ', h('strong', null, score(p))),
        h('table', { class: 'result' }, h('tbody', null,
          row('Kompetenz', p.k), row('Risiko', p.r), row('Abgeschlossene Projekte', p.projects.length),
          row('Fragen richtig', p.correct + ' von ' + p.answered + ' (' + quote + ' %)'), row('Runden', rounds))),
        prof.length ? h('p', { class: 'q' }, 'Dein Profil: ' + prof.map(t => t.icon + ' ' + t.label).join(' · ')) : null,
        h('div', { class: 'actions' }, h('button', { class: 'btn primary', type: 'button', onclick: () => close() }, 'Neues Spiel')))));
  }

  FA.ui.modal = { show, question, scenario, practice, event, info, choose, projekt, setup, rules, end };
})(globalThis);
