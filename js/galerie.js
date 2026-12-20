/* Kai unterwegs – Szenengalerie zur Durchsicht (z. B. mit PR, HR oder Informationssicherheit).
 * Zeigt Titelbild, Spielkarte je Jahreszeit und alle registrierten Szenen mit Titel, Bildbeschreibung
 * und einem Feld für Anmerkungen. Anmerkungen liegen im localStorage und lassen sich als Markdown exportieren. */
(function (root) {
  'use strict';
  const FA = root.FA, S = FA.ui.scenes, E = FA.engine;
  const STORE = 'kai-galerie-anmerkungen';
  const SCALE = 3;

  /* ---------- Anmerkungen ---------- */
  let notes = {};
  try { notes = JSON.parse(localStorage.getItem(STORE) || '{}') || {}; } catch (e) { notes = {}; }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(notes)); } catch (e) { /* z. B. privater Modus */ } updateCount(); };
  const STATUS = [['', 'offen'], ['ok', 'passt'], ['aendern', 'ändern'], ['raus', 'streichen']];

  /* ---------- Inhalte ---------- */
  const card = id => (FA.content || []).find(c => c.id === id);
  const K = FA.KONTAKTE || {};
  const PARTY = {
    fruehling: 'Maifest im Campus-Garten', sommer: 'Sommerfest am Rheinufer',
    herbst: 'Weinfest auf der Aue', winter: 'Weihnachtsfeier'
  };
  const THEMA = {
    'thema-leitwarte': ['Leitwarte', 'Fragen und Szenarien zu Netz, Erzeugung und Anomalien'],
    'thema-datenschutz': ['Datenschutz', 'Fragen und Szenarien zu personenbezogenen Daten'],
    'thema-sicherheit': ['Informationssicherheit', 'Fragen und Szenarien zu Phishing, Zugängen, Schatten-KI'],
    'thema-ki': ['KI-Arbeitsplatz', 'Allgemeine KI-Fragen (Standardmotiv)'],
    'thema-werkstatt': ['Werkstatt', 'Fragen und Szenarien zu Technik und Instandhaltung'],
    'thema-besprechung': ['Besprechung', 'Strategie- und Führungsfragen'],
    'thema-abschied': ['Der letzte Arbeitstag', 'Szenario zwischen Meilenstein 4 und Ruhestand']
  };
  const FORK = { start: 'Wie startest du bei der KMW?', karriere: 'Wie geht es nach der Probezeit weiter?', projekt: 'Welche Projekte begleitest du?' };
  /** Nach der Durchsicht vom 20.12.2026 geänderte Bilder (Nr. im Feedback-PDF) – werden markiert. */
  const GEAENDERT = {
    m3x: 'Neuronales Netz durch einfaches KI-Symbol ersetzt',
    m3l: 'KMW-Logo am Podest repariert',
    'weggabelung-start': 'Lehrwerkstatt und Hochschule neu gezeichnet',
    'weggabelung-karriere': 'Kompetenzzentrum und Teambüro neu gezeichnet, KI-Symbol statt Netz',
    'weggabelung-projekt': 'Kraftwerk, Strommast, Speicher, Rechenzentrum und Wärmepumpe neu gezeichnet',
    'KE-002': 'Bus mit Türen, Fahrer, Gepäck, Zielanzeige; Straße mit Leitplanke',
    pruefung: 'Warnschild-Plakat entfernt',
    'end-dozent': 'Neuronales Netz durch einfaches KI-Symbol ersetzt',
    'end-reise': 'Wohnmobil, Markise, Campingstuhl und Strand-Vordergrund neu gezeichnet',
    'end-garten': 'Laube, Hochbeet und Hängematte neu gezeichnet, Vordergrund mit Details',
    titelbild: 'In doppelter Auflösung neu gezeichnet (768 × 432), feineres KMW-Logo',
    'party-fruehling': 'Mehr Details: Maibaum mit Kranz, Biertisch, Grillmeister, Campus im Hintergrund',
    'party-sommer': 'Foodtruck neu gezeichnet, Ausflugsschiff, Sonnenschirm, Gäste',
    'party-herbst': 'Weinstand steht jetzt auf dem Boden, Winzerin, Fass-Stehtisch, Weinberg',
    'party-winter': 'Buffet mit Glühwein, Kerzen, Girlande, Geschenke mit Schleifen, Gäste'
  };
  const DEMO = { a: { name: 'Anna', color: '#ffd166' }, b: { name: 'Ben', color: '#4cc9f0' } };

  /** Abschnitte: [id, Titel, Erläuterung, Einträge]. Eintrag = {key, titel, wo, data, scene?, paint?} */
  function sections() {
    const used = new Set();
    const sc = (key, titel, wo, data) => { used.add(key); return { id: key, key, titel, wo, data }; };
    const list = [
      ['titel', 'Titelbild', 'Erscheint beim Öffnen des Spiels.', [{ id: 'titelbild', titel: 'Titelbild', wo: 'Startbildschirm', paint: 'title' }]],
      ['karte', 'Spielkarte', 'Die Ingelheimer Aue als Spielbrett. Jahreszeit und Baufortschritt der Zukunftsprojekte ändern sich mit der Lebensphase.',
        [['ausbildung', 0.1, 'Frühling – Ausbildung/Studium, Projekte noch nicht gebaut'],
         ['festanstellung', 0.5, 'Sommer – Festanstellung, erste Bauabschnitte'],
         ['projekt', 0.9, 'Herbst – Projektphase, Ausbau fertig'],
         ['ruhestand', 1, 'Winter – Ruhestand']].map(([ph, pr, wo]) => ({ id: 'karte-' + ph, titel: FA.iso.SEASON_LABEL[FA.iso.SEASON_OF[ph]], wo, paint: 'map', phase: ph, progress: pr }))],
      ['kapitel', 'Kapitelkarten', 'Kurze Titelkarte beim Betreten einer neuen Lebensphase.',
        ['fruehling', 'sommer', 'herbst', 'winter'].map(s => sc('kapitel-' + s, FA.iso.SEASON_LABEL[s], 'Wechsel der Lebensphase'))],
      ['meilensteine', 'Meilensteine', 'Prüfungsfelder auf dem Karriereweg; das Bild kommt auch ins Fotoalbum.',
        [['m1', 'Abschluss der Ausbildung bzw. des Studiums'], ['m2', 'Ende der Probezeit'], ['m3x', 'Meilenstein 3 in der Fachlaufbahn'], ['m3l', 'Meilenstein 3 als Teamleitung'], ['m4', 'Meilenstein 4 vor dem Ruhestand']]
          .map(([k, wo]) => sc(k, S.CAPTIONS[k], wo))],
      ['abzweigungen', 'Abzweigungen', 'Wahl der Laufbahn; links Ziel A, rechts Ziel B.',
        Object.keys(FORK).map(m => Object.assign(sc('weggabelung', FORK[m], 'Abzweigung ' + ({ start: 'am Start', karriere: 'nach der Probezeit', projekt: 'vor den Projekten' })[m], { motiv: m }), { id: 'weggabelung-' + m }))],
      ['themen', 'Themenbilder zu Fragen und Szenarien', 'Kleines Motiv über jeder Frage und jedem Szenario, ausgewählt über die Tags der Karte.',
        Object.keys(THEMA).map(k => sc(k, THEMA[k][0], THEMA[k][1]))],
      ['ereignisse', 'Lebensereignisse', 'Ereignisfelder auf dem Karriereweg (Ausschnitt mit eigenem Bild).',
        S.list().filter(k => /^KE-\d+$/.test(k)).sort().map(k => { const c = card(k); return sc(k, c ? c.titel : k, c ? 'Ereignis · ' + (FA.board.PHASES[c.phase] || {}).label : 'Ereignis'); })],
      ['netzwerk', 'Netzwerk', 'Kolleginnen und Kollegen, die man unterwegs kennenlernt. Die Namen sind fiktiv.',
        Object.keys(K).map(id => sc('kontakt-' + id, K[id].name + ' – ' + K[id].rolle, 'Kennenlernen im Netzwerk'))],
      ['feiern', 'Feiern', 'Wenn sich zwei Spielfiguren treffen; jede Feier höchstens einmal pro Partie.',
        Object.keys(PARTY).map(s => sc('party-' + s, PARTY[s], 'Treffen zweier Spieler im ' + FA.iso.SEASON_LABEL[s], DEMO))],
      ['folgen', 'Spätfolgen und Sicherheitsprüfung', 'Rückmeldungen auf frühere Entscheidungen und die Prüfung bei zu hohem Risiko.',
        [sc('folge-plus', 'Spätfolge – positiv', 'Eine frühere gute Entscheidung zahlt sich aus'), sc('folge-minus', 'Spätfolge – negativ', 'Eine frühere riskante Entscheidung holt einen ein'), sc('pruefung', 'Sicherheitsprüfung', 'Zu viele Risikopunkte: Runde aussetzen')]],
      ['endungen', 'Endungen', 'Ruhestandsbild am Spielende; welches Ende erscheint, hängt von Laufbahn, Netzwerk und Wertung ab.',
        Object.keys(E.ENDINGS).map(k => sc('end-' + k, E.ENDINGS[k].titel, E.ENDINGS[k].text))]
    ];
    const rest = S.list().filter(k => !used.has(k));
    if (rest.length) list.push(['weitere', 'Weitere Bilder', 'Szenen ohne feste Zuordnung.', rest.map(k => sc(k, S.CAPTIONS[k] || k, ''))]);
    return list;
  }

  /* ---------- Zeichnen ---------- */
  function mapImage(phase, progress) {
    const cv = document.createElement('canvas'); cv.width = FA.iso.CW; cv.height = FA.iso.CH;
    const ctx = cv.getContext('2d');
    FA.iso.setEra(phase, progress);
    const sky = FA.iso.skyColors ? FA.iso.skyColors(progress) : null;
    if (sky && sky.length) { const g = ctx.createLinearGradient(0, 0, 0, cv.height); sky.forEach((c, i) => g.addColorStop(i / Math.max(1, sky.length - 1), c)); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height); }
    FA.iso.drawStatic(ctx);
    const d = document.createElement('canvas'); d.width = cv.width; d.height = cv.height;
    FA.iso.drawDynamic(d.getContext('2d'), 1.3, [], null, { contacts: [] });
    ctx.drawImage(d, 0, 0);
    cv.className = 'g-map'; cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', 'Spielkarte im ' + FA.iso.SEASON_LABEL[FA.iso.SEASON_OF[phase]]);
    return cv;
  }
  function titleImage() {
    const T = FA.ui.title, cv = document.createElement('canvas'); cv.width = T.W; cv.height = T.H; cv.className = 'g-title';
    cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Titelbild');
    const ctx = cv.getContext('2d'); T.render(ctx, 0.5);
    if (!FA.ui.reducedMotion || !FA.ui.reducedMotion()) {
      const t0 = performance.now(); let last = 0;
      const loop = now => { if (now - last > 100) { last = now; T.render(ctx, (now - t0) / 1000 + 0.5); } requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
    return cv;
  }
  function picture(e) {
    if (e.paint === 'map') return mapImage(e.phase, e.progress);
    if (e.paint === 'title') return titleImage();
    const cv = S.canvas(e.key, { data: e.data });
    if (cv) { cv.classList.add('g-scene'); cv.style.width = (S.W * SCALE) + 'px'; }
    return cv;
  }

  /* ---------- Seite ---------- */
  const h = FA.ui.h;
  let total = 0;
  function tile(e, nr) {
    total++;
    const n = notes[e.id] || {};
    const status = h('select', { 'aria-label': 'Status für ' + e.titel, onchange: ev => { (notes[e.id] = notes[e.id] || {}).status = ev.target.value; box.dataset.status = ev.target.value; save(); } },
      STATUS.map(([v, l]) => h('option', { value: v, selected: (n.status || '') === v }, l)));
    const ta = h('textarea', { rows: 2, placeholder: 'Anmerkung …', 'aria-label': 'Anmerkung zu ' + e.titel, oninput: ev => { (notes[e.id] = notes[e.id] || {}).text = ev.target.value; save(); } });
    ta.value = n.text || '';
    const label = e.key ? (S.LABELS && S.LABELS[e.key]) : null;
    const neu = GEAENDERT[e.id];
    const box = h('article', { class: 'g-tile' + (e.paint === 'map' || e.paint === 'title' ? ' wide' : '') + (neu ? ' changed' : ''), id: e.id, 'data-status': n.status || '' },
      h('div', { class: 'g-pic' }, picture(e)),
      h('div', { class: 'g-meta' },
        h('h3', null, h('span', { class: 'g-nr' }, nr), ' ', e.titel),
        neu ? h('p', { class: 'g-new' }, h('b', null, 'Geändert: '), neu) : null,
        e.wo ? h('p', { class: 'g-wo' }, e.wo) : null,
        label ? h('p', { class: 'g-alt' }, h('b', null, 'Bildbeschreibung: '), label) : null,
        h('div', { class: 'g-review' }, status, ta),
        h('p', { class: 'g-print-note' })));
    return box;
  }

  function updateCount() {
    const vals = Object.values(notes);
    const ok = vals.filter(n => n.status === 'ok').length, ch = vals.filter(n => n.status === 'aendern').length, rm = vals.filter(n => n.status === 'raus').length;
    const el = document.getElementById('g-count');
    if (el) el.textContent = total + ' Bilder · ' + ok + ' passt · ' + ch + ' ändern · ' + rm + ' streichen';
    document.querySelectorAll('.g-tile').forEach(t => {
      const n = notes[t.id] || {}, p = t.querySelector('.g-print-note');
      p.textContent = (n.status ? 'Status: ' + STATUS.find(s => s[0] === n.status)[1] + '. ' : '') + (n.text || '');
    });
  }

  function exportMd() {
    const lines = ['# Kai unterwegs – Anmerkungen zur Szenengalerie', '', 'Stand: ' + new Date().toLocaleDateString('de-DE'), ''];
    sections().forEach(([, titel, , items]) => {
      const rows = items.filter(e => notes[e.id] && (notes[e.id].status || notes[e.id].text));
      if (!rows.length) return;
      lines.push('## ' + titel, '');
      rows.forEach(e => { const n = notes[e.id]; lines.push('- **' + e.titel + '** (' + e.id + ')' + (n.status ? ' – ' + STATUS.find(s => s[0] === n.status)[1] : '') + (n.text ? ': ' + n.text.replace(/\n+/g, ' ') : '')); });
      lines.push('');
    });
    if (lines.length <= 4) lines.push('_Noch keine Anmerkungen._');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }));
    a.download = 'kai-unterwegs-galerie-anmerkungen.md';
    document.body.append(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function build() {
    const main = document.getElementById('galerie'), toc = document.getElementById('g-toc');
    main.textContent = '';
    let nr = 0;
    sections().forEach(([id, titel, info, items]) => {
      toc.append(h('a', { href: '#s-' + id }, titel));
      main.append(h('section', { class: 'g-section', id: 's-' + id },
        h('h2', null, titel), h('p', { class: 'g-info' }, info),
        h('div', { class: 'g-grid' }, items.map(e => tile(e, ++nr)))));
    });
    document.getElementById('g-date').textContent = new Date().toLocaleDateString('de-DE');
    document.getElementById('g-export').onclick = exportMd;
    document.getElementById('g-print').onclick = () => { updateCount(); window.print(); };
    document.getElementById('g-reset').onclick = () => {
      if (!confirm('Alle Anmerkungen in diesem Browser löschen?')) return;
      notes = {}; save();
      document.querySelectorAll('.g-tile').forEach(t => { t.dataset.status = ''; t.querySelector('select').value = ''; t.querySelector('textarea').value = ''; });
      updateCount();
    };
    updateCount();
  }

  build();
  FA.galerie = { sections, exportMd };
})(globalThis);
