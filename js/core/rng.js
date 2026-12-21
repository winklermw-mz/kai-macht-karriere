/* Kai macht Karriere – Seed-fähiger Zufallsgenerator (mulberry32).
   Reproduzierbar: gleicher Seed = gleicher Spielverlauf (Tests, Bugreports). */
(function (root) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createRng(seed) {
    const next = mulberry32(seed);
    return {
      next,
      /** ganze Zahl in [min, max] */
      int(min, max) { return min + Math.floor(next() * (max - min + 1)); },
      /** Fisher-Yates, liefert eine Kopie */
      shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      }
    };
  }

  const FA = (root.FA = root.FA || {});
  FA.createRng = createRng;
})(globalThis);
