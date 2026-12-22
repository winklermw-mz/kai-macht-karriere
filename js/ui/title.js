/* Kai macht Karriere – Titelbild: statisches Bild (img/titel.jpg, 1536×1024).
   Spieltitel und Untertitel sind Teil des Bildes; für Screenreader steht der Titel zusätzlich als Überschrift im DOM.
   Das Bild füllt den Bildschirm wie „cover“, bleibt aber oben bündig, damit der Schriftzug nie abgeschnitten wird. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h, reducedMotion } = FA.ui;
  const SRC = 'img/titel.jpg';

  /** Zeigt das Titelbild, bis gestartet wird. */
  function show() {
    return new Promise(resolve => {
      const img = h('img', { class: 'title-image', src: SRC, alt: 'Titelbild: Ein Auszubildender mit Schraubenschlüssel und ein erfahrener Kollege mit Klemmbrett vor einem Kraftwerk der KMW im Sonnenuntergang, links ein Windrad, im Hintergrund die Mainzer Silhouette mit Dom und Rhein', decoding: 'async' });
      const btn = h('button', { class: 'btn primary title-start', type: 'button' }, 'Los geht\u2019s');
      const box = h('div', { class: 'title-screen' },
        h('div', { class: 'title-frame' }, img,
          h('div', { class: 'title-text' },
            h('h1', { class: 'visually-hidden' }, 'Kai macht Karriere – Das KI-Lernspiel der Kraftwerke Mainz-Wiesbaden'),
            btn,
            h('p', { class: 'title-hint' }, 'Klick, Enter oder Leertaste'))));
      document.body.append(box);
      const go = () => {
        document.removeEventListener('keydown', onKey);
        box.classList.add('leaving');
        setTimeout(() => { box.remove(); resolve(); }, reducedMotion() ? 0 : 350);
      };
      const onKey = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
      btn.addEventListener('click', go);
      document.addEventListener('keydown', onKey);
      setTimeout(() => btn.focus(), 50);
    });
  }

  FA.ui.title = { show, SRC };
})(globalThis);
