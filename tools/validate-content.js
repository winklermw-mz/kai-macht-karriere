#!/usr/bin/env node
/* Content-Validator: prüft Schema, eindeutige IDs und ausreichend große Fragenpools.
   Aufruf:  node tools/validate-content.js      (Exit-Code 1 bei Fehlern)
   Neue Content-Dateien unten in CONTENT_FILES ergänzen (und in index.html einbinden). */
'use strict';
const path = require('path');

const CONTENT_FILES = [
  'fragen-allgemein.js', 'fragen-strategie.js', 'szenarien.js', 'praxis-ereignisse.js',
  'karriere-fragen.js', 'karriere-szenarien.js', 'spaetfolgen.js', 'netzwerk.js'
];

function load() {
  const root = path.join(__dirname, '..', 'js');
  require(path.join(root, 'core', 'rng.js'));
  require(path.join(root, 'core', 'board-def.js'));
  CONTENT_FILES.forEach(f => require(path.join(root, 'content', f)));
  return { cards: globalThis.FA.content, board: globalThis.FA.board };
}

function validate(cards, board) {
  const errors = [];
  const warnings = [];
  const err = (c, m) => errors.push((c && c.id ? c.id : '?') + ': ' + m);
  const ids = new Set();
  const nonEmpty = s => typeof s === 'string' && s.trim().length > 0;

  for (const c of cards) {
    if (!nonEmpty(c.id)) { err(c, 'id fehlt'); continue; }
    if (ids.has(c.id)) err(c, 'id doppelt vergeben');
    ids.add(c.id);
    if (typeof c.dummy !== 'boolean') err(c, 'dummy (true/false) fehlt');
    if (!Array.isArray(c.tags)) err(c, 'tags (Array) fehlt');
    if (c.phase && c.phase !== 'alle' && !board.PHASES[c.phase]) err(c, 'unbekannte phase: ' + c.phase);

    switch (c.typ) {
      case 'frage':
        if (!['allgemein', 'strategie'].includes(c.thema)) err(c, 'thema muss allgemein|strategie sein');
        if (!nonEmpty(c.text)) err(c, 'text fehlt');
        if (!Array.isArray(c.optionen) || c.optionen.length < 2 || !c.optionen.every(nonEmpty)) err(c, 'optionen: mind. 2 nichtleere Strings');
        else {
          if (!Number.isInteger(c.korrekt) || c.korrekt < 0 || c.korrekt >= c.optionen.length) err(c, 'korrekt ist kein gültiger Index');
          if (new Set(c.optionen).size !== c.optionen.length) err(c, 'doppelte Antwortoptionen');
        }
        if (![1, 2, 3].includes(c.schwierigkeit)) err(c, 'schwierigkeit muss 1, 2 oder 3 sein');
        if (!nonEmpty(c.erklaerung)) warnings.push(c.id + ': erklaerung fehlt (Lerneffekt!)');
        break;
      case 'szenario':
        if (!nonEmpty(c.titel) || !nonEmpty(c.text)) err(c, 'titel/text fehlt');
        if (!Array.isArray(c.optionen) || c.optionen.length < 2) err(c, 'optionen: mind. 2');
        else c.optionen.forEach((o, i) => {
          if (!nonEmpty(o.text)) err(c, 'optionen[' + i + '].text fehlt');
          if (!Number.isInteger(o.k || 0) || !Number.isInteger(o.r || 0)) err(c, 'optionen[' + i + ']: k/r müssen ganze Zahlen sein');
          if (!nonEmpty(o.feedback)) warnings.push(c.id + ': optionen[' + i + '].feedback fehlt');
        });
        break;
      case 'praxis':
        if (!nonEmpty(c.titel) || !nonEmpty(c.aufgabe)) err(c, 'titel/aufgabe fehlt');
        if (!Array.isArray(c.checkliste) || c.checkliste.length < 2) err(c, 'checkliste: mind. 2 Punkte');
        break;
      case 'ereignis':
        if (!nonEmpty(c.titel) || !nonEmpty(c.text)) err(c, 'titel/text fehlt');
        const checkEff = (e, where) => {
          if (!e || typeof e !== 'object') return err(c, where + ' fehlt');
          for (const k of Object.keys(e)) {
            if (!['k', 'r', 'move', 'skip'].includes(k)) err(c, 'unbekannter ' + where + '-Schlüssel: ' + k);
            else if (!Number.isInteger(e[k])) err(c, where + '.' + k + ' muss ganze Zahl sein');
          }
        };
        if (c.wahl) {
          if (!Array.isArray(c.wahl) || c.wahl.length < 2 || c.wahl.length > 3) err(c, 'wahl: 2 bis 3 Optionen');
          else c.wahl.forEach((o, i) => { if (!nonEmpty(o.text)) err(c, 'wahl[' + i + '].text fehlt'); checkEff(o.effekt, 'wahl[' + i + '].effekt'); });
          if (c.effekt) err(c, 'entweder effekt oder wahl, nicht beides');
        } else checkEff(c.effekt, 'effekt');
        break;
      case 'projekt':
        if (!nonEmpty(c.projektId) || !nonEmpty(c.titel) || !nonEmpty(c.quelle)) err(c, 'projektId/titel/quelle fehlt');
        if (!Array.isArray(c.fakten) || c.fakten.length < 2) err(c, 'fakten: mind. 2');
        if (!c.herausforderung || !nonEmpty(c.herausforderung.text) || !Array.isArray(c.herausforderung.optionen)) err(c, 'herausforderung fehlt');
        else {
          const er = c.herausforderung.optionen.map(o => o.ergebnis);
          if (!er.includes('erfolg')) err(c, 'keine Option mit ergebnis "erfolg"');
          if (er.some(x => !['erfolg', 'teil', 'fehl'].includes(x))) err(c, 'ergebnis muss erfolg|teil|fehl sein');
        }
        break;
      case 'folge': {
        if (!nonEmpty(c.titel) || !nonEmpty(c.text)) err(c, 'titel/text fehlt');
        if (!['plus', 'minus'].includes(c.ton)) err(c, 'ton muss plus|minus sein');
        if (!Array.isArray(c.ausloeser) || !c.ausloeser.length) err(c, 'ausloeser fehlt');
        else c.ausloeser.forEach(a => {
          const src = cards.find(x => x.id === a.karte);
          const n = src ? (src.wahl || src.optionen || []).length : 0;
          if (!src) err(c, 'ausloeser: Karte ' + a.karte + ' unbekannt');
          else if (!Number.isInteger(a.option) || a.option < 0 || a.option >= n) err(c, 'ausloeser: Option ' + a.option + ' gibt es bei ' + a.karte + ' nicht');
        });
        if (!Array.isArray(c.nach) || c.nach.length !== 2 || !(c.nach[0] >= 1 && c.nach[1] >= c.nach[0])) err(c, 'nach: [min, max] mit 1 <= min <= max');
        for (const k of Object.keys(c.effekt || {})) if (!['k', 'r', 'move', 'skip'].includes(k) || !Number.isInteger(c.effekt[k])) err(c, 'effekt.' + k + ' ungültig');
        const KT = (globalThis.FA && globalThis.FA.KONTAKTE) || {};
        if (c.kontakt && !KT[c.kontakt]) err(c, 'kontakt unbekannt: ' + c.kontakt);
        if (!nonEmpty(c.lehre)) warnings.push(c.id + ': lehre fehlt (Lerneffekt!)');
        break;
      }
      default:
        err(c, 'unbekannter typ: ' + c.typ);
    }
  }

  // Pool-Größen: ausreichend Karten je Feldtyp / Meilenstein?
  const count = (typ, f) => cards.filter(c => c.typ === typ && (!f || f(c))).length;
  const fieldCount = key => board.list.filter(f => f.key === key).length;
  // jedes Projektfeld braucht seine Projektkarte
  board.list.filter(n => n.key === 'projekt').forEach(n => {
    if (!cards.some(c => c.typ === 'projekt' && c.projektId === n.projektId)) errors.push('Projektfeld ' + n.id + ': keine Karte für projektId "' + n.projektId + '"');
  });
  const pools = [
    ['Feld „Wissen" (frage/allgemein)', count('frage', c => c.thema === 'allgemein'), fieldCount('wissen')],
    ['Feld „Strategie" (frage/strategie)', count('frage', c => c.thema === 'strategie'), fieldCount('strategie')],
    ['Feld „Szenario"', count('szenario'), fieldCount('szenario')],
    ['Feld „Praxis"', count('praxis'), fieldCount('praxis')],
    ['Feld „Lebensereignis"', count('ereignis'), fieldCount('ereignis')]
  ];
  for (const g of Object.values(board.GATES)) {
    const n = cards.filter(c => c.typ === 'frage' && g.pick(c)).length;
    if (n < 2) errors.push(g.titel + ': Fragenpool zu klein (' + n + ', benötigt mind. 2)');
    else if (n < 6) warnings.push(g.titel + ' (' + g.untertitel + '): nur ' + n + ' Fragen im Pool – Wiederholungen wahrscheinlich');
  }
  for (const [name, n, fields] of pools) {
    if (n === 0) errors.push(name + ': keine Karten vorhanden');
    else if (n < fields) warnings.push(name + ': ' + n + ' Karten für ' + fields + ' Felder – Karten wiederholen sich innerhalb eines Spiels');
  }

  const dummies = cards.filter(c => c.dummy).length;
  return { errors, warnings, stats: { total: cards.length, dummies, ids: ids.size } };
}

if (require.main === module) {
  const { cards, board } = load();
  const r = validate(cards, board);
  console.log('Karten gesamt: ' + r.stats.total + ' (davon Platzhalter: ' + r.stats.dummies + ')');
  r.warnings.forEach(w => console.log('  Warnung: ' + w));
  r.errors.forEach(e => console.log('  FEHLER:  ' + e));
  console.log(r.errors.length ? 'Validierung fehlgeschlagen.' : 'Validierung OK.');
  process.exit(r.errors.length ? 1 : 0);
}

module.exports = { validate, load };
