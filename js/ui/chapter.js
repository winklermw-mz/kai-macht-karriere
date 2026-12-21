/* Kai macht Karriere – Kapitelkarten: beim ersten Betreten einer Lebensphase erscheint eine kurze Titelkarte
   mit Kapitelnummer, Jahreszeit und Motto. Schließt sich nach wenigen Sekunden oder per Klick/Enter. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h, reducedMotion } = FA.ui;

  const MOTTO = {
    ausbildung: 'Lernen, ausprobieren, Fragen stellen.',
    studium: 'Theorie trifft Praxis.',
    festanstellung: 'Jetzt zählt der Alltag – mit KI an deiner Seite.',
    experte: 'Tiefer einsteigen und Wissen teilen.',
    fuehrung: 'Verantwortung für ein Team übernehmen.',
    weiterbildung: 'Man lernt nie aus.',
    projekt: 'Große Vorhaben, echte Wirkung auf der Aue.',
    geschaeftsleitung: 'Die Weichen für morgen stellen.',
    ruhestand: 'Zeit für das, was zählt.'
  };
  const SEASON_NAME = { fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' };
  const DURATION = 3600;

  /** Zeigt die Kapitelkarte. opts: { n, phase, label, season, color } → Promise */
  function show({ n, phase, label, season, color, who }) {
    return new Promise(resolve => {
      const box = h('div', { class: 'chapter-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kapitel ' + n + ': ' + label },
        h('div', { class: 'chapter-inner', style: { '--pc': color || '#ffd166' } },
          FA.ui.scenes.canvas('kapitel-' + season),
          h('div', { class: 'chapter-text' },
            h('p', { class: 'chapter-no' }, (who ? who + ' · ' : '') + 'Kapitel ' + n + ' · ' + (SEASON_NAME[season] || '')),
            h('h2', { class: 'chapter-title' }, label),
            h('p', { class: 'chapter-motto' }, MOTTO[phase] || ''),
            h('span', { class: 'chapter-bar', 'aria-hidden': 'true' }),
            h('p', { class: 'chapter-hint' }, 'Weiter mit Klick oder Enter'))));
      box.style.setProperty('--dur', DURATION + 'ms');
      document.body.append(box);
      let done = false;
      const close = () => {
        if (done) return;
        done = true; clearTimeout(timer); document.removeEventListener('keydown', onKey);
        box.classList.add('leaving');
        setTimeout(() => { box.remove(); resolve(); }, reducedMotion() ? 0 : 280);
      };
      const onKey = e => { if (['Enter', ' ', 'Escape'].includes(e.key)) { e.preventDefault(); close(); } };
      box.addEventListener('click', close);
      document.addEventListener('keydown', onKey);
      const timer = setTimeout(close, DURATION);
    });
  }

  FA.ui.chapter = { show, MOTTO, SEASON_NAME };
})(globalThis);
