/* Kai unterwegs – isometrische Pixelwelt „Ingelheimer Aue“.
 * Projektion: Brettkoordinaten (1600×1000) → 2:1-Isometrie, Bodenkacheln 32×16 px (40 Brett-Einheiten).
 * Schematisch, nicht maßstäblich. Anlagen nach öffentlichen Angaben (kmw-ag.de, Wikipedia, Stand 12/2026). */
(function (root) {
  'use strict';
  const FA = root.FA, B = FA.board, PX = FA.pixel;

  const K = 0.4, G = 40, NX = B.W / G, NY = B.H / G, SLAB = 14;
  const OX = Math.round(B.H * K) + 16, OY = 78;
  const CW = Math.round((B.W + B.H) * K) + 32;
  const CH = OY + Math.round((B.W + B.H) * K / 2) + SLAB + 14;
  const proj = (x, y) => [Math.round(OX + (x - y) * K), Math.round(OY + (x + y) * K / 2)];

  /* ---------- Jahreszeit und Baufortschritt folgen der Karriere ---------- */
  const SEASON_OF = { start: 'fruehling', ausbildung: 'fruehling', studium: 'fruehling', festanstellung: 'sommer', experte: 'sommer', fuehrung: 'sommer',
    weiterbildung: 'herbst', projekt: 'herbst', geschaeftsleitung: 'herbst', ruhestand: 'winter' };
  const SEASON_LABEL = { fruehling: 'Frühling', sommer: 'Sommer', herbst: 'Herbst', winter: 'Winter' };
  let SEASON = 'fruehling', BUILD = 0;
  const stageOf = p => p >= 0.85 ? 2 : p >= 0.45 ? 1 : 0;
  /** Setzt Jahreszeit (aus der Lebensphase) und Bauabschnitt (aus dem Fortschritt). true = statische Ebene neu zeichnen. */
  function setEra(phase, progress) {
    const s = SEASON_OF[phase] || SEASON, b = stageOf(progress || 0), changed = s !== SEASON || b !== BUILD;
    SEASON = s; BUILD = b;
    return changed;
  }
  const GRASS = {
    fruehling: { base: ['#76bb4c', '#7cc04f', '#70b548'], dots: ['#63a33f', '#9ad36b'], flower: ['#ffd6e7', '#fff6a0', '#ffffff', '#ffb7d0'], fp: 0.16 },
    sommer:    { base: ['#6cae48', '#71b34b', '#67a944'], dots: ['#5b9a3b', '#88c65e'], flower: ['#fff6a0', '#ffffff'], fp: 0.07 },
    herbst:    { base: ['#93a548', '#8a9e44', '#9caf4e'], dots: ['#77883a', '#bcb45c'], flower: ['#d9822b', '#c0392b', '#e0b03a', '#a0522d'], fp: 0.24 },
    winter:    { base: ['#e9eef2', '#e2e9ee', '#eef3f6'], dots: ['#cdd8e0', '#ffffff'], flower: ['#93ad8b', '#b9c7cf'], fp: 0.08 }
  };

  const COL = { wissen: '#2f6fdd', strategie: '#00897b', szenario: '#c76a12', praxis: '#7b45c9', ereignis: '#c2245f', projekt: '#7a5446', zahltag: '#2e8b3a', gate: '#ffb703', start: '#4a6882', ziel: '#ffd166', weg: '#efe0b4' };
  const PROJECTS = { bhkw: 1, motorenkraftwerk: 2, batteriespeicher: 3, 'green-rocks': 4, grosswaermepumpe: 5, campus: 6 };
  const PROJECT_NAMES = { bhkw: 'Blockheizkraftwerk (BHKW)', motorenkraftwerk: 'Motorenkraftwerk', batteriespeicher: 'Batteriespeicher', 'green-rocks': 'Rechenzentrum Green Rocks', grosswaermepumpe: 'Großwärmepumpe', campus: 'KMW Campus' };
  /* Phasenschilder: [Text, Lane, Phase] – stehen am Anfang des jeweiligen Abschnitts */
  const ZONES = [['Ausbildung', 'A', 'ausbildung', 0.6], ['Studium', 'S', 'studium', 0.5], ['Festanstellung', 'F', 'festanstellung', 0.72], ['Fachlaufbahn', 'X', 'experte', 0.5],
    ['Teamleitung', 'L', 'fuehrung', 0.15, 60], ['Weiterbildung', 'W', 'weiterbildung', 0.5], ['Projekte', 'C', 'projekt', 0.6], ['Geschäftsleitung', 'R', 'geschaeftsleitung', 0.4]];

  /* ---------- Hilfen ---------- */
  function hash(a, b) { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map(k => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); };
  function segDist(x, y, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0;
    return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy);
  }
  function resample(pts, step) {
    const out = [pts[0]]; let rest = 0;
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      let t = step - rest;
      while (t <= L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; }
      rest = L - (t - step);
    }
    out.push(pts[pts.length - 1]);
    return out;
  }

  /* ---------- Rhein, Spielweg, Gelände ---------- */
  /* Rhein entlang der Vorderkante (Gaßnerallee-Ufer), Hafenbecken hinter dem Werksgelände */
  const riverPts = resample([[560, 1120], [900, 1035], [1200, 1010], [1660, 1000]], 20);
  const inBasin = (x, y) => x >= 1150 && y >= 478 && y < 600;
  function distRiver(x, y) { let d = Infinity; for (let i = 0; i + 1 < riverPts.length; i++) d = Math.min(d, segDist(x, y, riverPts[i], riverPts[i + 1])); return d; }

  const roadPts = [];
  B.roads.forEach(d => {
    const n = (d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number), pts = [];
    for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    resample(pts, 4).forEach(p => roadPts.push(p));
  });
  const nearRoad = (x, y, d) => roadPts.some(p => Math.abs(p[0] - x) < d && Math.abs(p[1] - y) < d && Math.hypot(p[0] - x, p[1] - y) < d);

  const SITES = [[880, 600, 1600, 920], [760, 872, 880, 935]];
  const CITY = [0, 640, 250, 790];
  const inSite = (x, y) => SITES.some(r => x >= r[0] && x < r[2] && y >= r[1] && y < r[3]);
  const TER = [];
  for (let j = 0; j < NY; j++) {
    TER.push([]);
    for (let i = 0; i < NX; i++) {
      const x = i * G + G / 2, y = j * G + G / 2, d = distRiver(x, y);
      TER[j].push(d < 70 || inBasin(x, y) ? 'water' : inSite(x, y) ? 'concrete' : x >= CITY[0] && x < CITY[2] && y >= CITY[1] && y < CITY[3] ? 'city' : d < 92 ? 'sand' : 'grass');
    }
  }
  const terrain = (x, y) => { const i = Math.floor(x / G), j = Math.floor(y / G); return i >= 0 && j >= 0 && i < NX && j < NY ? TER[j][i] : 'out'; };

  /* ---------- Sammellisten für Animation, Tooltips, Beschriftung ---------- */
  let HOT, STACKS, TURBINES, WATER, LABELS, OCC, SHIP_PATH, BADGES = [], COWS = [], HIKERS = [], KONTAKT_POS = [];

  /* ---------- Boden ---------- */
  function ground(P) {
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
      const [cx, cy] = proj(i * G + G / 2, j * G + G / 2), t = TER[j][i], h = hash(i, j);
      const win = SEASON === 'winter';
      if (t === 'water') {
        P.diamond(cx, cy, 32, win ? (h < 0.5 ? '#4b87b1' : '#4783ad') : (h < 0.5 ? '#3a88c0' : '#3784bc'));
        if (h > 0.6) P.rect(cx - 6 + ((h * 40) | 0) % 8, cy - 1 + ((h * 70) | 0) % 3, 4, 1, '#4f9dd1');
        WATER.push([cx, cy, h]);
      } else if (t === 'concrete') {
        P.diamond(cx, cy, 32, win ? (h < 0.5 ? '#dcdcd6' : '#d6d6cf') : (h < 0.5 ? '#c3c0b0' : '#bebbaa'));
        P.line(cx - 15, cy - 1, cx - 1, cy - 8, '#acaa98');
        if (h > 0.8) P.px(cx + 4, cy + 1, '#a8a594');
      } else if (t === 'city') {
        P.diamond(cx, cy, 32, win ? (h < 0.5 ? '#e4e2dc' : '#dedbd4') : (h < 0.5 ? '#d3c9b6' : '#cdc3af'));
        P.line(cx - 15, cy - 1, cx - 1, cy - 8, '#bdb29c'); P.line(cx + 1, cy - 8, cx + 15, cy - 1, '#bdb29c');
      } else if (t === 'sand') {
        P.diamond(cx, cy, 32, win ? '#e8e4d8' : '#dcc890');
        for (let k = 0; k < 4; k++) P.px(cx + Math.round((hash(i * 5 + k, j) - 0.5) * 18), cy + Math.round((hash(i, j * 5 + k) - 0.5) * 6), '#c8b37a');
      } else {
        const g = GRASS[SEASON];
        P.diamond(cx, cy, 32, g.base[Math.floor(h * 3)]);
        for (let k = 0; k < 5; k++) P.px(cx + Math.round((hash(i * 7 + k, j * 3) - 0.5) * 18), cy + Math.round((hash(i * 3, j * 7 + k) - 0.5) * 6), g.dots[k % 2]);
        if (hash(i + 99, j) < g.fp) { const fx = cx + Math.round((hash(i, j + 5) - 0.5) * 14), fy = cy + Math.round((hash(i + 5, j) - 0.5) * 4), fc = g.flower[Math.floor(hash(i + 7, j + 3) * g.flower.length)]; P.px(fx, fy, fc); P.px(fx + 1, fy + 1, SEASON === 'herbst' ? PX.shade(fc, 0.8) : '#fff'); }
      }
    }
  }
  function slab(P) {
    const face = (a, b, water, left) => {
      a = [a[0], a[1] + 1]; b = [b[0], b[1] + 1];
      P.poly([a, b, [b[0], b[1] + SLAB], [a[0], a[1] + SLAB]], water ? (left ? '#2f72a6' : '#285f8c') : (left ? '#8d6b45' : '#6c5034'));
      if (water) { P.line(a[0], a[1], b[0], b[1], '#6fb3de'); return; }
      const RIM = { fruehling: ['#58993a', '#467f33'], sommer: ['#4f8f36', '#3e7430'], herbst: ['#7d8e3a', '#6a7a32'], winter: ['#e3eaee', '#c9d4db'] }[SEASON];
      const rim = left ? RIM[0] : RIM[1], strat = left ? '#7a5a38' : '#5b4229';
      P.line(a[0], a[1], b[0], b[1], rim); P.line(a[0], a[1] + 1, b[0], b[1] + 1, rim);
      [5, 9, 12].forEach(k => P.line(a[0], a[1] + k, b[0], b[1] + k, strat));
    };
    for (let i = 0; i < NX; i++) { const j = NY - 1, [cx, cy] = proj(i * G + 20, j * G + 20); face([cx - 16, cy], [cx, cy + 8], TER[j][i] === 'water', true); }
    for (let j = 0; j < NY; j++) { const i = NX - 1, [cx, cy] = proj(i * G + 20, j * G + 20); face([cx, cy + 8], [cx + 16, cy], TER[j][i] === 'water', false); }
  }
  function roads(P) {
    // Spielweg: eigene Ebene in Phasenfarben, halbtransparent aufgelegt, damit die Wiese durchscheint
    const lay = document.createElement('canvas'); lay.width = CW; lay.height = CH;
    const Q = PX.create(lay.getContext('2d'));
    const PH = B.list.filter(n => n.phase && B.PHASES[n.phase]);
    const colAt = p => { let best = PH[0], bd = Infinity; PH.forEach(n => { const d = (n.x - p[0]) ** 2 + (n.y - p[1]) ** 2; if (d < bd) { bd = d; best = n; } }); return B.PHASES[best.phase].color; };
    const S = roadPts.map(p => [proj(p[0], p[1]), colAt(p)]);
    S.forEach(([[x, y], c]) => Q.diamond(x, y, 24, PX.shade(c, 0.6)));
    S.forEach(([[x, y], c]) => Q.diamond(x, y, 16, PX.shade(c, 1.35)));
    P.ctx.save(); P.ctx.globalAlpha = 0.45; P.ctx.drawImage(lay, 0, 0); P.ctx.restore();
    // Straßen der Aue (Asphalt): Gaßnerallee am Ufer, Kraftwerkallee, Mühlenstraße am Hafenbecken
    [[[890, 912], [1600, 912]], [[900, 862], [1110, 862], [1122, 820], [1125, 612]], [[900, 612], [1600, 612]]].forEach(line => {
      const A = resample(line, 4).map(p => proj(p[0], p[1]));
      A.forEach(([x, y]) => P.diamond(x, y, 24, '#5f6469'));
      A.forEach(([x, y]) => P.diamond(x, y, 16, '#80858a'));
      A.forEach(([x, y], i) => { if (i % 6 < 2) P.px(x, y, '#f4f1e6'); });
    });
  }

  /* ---------- Bauteile ---------- */
  function bld(P, add, x, y, fw, fd, h, base, o) {
    o = o || {};
    const A = Math.max(1, Math.round(fw * K / 2)), Bb = Math.max(1, Math.round(fd * K / 2)), [bx, by] = proj(x, y);
    if (!o.noOcc) OCC.push([x - 14, y - 14, x + fw + 14, y + fd + 14]);
    add(x + fw + y + fd + (o.dz || 0), () => {
      const res = P.box(bx, by - (o.lift || 0), A, Bb, h, PX.pal(base), o);
      const snow = SEASON === 'winter' && !o.flat && !o.noSnow && h > 1;
      if (snow && !o.roof) { P.poly([res.t, res.r, res.f, res.l], '#f3f7fa'); P.line(res.l[0], res.l[1], res.f[0] - 1, res.f[1], '#cfdbe3'); P.line(res.f[0], res.f[1], res.r[0] - 1, res.r[1] + 1, '#b9c8d2'); }
      if (o.win) windows(P, res, o.win);
      if (o.roof) P.roof(res, o.roof[0], snow ? '#eef3f7' : o.roof[1], o.roof[2] || PX.shade(base, 0.85));
      if (o.after) o.after(res);
    }, [x, y, x + fw, y + fd]);
  }
  /** Fensterreihen auf beiden sichtbaren Seiten. */
  function windows(P, b, w) {
    const rows = w.rows || 1, c = w.color || '#5d7f99', step = w.step || 4;
    for (let r = 0; r < rows; r++) {
      const dy = 3 + r * (w.gap || 5);
      if (dy + 2 >= b.H) break;
      for (const [a, z] of [[b.l, b.f], [b.f, b.r]]) {
        const len = Math.abs(z[0] - a[0]);
        for (let s = 2; s < len - 1; s += step) { const x = a[0] + Math.sign(z[0] - a[0]) * s, y = a[1] + (z[1] - a[1]) * s / len + dy; P.rect(x, y, 1, 2, c); }
      }
    }
  }
  function bands(P, b, ks, c) {
    ks.forEach(k => {
      P.poly([[b.l[0], b.l[1] + k], [b.f[0], b.f[1] + k], [b.f[0], b.f[1] + k + 2], [b.l[0], b.l[1] + k + 2]], c);
      P.poly([[b.f[0], b.f[1] + k], [b.r[0], b.r[1] + k], [b.r[0], b.r[1] + k + 2], [b.f[0], b.f[1] + k + 2]], PX.shade(c, 0.78));
    });
  }
  function chimney(P, add, x, y, w, h, o) {
    o = o || {};
    bld(P, add, x, y, w, w, h, o.color || '#dfe4e8', {
      dz: o.dz || 0, noOcc: o.noOcc, after: b => {
        if (o.bands) bands(P, b, [3, 9], '#c0392b');
        if (o.stripes) bands(P, b, [8, 22, 40, 60, 80].filter(k => k < h - 4), o.stripes);
        if (o.top) bands(P, b, [0, 2, 4], o.top);
        P.rect(b.l[0] + 1, b.t[1] + 1, b.r[0] - b.l[0] - 2, 1, '#555');
        if (h > 40) { const k = 10; P.rect(b.l[0] - 1, b.l[1] + k, b.r[0] - b.l[0] + 2, 1, '#5f6469'); P.rect(b.l[0] - 1, b.l[1] + k + 1, 1, 2, '#5f6469'); P.rect(b.r[0], b.r[1] + k + 1, 1, 2, '#5f6469'); P.px((b.t[0] + b.f[0]) / 2, b.t[1] - 1, '#ff3b30'); }
        for (let k = 14; k < h - 4 && h > 40; k += 8) P.px(b.f[0] + 1, b.f[1] + k, '#8c979f');
        if (o.steam !== false) STACKS.push([(b.t[0] + b.f[0]) / 2, b.t[1], hash(x, y)]);
      }
    });
  }
  /* ---------- Detail-Bausteine ---------- */
  /** Aufbau auf einem Dach oder Bauteil in Höhe lift. */
  const onTop = (P, add, x, y, fw, fd, h, base, lift, o) => bld(P, add, x, y, fw, fd, h, base, Object.assign({}, o || {}, { lift, dz: 160 + (o && o.dz || 0), noOcc: true }));
  /** Rohrleitung auf Stützen: Punkte in Brettkoordinaten, Höhe h (px). */
  function pipe(P, add, pts, h, c, o) {
    o = o || {};
    const S = pts.map(q => proj(q[0], q[1])), d = Math.max(...pts.map(q => q[0] + q[1])) + (o.dz || 1);
    add(d, () => {
      for (let i = 0; i + 1 < S.length; i++) {
        const [x0, y0] = S[i], [x1, y1] = S[i + 1];
        if (o.supports !== false) { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / 10)); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; P.rect(x, y - h, 1, h, '#6b747c'); } }
        P.line(x0, y0 - h - 1, x1, y1 - h - 1, PX.shade(c, 1.3)); P.line(x0, y0 - h, x1, y1 - h, c);
        if (o.c2) { P.line(x0, y0 - h + 2, x1, y1 - h + 2, o.c2); }
      }
    }, o.fp);
  }
  /** Bauzaun / Werkszaun als Linie mit Pfosten. */
  function fenceLine(P, add, a, b, c) {
    const A = proj(a[0], a[1]), Bp = proj(b[0], b[1]), n = Math.max(1, Math.round(Math.abs(Bp[0] - A[0]) / 4));
    add(Math.max(a[0] + a[1], b[0] + b[1]) + 2, () => {
      P.line(A[0], A[1] - 4, Bp[0], Bp[1] - 4, c || '#9aa5ad'); P.line(A[0], A[1] - 2, Bp[0], Bp[1] - 2, PX.shade(c || '#9aa5ad', 0.85));
      for (let k = 0; k <= n; k++) { const x = A[0] + (Bp[0] - A[0]) * k / n, y = A[1] + (Bp[1] - A[1]) * k / n; P.rect(x, y - 5, 1, 5, '#6b747c'); }
    });
  }
  function lamp(P, add, x, y) { const [sx, sy] = proj(x, y); add(x + y, () => { P.rect(sx, sy - 12, 1, 12, '#5f6469'); P.rect(sx, sy - 13, 3, 1, '#5f6469'); P.px(sx + 2, sy - 12, '#ffe8a0'); }); }
  const CARS = ['#c0392b', '#2e86c1', '#ecf0f1', '#34495e', '#7f8c8d', '#d4ac0d', '#16a085'];
  function cars(P, add, x0, y0, n, dx, dy) {
    for (let i = 0; i < n; i++) { if (hash(x0 + i, y0) < 0.25) continue; const x = x0 + i * (dx || 12), y = y0 + i * (dy || 0); bld(P, add, x, y, 9, 5, 3, CARS[Math.floor(hash(i, x0) * CARS.length)], { noOcc: true, after: b => P.px(b.f[0] - 1, b.f[1] - 1, '#bfe6ff') }); }
  }
  /** Ventilatoren (Rückkühler) auf einer Dachfläche. */
  function fans(P, add, x, y, cols, rows, step, lift, base) {
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) onTop(P, add, x + c * step, y + r * step, step - 3, step - 3, 3, base || '#8c979f', lift, {
      after: b => { const cx = (b.t[0] + b.f[0]) / 2, cy = (b.t[1] + b.f[1]) / 2; P.ellipse(cx, cy, 2, 1, '#3d464d'); P.px(cx, cy, '#c9d1d6'); }
    });
  }
  /** Projektnummer als kleines Schild über dem Gebäude (Verbindung zum Projektfeld). */
  function projBadge(x, y, h, n) { const [sx, sy] = proj(x, y); BADGES.push([sx, sy - h - 8, n]); }
  function excavator(P, add, x, y) {
    const [sx, sy] = proj(x, y);
    add(x + y + 5, () => {
      P.rect(sx - 6, sy - 2, 11, 2, '#2c3e50'); P.rect(sx - 5, sy - 7, 8, 5, '#f1c40f'); P.rect(sx - 4, sy - 6, 3, 2, '#bfe6ff');
      P.line(sx + 2, sy - 7, sx + 8, sy - 13, '#d4a20b'); P.line(sx + 8, sy - 13, sx + 12, sy - 6, '#d4a20b'); P.rect(sx + 10, sy - 6, 4, 2, '#5f6469');
    });
  }
  function pile(P, add, x, y, c) { const [sx, sy] = proj(x, y); add(x + y, () => { P.ellipse(sx, sy - 1, 6, 3, PX.shade(c, 0.8)); P.ellipse(sx - 1, sy - 2, 4, 2, c); }); }
  function towerCrane(P, add, x, y, h, jib) {
    bld(P, add, x, y, 6, 6, h, '#f1c40f', { noOcc: true, after: b => {
      const tx = b.t[0], ty = b.t[1];
      for (let k = 2; k < h - 2; k += 5) P.line(b.l[0] + 1, b.l[1] + k, b.f[0], b.f[1] + k + 2, '#b38f09');
      P.rect(tx - jib, ty - 2, jib + 14, 2, '#d4a20b'); P.rect(tx + 8, ty - 1, 6, 4, '#7f8c8d'); P.rect(tx - 2, ty - 6, 3, 4, '#2c3e50');
      P.line(tx - 2, ty - 6, tx - jib, ty - 2, '#b38f09'); const hx = tx - Math.round(jib * 0.7); P.line(hx, ty, hx, ty + 16, '#2c3e50'); P.rect(hx - 1, ty + 16, 3, 2, '#2c3e50');
    } });
  }
  function transformer(P, add, x, y) { bld(P, add, x, y, 10, 8, 6, '#6f7d84', { noOcc: true, after: b => { for (let k = 0; k < 3; k++) { P.rect(b.t[0] - 3 + k * 3, b.t[1] - 3, 1, 3, '#d9dde0'); P.px(b.t[0] - 3 + k * 3, b.t[1] - 4, '#8c6b3e'); } for (let k = 1; k < 6; k += 2) P.line(b.l[0] + 1, b.l[1] + k, b.f[0] - 1, b.f[1] + k, '#55626a'); } }); }

  function label(x, y, h, text, o) { const [cx, cy] = proj(x, y); LABELS.push([cx, cy - h - 14, text, o || {}]); }
  function hot(x0, y0, x1, y1, h, title, text) {
    const t = proj(x0, y0), l = proj(x0, y1), r = proj(x1, y0), f = proj(x1, y1);
    HOT.push({ box: [l[0], t[1] - h - 16, r[0], f[1]], title, text });
  }
  function mast(P, x, y) {
    const c = '#6b747c';
    P.line(x - 5, y, x - 1, y - 34, c); P.line(x + 5, y, x + 1, y - 34, c);
    [-26, -18, -10].forEach(k => P.line(x - 9 + (k + 34) / 8, y + k, x + 9 - (k + 34) / 8, y + k, c));
    P.line(x - 4, y - 4, x + 3, y - 12, c); P.line(x + 4, y - 4, x - 3, y - 12, c);
  }

  /* ---------- Kulisse (Anordnung nach Luftbild-Skizze der KMW, Stand 12/2026) ---------- */
  function scenery(P, add) {
    /* Hafen (Containerterminal) – linkes Ende am Rhein */
    const cc = ['#c0392b', '#2e86c1', '#d4ac0d', '#27ae60', '#8e44ad', '#e67e22', '#7f8c8d', '#e84393'];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      const x = 886 + c * 26, y = 772 + r * 18;
      if (hash(c, r + 40) < 0.12) continue;
      const lv = 1 + Math.floor(hash(c + 9, r) * 3);
      for (let k = 0; k < lv; k++) bld(P, add, x, y, 22, 12, 5, cc[Math.floor(hash(c * 3 + k, r * 5) * 8)], { lift: k * 5, dz: k, noOcc: k > 0 });
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
      const x = 770 + c * 26, y = 880 + r * 16;
      if (nearRoad(x + 11, y + 6, 28) || hash(c + 3, r + 70) < 0.1) continue;
      const lv = 1 + Math.floor(hash(c + 19, r) * 3);
      for (let k = 0; k < lv; k++) bld(P, add, x, y, 22, 12, 5, cc[Math.floor(hash(c * 7 + k, r * 3) * 8)], { lift: k * 5, dz: k, noOcc: k > 0 });
    }
    bld(P, add, 888, 862, 6, 6, 30, '#e0a100', { noOcc: true });
    bld(P, add, 962, 862, 6, 6, 30, '#e0a100', { noOcc: true });
    bld(P, add, 888, 862, 80, 6, 4, '#f1b400', { lift: 30, dz: 80, noOcc: true });
    hot(765, 765, 970, 930, 30, 'Hafen / Containerterminal', 'Containerhafen auf der Ingelheimer Aue, seit 2011 in Betrieb (Frankenbach).');
    // Hafen: Kranschienen, Lkw mit Container, Flutlicht
    pipe(P, add, [[880, 858], [975, 858]], 1, '#5f6469', { supports: false });
    pipe(P, add, [[880, 870], [975, 870]], 1, '#5f6469', { supports: false });
    bld(P, add, 905, 878, 26, 8, 3, '#2c3e50', { noOcc: true }); bld(P, add, 905, 878, 20, 8, 5, '#e67e22', { lift: 3, dz: 2, noOcc: true }); bld(P, add, 931, 878, 7, 8, 6, '#ecf0f1', { noOcc: true });
    [[878, 800], [880, 900]].forEach(([x, y]) => { const [sx, sy] = proj(x, y); add(x + y, () => { P.rect(sx, sy - 26, 1, 26, '#5f6469'); P.rect(sx - 2, sy - 28, 5, 2, '#dfe4e8'); }); });

    /* Müllheizkraftwerk (grüne Fassade) */
    bld(P, add, 990, 712, 56, 96, 24, '#8fbf9a', { win: { rows: 2, color: '#5f8f6a', step: 5, gap: 9 } });
    bld(P, add, 1052, 728, 36, 62, 32, '#a7cfa8', { win: { rows: 3, color: '#5f8f6a', gap: 9 } });
    bld(P, add, 996, 745, 32, 40, 5, '#c9d8cc', { lift: 24, dz: 2, noOcc: true });
    chimney(P, add, 1100, 756, 9, 80, { color: '#dfe8ee' });
    hot(985, 700, 1114, 820, 84, 'Müllheizkraftwerk (MHKW)', 'Drei Verbrennungslinien, rund 350.000 t Abfall pro Jahr. Mit dem Kraftwerk 3 gekoppelt, liefert Dampf ins Mainzer Fernwärmenetz.');
    // MHKW: Anlieferhalle mit Toren, Rauchgasreinigung, Kranbahn, Firmenband
    bld(P, add, 975, 790, 14, 30, 12, '#7fae8a', { win: { rows: 1, color: '#3e5c45', step: 6 }, after: b => { for (let k = 0; k < 3; k++) { const x = b.l[0] + 3 + k * 6, y = b.l[1] + 4 + k * 3; P.rect(x, y, 4, 7, '#3e4a44'); } } });
    [[1088, 790], [1092, 772]].forEach(([x, y]) => { const [cx, cy] = proj(x, y); add(x + y + 6, () => P.cylinder(cx, cy, 3, 22, '#cfd8d2', { band: 5, bandColor: '#9fb5a8' })); });
    pipe(P, add, [[1088, 772], [1100, 760]], 20, '#a8b3ad', { supports: false, dz: 30 });
    onTop(P, add, 1055, 735, 30, 50, 4, '#88a890', 32, { win: { rows: 1, color: '#5f8f6a', step: 2 } });
    bld(P, add, 990, 712, 56, 96, 0, '#8fbf9a', { lift: 6, dz: 1, noOcc: true, outline: false, flat: true, after: b => { P.line(b.l[0], b.l[1] + 1, b.f[0] - 1, b.f[1] + 1, '#2e86c1'); P.line(b.f[0], b.f[1] + 1, b.r[0] - 1, b.r[1] + 1, '#236b9c'); } });
    lamp(P, add, 1120, 862); lamp(P, add, 1000, 850);

    /* KMW-Verwaltung vor dem MHKW */
    bld(P, add, 1010, 872, 54, 32, 16, '#7cc8b8', { win: { rows: 2, color: '#3f7f73', step: 3, gap: 6 } });
    hot(1000, 868, 1070, 906, 18, 'Kraftwerke Mainz-Wiesbaden AG', 'Verwaltung an der Kraftwerkallee.');
    // Verwaltung: Vordach, Fahnen, Parkplatz
    bld(P, add, 1028, 866, 16, 6, 2, '#ecf0f1', { lift: 6, dz: 3, noOcc: true });
    [[1068, 870], [1068, 880], [1068, 890]].forEach(([x, y], i) => { const [sx, sy] = proj(x, y); add(x + y, () => { P.rect(sx, sy - 16, 1, 16, '#c9d1d6'); P.rect(sx + 1, sy - 16, 4, 3, ['#2e86c1', '#ffd166', '#27ae60'][i]); }); });
    cars(P, add, 1075, 872, 4, 0, 9);

    /* Wärmespeicher hinter dem MHKW */
    [[990, 645, 9, 32], [1040, 630, 9, 32], [1012, 682, 9, 32], [1082, 655, 6, 26]].forEach(([x, y, r, hh]) => {
      const [cx, cy] = proj(x, y);
      OCC.push([x - 30, y - 30, x + 30, y + 30]);
      add(x + y + 25, () => P.cylinder(cx, cy, r, hh, '#e7efe9', { band: 10, bandColor: '#b9cfc0' }));
    });
    hot(970, 615, 1110, 712, 40, 'Wärmespeicher', 'Große Tanks puffern die Wärme der KWK-Anlagen auf der Aue über mehrere Stunden.');
    // Wärmespeicher: Leitern, Verbindungsleitungen (Vorlauf rot, Rücklauf blau)
    [[990, 645, 9, 32], [1040, 630, 9, 32], [1012, 682, 9, 32]].forEach(([x, y, r, hh]) => { const [cx, cy] = proj(x, y); add(x + y + 26, () => { P.rect(cx + r - 3, cy - hh, 1, hh, '#7d8f86'); for (let k = 2; k < hh; k += 3) P.px(cx + r - 2, cy - hh + k, '#7d8f86'); P.rect(cx - r + 1, cy - hh - 1, 2 * r - 1, 1, '#9aa5ad'); }); });
    pipe(P, add, [[1000, 655], [1040, 640], [1082, 662], [1125, 650]], 6, '#c0392b', { dz: 40 });
    pipe(P, add, [[1000, 662], [1040, 647], [1082, 669], [1125, 657]], 4, '#2e86c1', { dz: 41 });

    /* MuFu */
    bld(P, add, 1155, 770, 58, 58, 16, '#b9c0c6', { win: { rows: 3, color: '#6c7a86', step: 4, gap: 7 }, after: b => P.poly([b.t, b.r, b.f, b.l], '#7fae6e') });
    hot(1140, 760, 1220, 840, 26, 'MuFu – Multifunktionsgebäude', 'Multifunktionsgebäude mit Hochregallager, Büros und dem großen Besprechungsraum.');
    // MuFu: Hochregallager (hoher Block), Laderampen, Dachbegrünung, Lichtbänder
    bld(P, add, 1157, 772, 22, 54, 30, '#8fa3b3', { dz: 5, noOcc: true, after: b => { for (let q = 2; q < 22; q += 3) { const x = b.l[0] + q, y = b.l[1] + q / 2; P.rect(x, y + 2, 1, b.H - 4, '#7a8e9e'); } } });
    bld(P, add, 1160, 830, 50, 6, 4, '#5f6469', { noOcc: true, after: b => { for (let k = 0; k < 4; k++) { const x = b.l[0] + 3 + k * 6, y = b.l[1] + 1 + k * 3; P.rect(x, y, 3, 3, '#2c3e50'); } } });
    onTop(P, add, 1190, 790, 18, 18, 3, '#d6dde2', 16);

    /* KMW Campus – Projekt ⑥ (zwischen MuFu und Rechenzentrum) */
    bld(P, add, 1152, 862, 48, 38, 12, '#d8c59a', { roof: [7, '#b5543c'], win: { rows: 1, color: '#7a6a4a', step: 4 } });
    bld(P, add, 1214, 862, 34, 38, 16, '#e4ebf0', { win: { rows: 2, color: '#5aa0cf', step: 3, gap: 6 } });
    hot(1150, 852, 1262, 900, 28, '⑥ KMW Campus', BUILD < 2 ? 'Neuer Standort mit rund 16.000 m², davon 2.500 m² Werkstatt und 1.500 m² Verwaltung, erwartet 2027.' : 'Neuer Standort mit rund 16.000 m², davon 2.500 m² Werkstatt und 1.500 m² Verwaltung – eröffnet.');
    // Campus: Werkstatttore, Solardach, Gerüst am Bürobau (im Bau), Fahrradständer
    bld(P, add, 1152, 862, 48, 38, 0, '#d8c59a', { noOcc: true, flat: true, outline: false, after: b => { for (let k = 0; k < 3; k++) { const x = b.l[0] + 4 + k * 8, y = b.l[1] + 2 + k * 4; P.rect(x, y - 1, 5, 7, '#7a6a4a'); P.rect(x, y - 1, 5, 1, '#5a4d34'); } } });
    for (let k = 0; k < 3; k++) onTop(P, add, 1218 + k * 10, 866, 8, 28, 1, '#2b4d7a', 16, { noSnow: true, win: { rows: 1, color: '#7fa6d6', step: 2 } });
    if (BUILD < 2) {   // Bürobau eingerüstet, Kran
      add(1214 + 34 + 862 + 38 + 6, () => { const C = [proj(1212, 860), proj(1250, 860), proj(1250, 902)]; C.forEach(([x, y]) => P.line(x, y - 1, x, y - 22, '#e67e22')); [6, 12, 18].forEach(k => { P.line(C[0][0], C[0][1] - k, C[1][0], C[1][1] - k, '#e67e22'); P.line(C[1][0], C[1][1] - k, C[2][0], C[2][1] - k, '#e67e22'); }); });
      towerCrane(P, add, 1262, 860, 54, 30);
    } else {   // eröffnet: Fahnen am Eingang, Fahrräder
      [[1252, 878], [1252, 888]].forEach(([x, y]) => { const [fx, fy] = proj(x, y); add(x + y + 2, () => { P.rect(fx, fy - 18, 1, 18, '#9aa5ad'); P.rect(fx + 1, fy - 18, 6, 4, '#ffffff'); P.rect(fx + 1, fy - 18, 2, 4, '#e30613'); }); });
      cars(P, add, 1256, 900, 3, 6, 0);
    }
    projBadge(1205, 880, 34, 6);

    /* Motorenkraftwerk – Projekt ② (Baufeld hinter MuFu): wächst mit der Karriere – Baugrube, Rohbau, Betrieb */
    bld(P, add, 1160, 640, 100, 92, 2, BUILD < 2 ? '#cdb98a' : '#c3c0b0', { flat: true, outline: false });
    const motorCrane = () => bld(P, add, 1262, 705, 7, 7, 66, '#f1c40f', {
      noOcc: true, noSnow: true, after: b => {
        const x = b.t[0], y = b.t[1];
        P.rect(x - 46, y - 2, 58, 2, '#d4a20b'); P.rect(x - 2, y - 6, 3, 4, '#2c3e50');
        P.line(x - 34, y, x - 34, y + 20, '#2c3e50'); P.rect(x - 36, y + 20, 5, 3, '#2c3e50');
        for (let k = 0; k < 68; k += 6) P.line(b.l[0] + 1, b.l[1] + k, b.f[0], b.f[1] + k + 2, '#b38f09');
      }
    });
    if (BUILD === 0) {
      bld(P, add, 1178, 660, 46, 40, 10, '#cfd6db', { lift: 2, dz: 2, noOcc: true });
      add(1160 + 100 + 640 + 92 + 3, () => {
        const C = [proj(1172, 652), proj(1250, 652), proj(1250, 722), proj(1172, 722)], H = 20, c = '#e67e22';
        C.forEach(([x, y]) => P.line(x, y - 2, x, y - 2 - H, c));
        [H, H / 2].forEach(k => C.forEach((p, i) => { const q = C[(i + 1) % 4]; P.line(p[0], p[1] - 2 - k, q[0], q[1] - 2 - k, c); }));
        for (let k = 0; k < 6; k++) { const [x, y] = proj(1240 + (k % 3) * 8, 700 + Math.floor(k / 3) * 12); P.px(x, y, '#a8925f'); }
      });
      motorCrane();
      hot(1145, 630, 1270, 740, 70, '② Motorenkraftwerk (Baugrube)', 'Rund 54 MW Strom aus 12 wasserstofffähigen Gasmotoren, geplant für 2027.');
      // Motorenkraftwerk-Baustelle: Fundamente, 12 Kaminstutzen, Bagger, Bürocontainer, Material, Bauzaun
      for (let k = 0; k < 12; k++) bld(P, add, 1190 + (k % 6) * 9, 708 + Math.floor(k / 6) * 9, 3, 3, 6 + (k % 3) * 3, '#9aa5ad', { lift: 2, dz: 4, noOcc: true });
      excavator(P, add, 1232, 668); excavator(P, add, 1172, 718);
      [[1236, 712, 0], [1236, 712, 1], [1250, 690, 0]].forEach(([x, y, lv]) => bld(P, add, x, y, 14, 7, 5, lv ? '#f4f6f7' : '#dfe4e8', { lift: lv * 5, dz: lv + 1, noOcc: true, win: { rows: 1, color: '#5aa0cf', step: 3 } }));
      pile(P, add, 1205, 650, '#c2a36b'); pile(P, add, 1252, 660, '#9a9a90');
      bld(P, add, 1170, 645, 24, 6, 2, '#7a5232', { noOcc: true, after: b => { for (let k = 0; k < 5; k++) P.line(b.l[0] + k, b.l[1] - 1 + k / 2, b.r[0] - 4 + k, b.r[1] - 1 + k / 2 - 2, '#a0522d'); } });
      fenceLine(P, add, [1158, 638], [1262, 638]); fenceLine(P, add, [1158, 638], [1158, 734]); fenceLine(P, add, [1158, 734], [1262, 734]);
    } else if (BUILD === 1) {
      // Rohbau: Hallenwände stehen, eingerüstet, Kran und Material
      bld(P, add, 1178, 660, 64, 48, 16, '#b9c0c6', { lift: 2, dz: 60, noOcc: true, after: b => {
        for (let k = 3; k < b.H; k += 5) { P.line(b.l[0], b.l[1] + k, b.f[0], b.f[1] + k, '#e67e22'); P.line(b.f[0], b.f[1] + k, b.r[0], b.r[1] + k, '#e67e22'); }
        for (let q = 0; q < 6; q++) { const x = b.l[0] + Math.round((b.f[0] - b.l[0]) * q / 5), y = b.l[1] + Math.round((b.f[1] - b.l[1]) * q / 5); P.line(x, y, x, y + b.H, '#c0651a'); }
        P.rect(b.t[0] - 8, b.t[1] + 2, 16, 1, '#8d969c');
      } });
      motorCrane();
      excavator(P, add, 1172, 718);
      [[1236, 714, 0], [1250, 724, 0]].forEach(([x, y]) => bld(P, add, x, y, 14, 7, 5, '#dfe4e8', { noOcc: true, win: { rows: 1, color: '#5aa0cf', step: 3 } }));
      pile(P, add, 1252, 660, '#9a9a90');
      fenceLine(P, add, [1158, 638], [1262, 638]); fenceLine(P, add, [1158, 638], [1158, 734]); fenceLine(P, add, [1158, 734], [1262, 734]);
      hot(1145, 630, 1270, 740, 70, '② Motorenkraftwerk (Rohbau)', 'Rund 54 MW Strom aus 12 wasserstofffähigen Gasmotoren. Die Halle steht, jetzt kommen die Motoren.');
    } else {
      // In Betrieb: Motorenhalle mit 12 Abgaskaminen, Trafos und Gasleitung
      bld(P, add, 1178, 660, 64, 48, 18, '#d4dbe0', { lift: 2, dz: 60, noOcc: true, win: { rows: 2, color: '#7fa6c0', step: 3, gap: 7 },
        after: b => { P.rect(b.l[0] + 2, b.l[1] + b.H - 6, Math.abs(b.f[0] - b.l[0]) - 3, 1, '#e30613'); } });
      for (let k = 0; k < 12; k++) onTop(P, add, 1186 + (k % 6) * 9, 668 + Math.floor(k / 6) * 22, 3, 3, 9, '#9aa5ad', 20, { after: c => P.px((c.t[0] + c.f[0]) / 2, c.t[1], '#3d464d') });
      transformer(P, add, 1248, 690); transformer(P, add, 1248, 706);
      pipe(P, add, [[1162, 700], [1178, 700]], 6, '#f1c40f');
      lamp(P, add, 1252, 724);
      hot(1145, 630, 1270, 740, 70, '② Motorenkraftwerk (in Betrieb)', 'Rund 54 MW Strom aus 12 wasserstofffähigen Gasmotoren – fertig gebaut und am Netz.');
    }
    projBadge(1215, 690, 40, 2);

    /* Kraftwerk 3 (GuD) mit zwei Schornsteinen und Silos */
    bld(P, add, 1345, 660, 72, 64, 30, '#d7dde2', { win: { rows: 3, color: '#8796a3', step: 5, gap: 10 } });
    bld(P, add, 1335, 735, 92, 44, 17, '#c2cad1', { win: { rows: 2, color: '#7d8c99', step: 4, gap: 9 } });
    bld(P, add, 1358, 670, 40, 32, 5, '#b4bcc3', { lift: 30, dz: 2, noOcc: true });
    chimney(P, add, 1308, 705, 11, 100, { color: '#e4e9ec', stripes: '#b8c3ca' });
    chimney(P, add, 1382, 634, 9, 86, { color: '#e9eee5', top: '#7cb342' });
    [[1318, 800], [1340, 806]].forEach(([x, y]) => { const [cx, cy] = proj(x, y); OCC.push([x - 15, y - 15, x + 15, y + 15]); add(x + y + 12, () => P.cylinder(cx, cy, 5, 30, '#c9d0d6')); });
    hot(1290, 620, 1440, 820, 118, 'Kraftwerk 3 (GuD)', 'Gas-und-Dampfturbinen-Anlage mit rund 400 MW, seit 2001 auf der Ingelheimer Aue in Betrieb.');
    // Kraftwerk 3: Abhitzekessel mit Rauchgaskanal, Treppenturm, Trafos, Dachlüfter, Rohrbrücke
    bld(P, add, 1318, 690, 22, 30, 38, '#cdd3d8', { dz: 4, noOcc: true, win: { rows: 3, color: '#8796a3', step: 4, gap: 10 }, after: b => { for (let k = 0; k < b.H - 4; k += 4) P.line(b.f[0] + 1, b.f[1] + k, b.r[0] - 2, b.r[1] + k + 2, '#a7b1b9'); } });
    pipe(P, add, [[1318, 705], [1310, 708]], 34, '#9aa5ad', { supports: false, dz: 60 });
    bld(P, add, 1342, 690, 6, 6, 40, '#e67e22', { dz: 5, noOcc: true, after: b => { for (let k = 2; k < 40; k += 4) P.line(b.l[0], b.l[1] + k, b.f[0], b.f[1] + k + 2, '#b85c12'); } });
    for (let k = 0; k < 4; k++) onTop(P, add, 1352 + k * 14, 672, 8, 8, 4, '#9aa5ad', 30, { after: b => P.ellipse((b.t[0] + b.f[0]) / 2, (b.t[1] + b.f[1]) / 2, 2, 1, '#3d464d') });
    transformer(P, add, 1428, 740); transformer(P, add, 1428, 755);
    pipe(P, add, [[1330, 625], [1450, 625]], 8, '#c0392b', { c2: '#2e86c1' });
    lamp(P, add, 1330, 820); lamp(P, add, 1440, 820);

    /* Rechenzentrum Green Rocks – Projekt ④ (am Rheinufer) */
    const fac = ['#ef6c57', '#ffb703', '#4cc9f0', '#95e06c', '#b392f0'];
    bld(P, add, 1290, 852, 50, 46, 28, '#eef2f5', {
      after: b => [[b.l, b.f], [b.f, b.r]].forEach(([a, z], side) => {
        const len = Math.abs(z[0] - a[0]);
        for (let q = 1, k = 0; q < len - 1; q += 3, k++) {
          const x = a[0] + Math.sign(z[0] - a[0]) * q, y = a[1] + (z[1] - a[1]) * q / len;
          P.rect(x, y + 3, 2, b.H - 6, side ? PX.shade(fac[k % 5], 0.8) : fac[k % 5]);
        }
      })
    });
    bld(P, add, 1352, 856, 42, 42, 11, '#cfd8de', { win: { rows: 2, color: '#8aa0b0', step: 2, gap: 5 } });
    if (BUILD === 0) {
      bld(P, add, 1406, 858, 32, 40, 3, '#b8b2a4', { flat: true });
      add(1406 + 32 + 858 + 40 + 4, () => { const C = [proj(1409, 861), proj(1436, 861), proj(1436, 896), proj(1409, 896)]; C.forEach(([x, y]) => P.line(x, y - 3, x, y - 18, '#e67e22')); C.forEach((p, i) => { const q = C[(i + 1) % 4]; P.line(p[0], p[1] - 18, q[0], q[1] - 18, '#e67e22'); }); });
    } else if (BUILD === 1) {
      bld(P, add, 1406, 858, 32, 40, 14, '#c9ced2', { after: b => { for (let k = 2; k < b.H; k += 4) { P.line(b.l[0], b.l[1] + k, b.f[0], b.f[1] + k, '#e67e22'); P.line(b.f[0], b.f[1] + k, b.r[0], b.r[1] + k, '#e67e22'); } } });
    } else {
      bld(P, add, 1406, 858, 32, 40, 24, '#eef2f5', {
        after: b => [[b.l, b.f], [b.f, b.r]].forEach(([a, z], side) => {
          const len = Math.abs(z[0] - a[0]);
          for (let q = 1, k = 0; q < len - 1; q += 3, k++) { const x = a[0] + Math.sign(z[0] - a[0]) * q, y = a[1] + (z[1] - a[1]) * q / len; P.rect(x, y + 3, 2, b.H - 6, side ? PX.shade(fac[(k + 2) % 5], 0.8) : fac[(k + 2) % 5]); }
        })
      });
      fans(P, add, 1410, 862, 3, 3, 9, 24, '#9aa5ad');
    }
    hot(1280, 845, 1452, 905, 46, '④ Rechenzentrum Green Rocks', 'Gemeinsam mit Green Mountain: drei Gebäude, 80 MW Anschlussleistung. Gekühlt mit Rheinwasser, die Abwärme geht in die Fernwärme.');
    // Green Rocks: Rückkühler auf dem Dach, Notstromaggregate, Bauzaun und Turmdrehkran am dritten Gebäude
    fans(P, add, 1294, 856, 4, 3, 11, 28, '#9aa5ad');
    for (let k = 0; k < 4; k++) bld(P, add, 1342 + k * 13, 845, 10, 6, 6, '#5f6f7a', { noOcc: true, win: { rows: 1, color: '#c9d1d6', step: 2 } });
    fans(P, add, 1356, 860, 3, 3, 11, 11, '#9aa5ad');
    if (BUILD < 2) { towerCrane(P, add, 1440, 866, 60, 34); fenceLine(P, add, [1404, 905], [1442, 905]); }
    projBadge(1315, 875, 40, 4);

    /* Batteriespeicher – Projekt ③ (rechts neben Kraftwerk 3) */
    for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) bld(P, add, 1470 + c * 30, 742 + r * 16, 24, 11, 7, '#4f95c4', { win: { rows: 1, color: '#2f6a91', step: 2 } });
    hot(1460, 735, 1525, 840, 10, '③ Batteriespeicher', '22 MW Leistung, 60 MWh Kapazität in 12 Containern, geplant für 2027.');
    // Batteriespeicher: Klimageräte auf den Containern, Wechselrichter, Zaun
    for (let r = 0; r < 6; r++) for (let c = 0; c < 2; c++) onTop(P, add, 1474 + c * 30, 744 + r * 16, 6, 5, 2, '#dfe4e8', 7);
    [[1462, 838], [1492, 838]].forEach(([x, y]) => transformer(P, add, x, y));
    fenceLine(P, add, [1465, 735], [1530, 735]); fenceLine(P, add, [1530, 735], [1530, 850]);
    projBadge(1495, 790, 16, 3);

    /* BHKW (Kraftwerk 5) – Projekt ① */
    bld(P, add, 1498, 642, 58, 58, 22, '#d4e3ec', { win: { rows: 3, color: '#7fa6c0', step: 3, gap: 7 } });
    chimney(P, add, 1574, 652, 12, 76, { color: '#dfe7ec', stripes: '#c4d0d8' });
    hot(1480, 630, 1585, 715, 96, '① Blockheizkraftwerk (BHKW)', 'Kraftwerk 5: zehn Gasmotoren, 100 MW Strom und 90 MW Fernwärme. Die Abgase werden über einen Sammelkamin abgeführt.');
    // BHKW: Rückkühler auf dem Dach, Abgasleitungen zum Sammelkamin, Gasdruckregelstation
    fans(P, add, 1504, 646, 4, 4, 12, 22, '#9aa5ad');
    for (let k = 0; k < 3; k++) pipe(P, add, [[1556, 660 + k * 12], [1574, 658 + k * 4]], 12 + k * 3, '#b3bec6', { supports: false, dz: 50 });
    bld(P, add, 1500, 704, 14, 8, 6, '#ecf0f1', { noOcc: true, after: b => { P.line(b.l[0] - 4, b.l[1] + 4, b.l[0], b.l[1] + 2, '#f1c40f'); P.rect(b.t[0] - 1, b.t[1] - 3, 2, 3, '#f1c40f'); } });
    projBadge(1527, 672, 30, 1);

    /* Großwärmepumpe – Projekt ⑤ */
    bld(P, add, 1480, 862, 48, 36, 13, '#d5e3db', {
      after: b => [0.3, 0.55, 0.8].forEach(q => {
        const x = b.l[0] + (b.r[0] - b.l[0]) * q, y = (b.t[1] + b.f[1]) / 2 + (q - 0.55) * 3;
        P.ellipse(x, y, 4, 2, '#5f8a77'); P.ellipse(x, y, 3, 1, '#cfe3d9'); P.px(x, y, '#3b5c4d');
      })
    });
    hot(1470, 856, 1532, 902, 18, '⑤ Großwärmepumpe', 'In Planung: 30 MW Wärme, hebt Wasser von rund 30 °C auf 125 °C – u. a. mit Abwärme des Rechenzentrums.');
    // Großwärmepumpe: Wärmetauscher (liegende Behälter), Verdichterhaus, Leitungen
    [[1470, 900], [1488, 904]].forEach(([x, y]) => bld(P, add, x, y, 16, 5, 5, '#c9d0d6', { noOcc: true, after: b => { P.rect(b.l[0] - 1, b.l[1], 2, 5, '#9aa5ad'); } }));
    onTop(P, add, 1500, 870, 16, 14, 5, '#a9c1b6', 13, { win: { rows: 1, color: '#5f8a77', step: 3 } });
    pipe(P, add, [[1478, 860], [1440, 840], [1420, 812]], 7, '#c0392b', { c2: '#2e86c1', dz: 20 });
    projBadge(1505, 880, 26, 5);

    /* Umspannwerk */
    [[1556, 770], [1556, 800]].forEach(([x, y]) => bld(P, add, x, y, 18, 16, 8, '#7f8c8d', { win: { rows: 1, color: '#c0c6c8', step: 2 } }));
    add(1580 + 780 + 30, () => mast(P, ...proj(1580, 780)));
    add(1580 + 850 + 30, () => mast(P, ...proj(1580, 850)));
    hot(1545, 755, 1600, 860, 34, 'Umspannwerk', 'Hier geht der Strom der Aue ins Netz von Mainz und Wiesbaden.');
    // Umspannwerk: Trafos und Portale
    transformer(P, add, 1585, 808); transformer(P, add, 1585, 822);
    add(1600 + 840, () => { const A = proj(1548, 812), Bq = proj(1548, 842); [A, Bq].forEach(([x, y]) => P.rect(x, y - 18, 1, 18, '#6b747c')); P.line(A[0], A[1] - 18, Bq[0], Bq[1] - 18, '#6b747c'); for (let k = 0; k < 3; k++) { const x = A[0] + (Bq[0] - A[0]) * (k + 1) / 4, y = A[1] + (Bq[1] - A[1]) * (k + 1) / 4 - 18; P.rect(x, y, 1, 3, '#d9dde0'); } });
    // Straßenlaternen entlang Gaßnerallee und Kraftwerkallee
    for (let x = 920; x < 1590; x += 70) lamp(P, add, x, 924);
    for (let y = 650; y < 860; y += 60) lamp(P, add, 1134, y);

    /* Windrad am rechten oberen Rand */
    {
      const [wx, wy] = [1555, 45], [sx, sy] = proj(wx, wy);
      OCC.push([wx - 30, wy - 30, wx + 30, wy + 30]);
      add(wx + wy + 10, () => { P.rect(sx - 1, sy - 54, 3, 54, '#f4f6f7'); P.rect(sx + 1, sy - 54, 1, 54, '#c9d1d6'); P.rect(sx - 2, sy - 56, 6, 3, '#dfe4e8'); P.ellipse(sx, sy, 4, 2, '#5b9a3b'); });
      TURBINES.push([sx, sy - 55]);
      HOT.push({ box: [sx - 16, sy - 70, sx + 16, sy + 2], title: 'Windrad', text: 'KMW erzeugt Strom auch in Wind- und Solarparks in der Region.' });
    }

    /* Hafenbrücke über das Becken */
    bld(P, add, 1168, 470, 16, 140, 3, '#6b737b', {
      lift: 10, dz: 40, noOcc: true, after: b => {
        for (let i = 0; i <= 40; i++) { const q = i / 40, x = b.l[0] + (b.f[0] - b.l[0]) * q, y = b.l[1] + (b.f[1] - b.l[1]) * q; P.px(x, y - 3, '#3d444b'); }
      }
    });
    [505, 545].forEach(y => bld(P, add, 1172, y, 8, 8, 10, '#8b8f94', { noOcc: true }));

    /* Rhein und Uferbäume entlang der Gaßnerallee */
    for (let x = 885; x < 1600; x += 16) {
      const y = 928 + Math.round(hash(x, 3) * 6);
      if (terrain(x, y) === 'water') continue;
      const [sx, sy] = proj(x, y);
      add(x + y, () => P.tree(sx, sy, 3 + Math.floor(hash(x, 4) * 2), hash(x, 5) * 0.6));
    }

    /* Mainz am linken Rand neben dem Start: Dom und Altstadt */
    const SAND = '#b5603f', D = (x, y) => [x, y];
    bld(P, add, ...D(62, 694), 108, 34, 20, SAND, { roof: [9, '#4f5a63'], win: { rows: 1, color: '#5a2e22', step: 6 } });   // Langhaus
    bld(P, add, ...D(100, 672), 30, 76, 22, SAND, { roof: [9, '#4f5a63'], dz: 2 });   // Querhaus
    bld(P, add, ...D(28, 690), 34, 42, 26, SAND, { roof: [8, '#4f5a63'] });   // Westchor
    bld(P, add, ...D(35, 698), 20, 26, 22, '#a9583a', { lift: 26, dz: 3, noOcc: true, after: b => { const x = (b.t[0] + b.f[0]) / 2, y = b.t[1] + 2; P.poly([[x - 6, y + 4], [x, y - 14], [x + 6, y + 4]], '#5a6670'); P.poly([[x, y - 14], [x + 6, y + 4], [x, y + 6]], '#46515a'); P.px(x, y - 15, '#d4ac0d'); } });   // großer Westturm
    bld(P, add, ...D(170, 697), 22, 28, 34, SAND, { dz: 3, after: b => { const x = (b.t[0] + b.f[0]) / 2, y = b.t[1] + 2; P.poly([[x - 5, y + 3], [x, y - 10], [x + 5, y + 3]], '#5a6670'); } });   // Ostturm
    [[162, 686], [162, 724]].forEach(([x, y]) => bld(P, add, x, y, 8, 8, 30, SAND, { dz: 4, noOcc: true, after: b => { const x0 = (b.t[0] + b.f[0]) / 2; P.poly([[x0 - 3, b.t[1] + 4], [x0, b.t[1] - 6], [x0 + 3, b.t[1] + 4]], '#5a6670'); } }));
    hot(25, 670, 195, 750, 60, 'Mainzer Dom', 'Der Hohe Dom St. Martin – Wahrzeichen der Stadt Mainz aus rotem Sandstein.');
    const HOUSES = [[15, 760, '#f3e6cf', '#b5543c'], [50, 770, '#e9d8bd', '#8c3b2a'], [15, 795, '#f0dccd', '#b5543c'], [205, 700, '#efe1c6', '#7a4a3a'], [215, 735, '#f3e6cf', '#8c3b2a'], [15, 630, '#e9d8bd', '#b5543c'], [50, 640, '#f0dccd', '#8c3b2a'], [15, 600, '#efe1c6', '#b5543c'], [90, 765, '#f3e6cf', '#7a4a3a'], [15, 830, '#e9d8bd', '#8c3b2a']];
    HOUSES.forEach(([x, y, w, r], i) => { if (!nearRoad(x + 14, y + 12, 36)) bld(P, add, x, y, 28, 24, 12 + (i % 3) * 5, w, { roof: [7, r], win: { rows: 2, color: '#7f9db3' } }); });

    /* Schrebergarten am Ruhestand */
    const GX0 = 8, GY0 = 12, GX1 = 98, GY1 = 78;
    bld(P, add, GX0, GY0, GX1 - GX0, GY1 - GY0, 1, '#7cc25a', { flat: true, outline: false, dz: -400 });
    const fence = (x0, y0, x1, y1) => {
      const [a0, b0] = proj(x0, y0), [a1, b1] = proj(x1, y1), n = Math.max(Math.abs(a1 - a0), 1);
      P.line(a0, b0 - 4, a1, b1 - 4, '#f4efe2'); P.line(a0, b0 - 2, a1, b1 - 2, '#d9d2c0');
      for (let k = 0; k <= n; k += 4) { const x = a0 + (a1 - a0) * k / n, y = b0 + (b1 - b0) * k / n; P.rect(x, y - 5, 1, 5, '#f4efe2'); }
    };
    add(GX0 + GY0 - 1, () => { fence(GX0, GY0, GX1, GY0); fence(GX0, GY0, GX0, GY1); });
    // Beete mit Gemüse
    [0, 1, 2].forEach(r => bld(P, add, 46, 22 + r * 16, 44, 9, 2, '#7a5232', {
      noOcc: true, outline: false, after: b => {
        for (let k = 0; k < 7; k++) { const x = b.l[0] + 3 + k * 3, y = b.l[1] + 1 - k * 1.5 + (b.f[1] - b.l[1]) * 0.5; P.px(x, y - 1, '#3f8a3c'); P.px(x, y - 2, k % 3 === 1 ? '#e74c3c' : '#5fb84a'); }
      }
    }));
    // Gartenlaube
    bld(P, add, 14, 18, 26, 22, 10, '#c98d4f', { roof: [6, '#b5543c'], win: { rows: 1, color: '#f6e7c1', step: 5 }, after: b => P.rect(b.f[0] - 3, b.f[1] + 2, 2, 6, '#6b4a2b') });
    // Apfelbaum, Blumen, Gartenzwerg
    { const [tx, ty] = proj(24, 62); add(24 + 62 + 5, () => { P.tree(tx, ty, 5, 0.1); [[-3, -11], [2, -13], [1, -8], [-1, -14]].forEach(([dx, dy]) => P.px(tx + dx, ty + dy, '#e53935')); }); }
    { const [fx, fy] = proj(38, 70); add(38 + 70, () => [[0, 0, '#ffd166'], [3, 1, '#f78fb3'], [6, 0, '#ffffff'], [9, 1, '#b392f0'], [12, 0, '#ffd166']].forEach(([dx, dy, c]) => { P.px(fx + dx - 6, fy + dy - 3, '#3f8a3c'); P.px(fx + dx - 6, fy + dy - 4, c); })); }
    { const [zx, zy] = proj(40, 46); add(40 + 46 + 2, () => P.sprite(zx - 2, zy - 7, ['..r..', '.rrr.', 'rrrrr', '.sss.', '.www.', 'bbbbb', '.b.b.'], { r: '#e53935', s: '#f2c9a0', w: '#ffffff', b: '#2e6fb5' })); }
    add(GX1 + GY1 + 1, () => { fence(GX1, GY0, GX1, GY1); fence(GX0, GY1, 60, GY1); fence(78, GY1, GX1, GY1); });
    label(45, 20, 22, 'Feierabend im Schrebergarten', { bg: '#8a5a00', border: '#3d2800', color: '#ffe8a8' });
    hot(GX0, GY0, GX1, GY1, 16, 'Schrebergarten', 'Ruhestand: Gemüse, Gartenlaube und Zeit für die Familie – der verdiente Feierabend.');
  }

  /* ---------- Spielfelder ---------- */
  function fields(P, add) {
    B.list.forEach(n => {
      const [sx, sy] = proj(n.x, n.y), d = n.x + n.y;
      if (n.key === 'weg') { add(d, () => P.box(sx, sy - 3, 3, 3, 2, PX.pal(COL.weg))); return; }
      if (n.key === 'start') {
        bld(P, add, 10, 935, 52, 46, 14, '#e8d9b8', { roof: [9, '#2e86c1'], win: { rows: 1, color: '#6d8ca3' } });
        add(d, () => P.box(sx, sy - 6, 6, 6, 4, PX.pal(COL.start)));
        LABELS.push([sx, sy - 44, 'Start', { bg: '#4a6882', up: true }]);
        return;
      }
      if (n.key === 'ziel') {
        add(d, () => P.box(sx, sy - 6, 6, 6, 4, PX.pal(COL.ziel)));
        return;
      }
      add(d, () => {
        if (n.gate) {
          P.box(sx, sy - 6, 6, 6, 3, PX.pal(COL.gate));
          [-12, 9].forEach(dx => { P.rect(sx + dx - 1, sy - 24, 5, 21, '#13202c'); P.rect(sx + dx, sy - 23, 3, 19, '#c8ccd0'); P.rect(sx + dx, sy - 23, 1, 19, '#eef0f2'); });
          P.rect(sx - 14, sy - 31, 29, 10, '#13202c'); P.rect(sx - 13, sy - 30, 27, 8, COL.gate);
          P.text(sx - 3, sy - 28, 'M' + n.gate.id.charAt(1), '#13202c');
          return;
        }
        P.box(sx, sy - 5, 5, 5, 3, PX.pal(COL[n.key] || '#888'));
        if (n.projektId) P.text(sx - 1, sy - 7, String(PROJECTS[n.projektId]), '#fff8e1');
      });
      if (n.fork) add(d + 1, () => P.sprite(sx - 22, sy - 22, ['ooooooo.', 'oyyyyyyo', 'ooooooo.', '...b....', '.ooooooo', 'oyyyyyyo', '.ooooooo', '...b....', '...b....', '...b....', '..bbb...'], { o: '#3d2a14', y: '#ffd166', b: '#6b4a2b' }));
    });
  }

  /* ---------- Statisten: Kollegen-Netzwerk, Windräder am oberen Rand, Kuhweiden, Wanderwege ---------- */
  function extras(P, add) {
    const nodeS = B.list.map(n => proj(n.x, n.y));
    const freeAt = (x, y, r) => terrain(x, y) === 'grass' && !nearRoad(x, y, r) && !OCC.some(o => x > o[0] - 10 && x < o[2] + 10 && y > o[1] - 10 && y < o[3] + 10)
      && !nodeS.some(([nx, ny]) => { const [sx, sy] = proj(x, y); return Math.abs(nx - sx) < 18 && sy - ny > -8 && sy - ny < 40; });
    // Kollegen-Netzwerk: jede Person steht neben dem Weg in ihrem Abschnitt
    Object.entries(FA.KONTAKTE || {}).forEach(([id, k]) => {
      const ids = k.ort && B.lanes[k.ort.lane];
      if (!ids) return;
      const n = B.nodes[ids[Math.floor((ids.length - 1) * k.ort.fr)]];
      let best = null;
      for (let r = 18; r <= 120 && !best; r += 6) for (let a = 0; a < 16 && !best; a++) {
        const x = n.x + Math.cos(a * Math.PI / 8) * r, y = n.y + Math.sin(a * Math.PI / 8) * r;
        if (freeAt(x, y, 16) && !KONTAKT_POS.some(c => Math.hypot(c.x - x, c.y - y) < 40)) best = [x, y];
      }
      if (!best) return;
      const [x, y] = best, [sx, sy] = proj(x, y);
      OCC.push([x - 14, y - 14, x + 14, y + 14]);
      KONTAKT_POS.push({ id, x, y });
      HOT.push({ box: [sx - 8, sy - 26, sx + 8, sy + 2], title: k.icon + ' ' + k.name + ' – ' + k.rolle, text: 'Abschnitt: ' + k.treff + '. Gute Antworten hier, besonders zu ihren Themen, bringen dich mit ' + k.name + ' in Kontakt.' });
    });
    // Windräder entlang der hinteren Kante (oben)
    let placed = 0;
    for (let x = 240; x <= 1480 && placed < 5; x += 20) {
      const y = 28;
      if (!freeAt(x, y, 46) || TURBINES.some(([tx]) => Math.abs(tx - proj(x, y)[0]) < 40)) continue;
      const [sx, sy] = proj(x, y);
      OCC.push([x - 30, y - 30, x + 30, y + 30]);
      const hgt = 44 + (placed % 3) * 6;
      add(x + y + 10, () => { P.rect(sx - 1, sy - hgt, 3, hgt, '#f4f6f7'); P.rect(sx + 1, sy - hgt, 1, hgt, '#c9d1d6'); P.rect(sx - 2, sy - hgt - 2, 6, 3, '#dfe4e8'); P.ellipse(sx, sy, 4, 2, '#5b9a3b'); });
      TURBINES.push([sx, sy - hgt - 1]);
      HOT.push({ box: [sx - 14, sy - hgt - 14, sx + 14, sy + 2], title: 'Windrad', text: 'Die KMW erzeugt Strom auch in Wind- und Solarparks in der Region.' });
      placed++; x += 120;
    }
    // Kuhweiden: freie Wiesenstücke, auf denen 3–4 Kühe Platz haben
    const herds = [];
    for (let i = 0; i < 4000 && herds.length < 4; i++) {
      const x = 40 + hash(i, 71) * (B.W - 80), y = 40 + hash(i, 72) * (B.H - 80);
      if (![[0, 0], [30, 0], [0, 25], [30, 25]].every(([dx, dy]) => freeAt(x + dx, y + dy, 40))) continue;
      if (herds.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 260)) continue;
      herds.push([x, y]);
      OCC.push([x - 15, y - 15, x + 45, y + 40]);
      const n = 3 + (herds.length % 2);
      for (let k = 0; k < n; k++) COWS.push({ x: x + (k % 2) * 26 + hash(k, i) * 8, y: y + Math.floor(k / 2) * 20 + hash(i, k) * 6, s: hash(k + 3, i), flip: hash(k, i + 9) < 0.5 });
      // Weidezaun
      const C = [proj(x - 10, y - 10), proj(x + 42, y - 10), proj(x + 42, y + 38), proj(x - 10, y + 38)];
      add(x + y - 20, () => { [[0, 1], [0, 3]].forEach(([a, b]) => { P.line(C[a][0], C[a][1] - 3, C[b][0], C[b][1] - 3, '#8b6a44'); }); for (let k = 0; k < 4; k++) P.rect(C[k][0], C[k][1] - 5, 1, 5, '#6b4a2b'); });
      add(x + y + 70, () => { [[1, 2], [3, 2]].forEach(([a, b]) => P.line(C[a][0], C[a][1] - 3, C[b][0], C[b][1] - 3, '#8b6a44')); [1, 2, 3].forEach(k => P.rect(C[k][0], C[k][1] - 5, 1, 5, '#6b4a2b')); });
      HOT.push({ box: [C[3][0] - 4, C[0][1] - 14, C[1][0] + 4, C[2][1] + 2], title: 'Kuhweide', text: 'Auf den Rheinwiesen grasen Kühe – ganz ohne KI.' });
    }
    // Wanderwege: zwischen zwei freien Wiesenpunkten
    for (let i = 0, n = 0; i < 4000 && n < 3; i++) {
      const a = [60 + hash(i, 81) * (B.W - 120), 60 + hash(i, 82) * (B.H - 120)];
      const b = [a[0] + (hash(i, 83) - 0.5) * 360, a[1] + (hash(i, 84) - 0.5) * 220];
      if (!freeAt(a[0], a[1], 30) || !freeAt(b[0], b[1], 30) || Math.hypot(b[0] - a[0], b[1] - a[1]) < 160) continue;
      let ok = true;
      for (let k = 1; k < 10 && ok; k++) { const x = a[0] + (b[0] - a[0]) * k / 10, y = a[1] + (b[1] - a[1]) * k / 10; if (terrain(x, y) === 'water' || terrain(x, y) === 'concrete') ok = false; }
      if (!ok) continue;
      HIKERS.push({ a, b, sp: 0.012 + hash(i, 85) * 0.01, o: hash(i, 86) });
      n++;
    }
  }

  function trees(P, add) {
    const nodeS = B.list.map(n => proj(n.x, n.y));
    for (let i = 0, n = 0; i < 3000 && n < 190; i++) {
      const x = 15 + hash(i, 1) * (B.W - 30), y = 15 + hash(i, 2) * (B.H - 30);
      if (terrain(x, y) !== 'grass' || nearRoad(x, y, 34) || OCC.some(r => x > r[0] && x < r[2] && y > r[1] && y < r[3])) continue;
      const [sx, sy] = proj(x, y);
      if (nodeS.some(([nx, ny]) => Math.abs(nx - sx) < 13 && sy - ny > -4 && sy - ny < 28)) continue;
      if (LABELS.some(([lx, ly]) => Math.abs(lx - sx) < 40 && sy - ly > 0 && sy - ly < 40)) continue;
      const v = hash(i, 3), s = 3 + Math.floor(hash(i, 4) * 3);
      add(x + y, () => P.tree(sx, sy, s, v, SEASON));
      n++;
    }
  }

  /* ---------- Verdeckung: pro Pixel das statische Objekt, das dort zuletzt gezeichnet wurde ---------- */
  let IDBUF = null, OBJS = [], curObj = -1;
  /** Zeichenkontext, der beim Füllen das aktuelle Objekt pro Pixel vermerkt (halbtransparente Schatten nicht). */
  function markingCtx(ctx) {
    let mark = true;
    return {
      get fillStyle() { return ctx.fillStyle; },
      set fillStyle(v) { ctx.fillStyle = v; mark = !(typeof v === 'string' && v.startsWith('rgba')); },
      set imageSmoothingEnabled(v) { ctx.imageSmoothingEnabled = v; },
      set globalAlpha(v) { ctx.globalAlpha = v; },
      save: () => ctx.save(), restore: () => ctx.restore(), drawImage: (...a) => ctx.drawImage(...a), clearRect: (...a) => ctx.clearRect(...a),
      fillRect(x, y, w, h) {
        ctx.fillRect(x, y, w, h);
        if (curObj < 0 || !mark) return;
        const x0 = Math.max(0, x | 0), x1 = Math.min(CW, (x + w) | 0), y0 = Math.max(0, y | 0), y1 = Math.min(CH, (y + h) | 0);
        for (let yy = y0; yy < y1; yy++) IDBUF.fill(curObj, yy * CW + x0, yy * CW + Math.max(x0, x1));
      }
    };
  }
  /** Steht ein Objekt vor einem Statisten am Bodenpunkt (ax, ay)? */
  function inFront(o, ax, ay) {
    if (o.top) return true;
    if (o.fp) return ax < o.fp[2] && ay < o.fp[3];
    return o.d > ax + ay;
  }
  /** Zeichenkontext für Statisten: lässt Pixel aus, vor denen ein Objekt steht. */
  function maskedCtx(ctx) {
    const st = { ax: 0, ay: 0 };
    const vis = idx => { const id = IDBUF[idx]; return id < 0 || !inFront(OBJS[id], st.ax, st.ay); };
    return {
      st,
      get fillStyle() { return ctx.fillStyle; }, set fillStyle(v) { ctx.fillStyle = v; },
      set imageSmoothingEnabled(v) { ctx.imageSmoothingEnabled = v; },
      fillRect(x, y, w, h) {
        if (!IDBUF) return ctx.fillRect(x, y, w, h);
        const x0 = Math.max(0, Math.round(x)), x1 = Math.min(CW, Math.round(x + w)), y0 = Math.max(0, Math.round(y)), y1 = Math.min(CH, Math.round(y + h));
        for (let yy = y0; yy < y1; yy++) {
          let run = -1;
          for (let xx = x0; xx <= x1; xx++) {
            const ok = xx < x1 && vis(yy * CW + xx);
            if (ok && run < 0) run = xx;
            else if (!ok && run >= 0) { ctx.fillRect(run, yy, xx - run, 1); run = -1; }
          }
        }
      }
    };
  }

  /* ---------- Statische Ebene ---------- */
  function drawStatic(ctx) {
    HOT = []; STACKS = []; TURBINES = []; WATER = []; LABELS = []; OCC = []; BADGES = []; COWS = []; HIKERS = []; KONTAKT_POS = [];
    IDBUF = new Int32Array(CW * CH).fill(-1); OBJS = []; curObj = -1;
    const P = PX.create(markingCtx(ctx));
    ctx.clearRect(0, 0, CW, CH);
    ground(P); slab(P); roads(P);
    const objs = [], add = (d, f, fp) => objs.push({ d, f, fp, i: objs.length });
    scenery(P, add);
    fields(P, add);
    extras(P, add);
    trees(P, add);
    objs.sort((a, b) => a.d - b.d || a.i - b.i).forEach(o => { curObj = OBJS.push({ d: o.d, fp: o.fp }) - 1; o.f(); });
    curObj = OBJS.push({ top: true }) - 1;
    placeLabels(P);
    BADGES.forEach(([x, y, n]) => P.badge(x, y, n));
    curObj = -1;
    SHIP_PATH = resample([[880, 985], [1600, 975]], 20).filter(p => terrain(p[0], p[1]) === 'water');
  }

  /** Schilder so verschieben, dass sie weder Spielfelder noch einander verdecken. */
  function placeLabels(P) {
    const NB = B.list.map(n => { const [x, y] = proj(n.x, n.y), big = n.gate || n.key === 'start' || n.key === 'ziel'; return [x - 14, y - (big ? 34 : 24), x + 14, y + 7]; });
    const placed = [];
    const onMap = (sx, sy) => { const d = (sx - OX) / K, u = (sy - OY) * 2 / K, x = (u + d) / 2, y = (u - d) / 2; return x > 10 && y > 10 && x < B.W - 10 && y < B.H - 10; };
    const hit = (a, b) => a[0] < b[2] + 2 && a[2] > b[0] - 2 && a[1] < b[3] + 2 && a[3] > b[1] - 2;
    const size = (t, sc) => [P.textWidth(t, sc) + 4 * sc + 2, 9 * sc + 2];
    function put(x, y, t, o, cands) {
      const [w, h] = size(t, o.scale || 1);
      let best = null;
      for (const [dx, dy] of cands) {
        const r = [Math.round(x + dx - w / 2), Math.round(y + dy), Math.round(x + dx - w / 2) + w, Math.round(y + dy) + h];
        if (r[0] < 2 || r[2] > CW - 2 || r[1] < 2 || !onMap(r[0] + 4, r[3]) || !onMap(r[2] - 4, r[3])) continue;
        if (!NB.some(b => hit(r, b)) && !placed.some(b => hit(r, b))) { best = [x + dx, y + dy, r]; break; }
      }
      if (!best) best = [x, y, [x - w / 2, y, x + w / 2, y + h]];
      placed.push(best[2]);
      P.plate(best[0], best[1], t, o);
    }
    const hb = HOT.map(o => o.box);
    placed.push(...hb);
    const ring = [];
    for (let r = 0; r <= 150; r += 5) for (let a = 0; a < 24; a++) ring.push([Math.round(Math.cos(a * Math.PI / 12) * r * 1.5), Math.round(Math.sin(a * Math.PI / 12) * r * 0.8), r]);
    const RB = roadPts.filter((p, i) => i % 2 === 0).map(p => { const [x, y] = proj(p[0], p[1]); return [x - 14, y - 7, x + 14, y + 7]; });
    /* Schild in Bodennähe einer Lane: Kandidaten nach Abstand, Prüfung am Bildschirm */
    const drawSign = (t, r, color) => {
      placed.push(r);
      const [, h] = size(t, 1), cx = (r[0] + r[2]) / 2, top = r[1];
      P.rect(cx, top + h, 1, 5, '#5a3d1e'); P.rect(cx + 1, top + h, 1, 5, '#3d2a14');
      const b = P.plate(cx, top, ' ' + t, { bg: '#8a6136', border: '#3d2a14', color: '#ffeccc' });
      P.rect(b[0] + 1, b[1] + 1, 3, b[3] - b[1] - 2, color);
    };
    const signNear = (t, x0, y0, color, maxStrict) => {
      maxStrict = maxStrict == null ? 110 : maxStrict;
      const [w, h] = size(' ' + t, 1), fw = w + 4, fh = h + 5, cands = [];
      for (let y = y0 - 240; y <= y0 + 240; y += 8) for (let x = x0 - 240; x <= x0 + 240; x += 8) {
        if (x < 15 || y < 15 || x > B.W - 15 || y > B.H - 15) continue;
        const tt = terrain(x, y);
        if (tt !== 'grass' && tt !== 'city' && tt !== 'sand') continue;
        cands.push([Math.hypot(x - x0, y - y0), x, y]);
      }
      cands.sort((p, q) => p[0] - q[0]);
      for (const strict of [true, false]) for (const [dist, x, y] of cands) {
        if (strict && dist > maxStrict) break;
        const [sx, sy] = proj(x, y), x1 = Math.round(sx - fw / 2), y1 = Math.round(sy - fh), r = [x1, y1, x1 + fw, y1 + fh];
        if (!onMap(r[0] + 4, r[3]) || !onMap(r[2] - 4, r[3])) continue;
        if (NB.some(b => hit(r, b)) || placed.slice(hb.length).some(b => hit(r, b))) continue;
        if (strict && (RB.some(b => hit(r, b)) || OCC.some(o => x > o[0] && x < o[2] && y > o[1] && y < o[3]))) continue;
        return drawSign(t, r, color);
      }
    };
    ZONES.forEach(([t, lane, ph, fr, ms]) => { const ids = B.lanes[lane], n = B.nodes[ids[Math.floor((ids.length - 1) * fr)]]; signNear(t, n.x, n.y, B.PHASES[ph].color, ms); });
    { const n = B.nodes.g4; signNear('Ruhestand', n.x + 20, n.y + 40, B.PHASES.ruhestand.color); }
    placed.splice(0, hb.length);
    const down = [];
    for (let dy = 0; dy <= 64; dy += 4) [0, -18, 18, -36, 36].forEach(dx => down.push([dx, dy]));
    for (let dy = -4; dy >= -40; dy -= 4) [0, -18, 18].forEach(dx => down.push([dx, dy]));
    const up = [];
    for (let dy = 0; dy >= -40; dy -= 4) [0, -18, 18].forEach(dx => up.push([dx, dy]));
    LABELS.forEach(([x, y, t, o]) => put(x, y, t, o, (o.cands || []).concat(o.up ? up.concat(down) : down)));
  }

  /* ---------- Bewegte Ebene ---------- */
  const ARROW = ['ooooooo', 'oyyyyyo', '.oyyyo.', '..oyo..', '...o...'];
  const OFF = [[-5, -1], [5, -1], [-5, 4], [5, 4]];

  /* ---------- Spielfigur nach Laufbahn ---------- */
  const BODY = ['..ooo..', '.ohhho.', '.ossso.', '.ossso.', '..ooo..', '.occco.', 'occccco', 'odcccdo', 'odcccdo', '.oLoLo.', '.oLoLo.', '.oo.oo.'];
  const HATS = {
    helmet: { rows: ['..ooo..', '.oHHHo.', 'oHHHHHo'], dx: 0, dy: -2 },
    cap:    { rows: ['ooooooooo', 'oKKKKKKKo', '..oKKKo..'], dx: -1, dy: -2 },
    straw:  { rows: ['...ooo...', '..oYYYo..', 'ooYYYYYoo'], dx: -1, dy: -2 }
  };
  const ITEMS = {
    laptop:  { rows: ['ooo', 'oGo', 'ooo'], dx: 6, dy: 6, c: { G: '#9fb3c4' } },
    folder:  { rows: ['oo', 'oF', 'oF', 'oo'], dx: 6, dy: 6, c: { F: '#8d6e63' } },
    book:    { rows: ['ooo', 'oBo', 'ooo'], dx: 6, dy: 6, c: { B: '#2e86c1' } },
    can:     { rows: ['.oo.', 'oWWo', 'oWWo', '.oo.'], dx: 6, dy: 6, c: { W: '#4caf50' } },
    pack:    { rows: ['oo', 'oP', 'oP', 'oo'], dx: -2, dy: 5, c: { P: '#34495e' } }
  };
  /* Die Figur altert sichtbar: Haarfarbe, Brille und Bart je Lebensphase */
  const AGE = { start: 0, ausbildung: 0, studium: 0, festanstellung: 0, experte: 1, fuehrung: 1, weiterbildung: 2, projekt: 2, geschaeftsleitung: 3, ruhestand: 4 };
  const HAIR = ['#5a3a22', '#6b5040', '#8f8a86', '#c9ccd0', '#f1f3f4'];
  function outfit(tk) {
    const age = AGE[tk.phase] || 0;
    const tr = tk.tracks || {}, f = { hair: HAIR[age], age, body: tk.color, hat: null, hatColor: null, item: null, tie: false, vest: false };
    if (tr.karriere === 'fuehrung') { f.body = '#34495e'; f.tie = true; f.item = 'folder'; }
    if (tr.karriere === 'experte') { f.hat = 'helmet'; f.hatColor = '#f4f6f7'; f.item = 'laptop'; }
    switch (tk.phase) {
      case 'ausbildung': f.hat = 'helmet'; f.hatColor = '#ffd166'; f.body = '#2e6fb5'; break;
      case 'studium': f.hat = 'cap'; f.item = 'pack'; break;
      case 'festanstellung': f.hat = 'helmet'; f.hatColor = '#f4f6f7'; break;
      case 'weiterbildung': f.item = 'book'; break;
      case 'projekt': f.hat = 'helmet'; f.hatColor = '#e67e22'; f.vest = true; break;
      case 'geschaeftsleitung': f.body = '#263238'; f.tie = true; f.item = 'folder'; f.hat = null; break;
      case 'ruhestand': f.hat = 'straw'; f.body = '#e67e22'; f.item = 'can'; f.tie = false; f.vest = false; break;
      default: break;
    }
    return f;
  }
  function drawFigure(P, x, y, tk) {
    const f = outfit(tk), X = x - 3, Y = y - 12, O = '#13202c';
    P.sprite(X, Y, BODY, { o: O, h: f.hair, s: '#f2c9a0', c: f.body, d: PX.shade(f.body, 0.7), L: '#2c3e50' });
    if (f.age >= 2) { P.px(X + 2, Y + 1, PX.shade(f.hair, 1.15)); P.px(X + 4, Y + 1, PX.shade(f.hair, 1.15)); }
    if (f.age >= 3) { P.px(X + 2, Y + 2, O); P.px(X + 4, Y + 2, O); P.px(X + 3, Y + 2, '#7f8c8d'); }   // Brille
    if (f.age >= 4) P.rect(X + 2, Y + 3, 3, 1, f.hair);                                                  // Bart
    if (f.vest) { P.rect(X + 1, Y + 7, 5, 1, '#ffd166'); P.rect(X + 1, Y + 8, 5, 1, '#e67e22'); }
    if (f.tie) { P.px(X + 3, Y + 5, '#c0392b'); P.px(X + 3, Y + 6, '#c0392b'); P.px(X + 3, Y + 7, '#a93226'); }
    if (f.hat) { const hh = HATS[f.hat]; P.sprite(X + hh.dx, Y + hh.dy, hh.rows, { o: O, H: f.hatColor || '#fff', K: '#1d1d1d', Y: '#f4d35e' }); if (f.hat === 'cap') P.px(X + 7, Y + 1, '#ffd166'); }
    if (f.item) { const it = ITEMS[f.item]; P.sprite(X + it.dx, Y + it.dy, it.rows, Object.assign({ o: O }, it.c)); }
  }

  /* ---------- Feuerwerk ---------- */
  const FW = ['#ffd166', '#ef476f', '#4cc9f0', '#95e06c', '#ffffff', '#b392f0'];
  function fireworks(P, cx, cy, age) {
    [[0, -18, -38], [0.35, 16, -46], [0.7, 0, -58]].forEach(([d, ox, oy], k) => {
      const a = age - d; if (a < 0) return;
      const bx = cx + ox, by = cy + oy;
      if (a < 0.3) { const yy = cy - 6 + (oy + 6) * (a / 0.3); P.rect(bx, yy, 1, 3, '#fff3c4'); P.px(bx, yy + 3, '#ffb703'); return; }
      const b = a - 0.3; if (b > 1.3) return;
      const r = Math.round(26 * (1 - Math.pow(1 - Math.min(1, b / 0.9), 2))), drop = Math.round(b * b * 8);
      for (let i = 0; i < 16; i++) {
        const ang = i * Math.PI / 8 + k, px = bx + Math.round(Math.cos(ang) * r), py = by + Math.round(Math.sin(ang) * r * 0.85) + drop;
        const c = FW[(i + k * 2) % FW.length];
        if (b < 0.9 || (i + Math.floor(b * 20)) % 2) { P.rect(px, py, 2, 2, c); if (b < 0.5) P.px(px - Math.round(Math.cos(ang) * 3), py - Math.round(Math.sin(ang) * 2), PX.shade(c, 0.8)); }
      }
      if (b < 0.15) P.disc(bx, by, 3, '#fffbe6');
    });
  }

  /* ---------- Tageslauf (Fortschritt der Karriere) ---------- */
  const STAGE = { start: 0, ausbildung: 0.1, studium: 0.1, festanstellung: 0.28, experte: 0.45, fuehrung: 0.45, weiterbildung: 0.58, projekt: 0.7, geschaeftsleitung: 0.85, ruhestand: 1 };
  function progressOf(id) { const n = B.nodes[id]; return n && n.phase && STAGE[n.phase] != null ? (id === 'ziel' ? 1 : STAGE[n.phase]) : null; }
  const SKY = [[0, '#a9d8f0', '#fde9cf'], [0.45, '#6fc3ef', '#d8f1fb'], [0.75, '#86bde0', '#fbe3b6'], [0.9, '#f0a868', '#fde0b0'], [1, '#d9735a', '#fbc98a']];
  const TINT = [[0, [255, 214, 170, 0.07]], [0.3, [255, 255, 255, 0]], [0.6, [255, 255, 255, 0]], [0.85, [255, 170, 80, 0.11]], [1, [255, 150, 110, 0.1]]];
  const mix = (a, b, f) => a + (b - a) * f;
  function lerpHex(a, b, f) { const A = parseInt(a.slice(1), 16), Bb = parseInt(b.slice(1), 16); return '#' + [16, 8, 0].map(sh => Math.round(mix((A >> sh) & 255, (Bb >> sh) & 255, f)).toString(16).padStart(2, '0')).join(''); }
  function keyed(list, p) { let i = 0; while (i < list.length - 2 && p > list[i + 1][0]) i++; const a = list[i], b = list[i + 1]; return [a, b, Math.max(0, Math.min(1, (p - a[0]) / (b[0] - a[0] || 1)))]; }
  function skyColors(p) { const [a, b, f] = keyed(SKY, p || 0); return [lerpHex(a[1], b[1], f), lerpHex(a[2], b[2], f)]; }
  function tint(p) { const [a, b, f] = keyed(TINT, p || 0); const c = a[1].map((v, i) => mix(v, b[1][i], f)); return c[3] > 0.005 ? 'rgba(' + c.slice(0, 3).map(Math.round).join(',') + ',' + c[3].toFixed(3) + ')' : null; }

  /* ---------- Leben auf der Aue ---------- */
  function life(P, t, PM, at) {
    // Wolken am Himmel
    for (let i = 0; i < 4; i++) {
      const x = ((t * (4 + i) + i * 290) % (CW + 160)) - 80, y = 14 + i * 13;
      [[0, 0, 7], [8, -3, 8], [17, 0, 6], [-8, 2, 5]].forEach(([dx, dy, r]) => P.disc(x + dx, y + dy + 1, r, '#dfe9f0'));
      [[0, 0, 7], [8, -3, 8], [17, 0, 6], [-8, 2, 5]].forEach(([dx, dy, r]) => P.disc(x + dx, y + dy, r - 1, '#ffffff'));
    }
    // Vögel
    for (let i = 0; i < 3; i++) {
      const x = ((t * 18 + i * 14) % (CW + 100)) - 50, y = 40 + i * 5 + Math.round(Math.sin(t * 2 + i) * 2), up = Math.floor(t * 6 + i) % 2;
      P.px(x - 2, y - up, '#2c3e50'); P.px(x - 1, y + 1 - up, '#2c3e50'); P.px(x, y, '#2c3e50'); P.px(x + 1, y + 1 - up, '#2c3e50'); P.px(x + 2, y - up, '#2c3e50');
    }
    // Lkw auf der Gaßnerallee (hin und zurück)
    let u = (t * 0.03) % 2; if (u > 1) u = 2 - u;
    const tx = 900 + u * 680, [bx, by] = proj(tx - 18, 906);
    at(tx + 8, 910); PM.box(bx, by, 5, 2, 7, PX.pal('#c0392b'));
    const [cx2, cy2] = proj(tx + 6, 906); PM.box(cx2, cy2, 2, 2, 5, PX.pal('#ecf0f1'));
    // Hubschrauber auf großer Runde, mit Schatten am Boden
    {
      const a = t * 0.07, hx = CW / 2 + Math.cos(a) * 380, hy = CH / 2 - 30 + Math.sin(a) * 150, dir = -Math.sin(a) >= 0 ? 1 : -1;
      P.ellipse(hx, hy + 70, 6, 2, 'rgba(0,0,0,.18)');
      const X = Math.round(hx), Y = Math.round(hy);
      const body = ['....ooooo.', '...orrrrro', 'ooorrrwwro', 'oorrrrrrro', '...ooooo..', '...o...o..', '..ooooooo.'];
      const rows = dir > 0 ? body : body.map(r => r.split('').reverse().join(''));
      P.sprite(X - 5, Y - 3, rows, { o: '#13202c', r: '#c0392b', w: '#bfe6ff' });
      const L = Math.floor(t * 20) % 2 ? 9 : 5;
      P.rect(X - L, Y - 5, 2 * L, 1, '#2c3e50'); P.rect(X, Y - 4, 1, 1, '#2c3e50');
      const tx = X - dir * 6; P.rect(tx - (Math.floor(t * 20) % 2), Y - 2, 1, 3, '#2c3e50');
    }
    // Überwachungsdrohne kreist über dem Betriebsgelände (Schatten verdeckbar, Drohne darüber)
    {
      const a = -t * 0.35, gx = 1240 + Math.cos(a) * 230, gy = 760 + Math.sin(a) * 120, [sx, sy] = proj(gx, gy), alt = 46 + Math.round(Math.sin(t * 1.3) * 2);
      at(gx, gy); PM.ellipse(sx, sy, 3, 1, 'rgba(0,0,0,.22)');
      const X = sx - 4, Y = sy - alt, spin = Math.floor(t * 24) % 2;
      P.sprite(X, Y, ['p.....p', '.o...o.', '..ooo..', '..oLo..', '..ooo..', '.o...o.', 'p.....p'].map(r => spin ? r.replace(/p/g, '-') : r), { o: '#2c3e50', L: Math.floor(t * 2) % 2 ? '#ff3b30' : '#7a1a14', p: '#c9d1d6', '-': '#9aa5ad' });
      if (Math.floor(t * 2) % 2) P.px(X + 3, Y + 7, '#ff3b30');
    }
    // Radfahrer auf Gaßnerallee und Mühlenstraße
    [[[890, 918], [1590, 918], 0.05, '#27ae60'], [[1590, 606], [900, 606], 0.04, '#8e44ad'], [[900, 924], [1590, 924], 0.06, '#e67e22']].forEach(([a, b, sp, c], i) => {
      let v = (t * sp + i * 0.31) % 2; if (v > 1) v = 2 - v;
      const fwd = ((t * sp + i * 0.31) % 2) <= 1, gx = a[0] + (b[0] - a[0]) * v, gy = a[1] + (b[1] - a[1]) * v, [px, py] = proj(gx, gy), pd = Math.floor(t * 8 + i) % 2;
      at(gx, gy);
      const goingRight = (b[0] - a[0]) * (fwd ? 1 : -1) > 0;
      const rows = ['..s..', '..c..', '.cc.h', 'o.c.o', 'ooooo'.replace(/./g, (ch, k) => (k === 1 || k === 3) ? '.' : ch)];
      PM.sprite(px - 2, py - 5, goingRight ? rows : rows.map(r => r.split('').reverse().join('')), { s: '#f2c9a0', c, h: '#6b747c', o: '#2c3e50' });
      PM.px(px - 1 + pd, py - 1, '#2c3e50');
    });
    // Wanderer mit Rucksack und Stock
    HIKERS.forEach((w, i) => {
      let v = (t * w.sp + w.o) % 2; if (v > 1) v = 2 - v;
      const x = w.a[0] + (w.b[0] - w.a[0]) * v, y = w.a[1] + (w.b[1] - w.a[1]) * v, [px, py] = proj(x, y), step = Math.floor(t * 4 + i) % 2;
      at(x, y);
      PM.ellipse(px, py, 2, 1, 'rgba(0,0,0,.25)');
      PM.rect(px, py - 7, 2, 1, '#2e7d32'); P.rect(px, py - 6, 2, 1, '#f2c9a0');
      PM.rect(px, py - 5, 2, 3, ['#c0392b', '#2e86c1', '#d4ac0d'][i % 3]); P.rect(px - 1, py - 5, 1, 2, '#6b4a2b');
      PM.px(px + step, py - 2, '#2c3e50'); P.px(px + 1 - step, py - 2, '#2c3e50'); P.line(px + 2, py - 5, px + 3, py - 1, '#8b6a44');
    });
    // Kühe (grasen: Kopf geht auf und ab)
    COWS.forEach((c, i) => {
      const [px, py] = proj(c.x, c.y), down = Math.floor(t * 0.8 + c.s * 7) % 3 === 0 ? 1 : 0;
      at(c.x, c.y);
      PM.ellipse(px, py + 1, 4, 1, 'rgba(0,0,0,.2)');
      const rows = ['.wwkww.', 'wwwwkwH', 'wkwwwww', '.l.l.l.'];
      const r = c.flip ? rows.map(x => x.split('').reverse().join('')) : rows;
      PM.sprite(px - 3, py - 4, r, { w: '#f4f1e6', k: '#2b2b2b', l: '#4a3b2a', H: '#e8b4a0' });
      const hx = c.flip ? px - 4 : px + 3; PM.rect(hx, py - 4 + down, 1, 2, '#f4f1e6'); PM.px(hx, py - 2 + down, '#e8b4a0');
    });
    // Fußgänger auf dem Gelände
    [[[1130, 640], [1130, 850]], [[1150, 900], [1450, 900]], [[1000, 860], [1110, 860]]].forEach(([a, b], i) => {
      let v = (t * 0.05 + i * 0.37) % 2; if (v > 1) v = 2 - v;
      const gx = a[0] + (b[0] - a[0]) * v, gy = a[1] + (b[1] - a[1]) * v, [px, py] = proj(gx, gy), step = Math.floor(t * 5 + i) % 2;
      at(gx, gy);
      PM.rect(px, py - 5, 1, 1, '#f2c9a0'); PM.rect(px, py - 4, 1, 2, ['#e67e22', '#2e86c1', '#8e44ad'][i]); PM.px(px - step, py - 2, '#2c3e50'); PM.px(px + 1 - step, py - 2, '#2c3e50');
    });
  }

  function drawDynamic(ctx, t, tokens, curNode, extra) {
    extra = extra || {};
    const P = PX.create(ctx), MC = maskedCtx(ctx), PM = PX.create(MC), at = (x, y) => { MC.st.ax = x; MC.st.ay = y; };
    ctx.clearRect(0, 0, CW, CH);
    WATER.forEach(([x, y, h]) => {
      const ph = (t * 0.35 + h * 5) % 1;
      if (ph < 0.16) P.rect(x - 7 + ((h * 97) | 0) % 14, y - 2 + ((h * 57) | 0) % 5, ph < 0.08 ? 3 : 2, 1, '#d6eef9');
    });
    if (SHIP_PATH.length > 2) [0, 0.55].forEach((o, k) => {
      let u = (t * 0.01 + o) % 2; if (u > 1) u = 2 - u;
      const f = u * (SHIP_PATH.length - 1), i = Math.min(SHIP_PATH.length - 2, Math.floor(f)), a = SHIP_PATH[i], b = SHIP_PATH[i + 1], r = f - i;
      const x = a[0] + (b[0] - a[0]) * r, y = a[1] + (b[1] - a[1]) * r, [bx, by] = proj(x - 25, y - 7);
      at(x + 25, y + 7);
      PM.box(bx, by + 2, 10, 3, 3, PX.pal('#34495e'));
      if (k === 0) [0, 1, 2].forEach(c => { const [cx, cy] = proj(x - 18 + c * 13, y - 5); PM.box(cx, cy - 1, 2, 2, 4, PX.pal(['#c0392b', '#2e86c1', '#27ae60'][c])); });
      else { const [cx, cy] = proj(x + 12, y - 5); PM.box(cx, cy - 1, 2, 2, 6, PX.pal('#ecf0f1')); }
    });
    STACKS.forEach(([x, y, s]) => {
      for (let k = 0; k < 4; k++) {
        const ph = (t * 0.22 + k / 4 + s) % 1, r = 1 + Math.round(ph * 3), yy = y - 3 - ph * 26, xx = x + ph * 9 + Math.sin(ph * 6 + s * 9) * 1.5;
        P.disc(xx, yy, r + 1, '#c3ced6'); P.disc(xx - 0.5, yy - 0.5, r, '#f3f6f8');
      }
    });
    TURBINES.forEach(([x, y], k) => {
      for (let b = 0; b < 3; b++) { const a = t * 1.6 + k + b * 2.094; P.line(x, y, x + Math.cos(a) * 12, y + Math.sin(a) * 12, '#fdfdfd'); P.line(x + 1, y + 1, x + 1 + Math.cos(a) * 10, y + 1 + Math.sin(a) * 10, '#b8c2c9'); }
      P.rect(x - 1, y - 1, 3, 3, '#9aa5ad');
    });
    if (curNode) {
      const n = B.nodes[curNode], [sx, sy] = proj(n.x, n.y);
      P.diamondRing(sx, sy - 3, n.gate || n.key === 'start' || n.key === 'ziel' ? 32 : 28, (t * 2) % 1 < 0.55 ? '#ffffff' : '#ffd166');
    }
    life(P, t, PM, at);
    contactFigures(P, PM, at, t, extra.contacts || []);
    seasonFx(P, t);
    tokens.forEach(tk => {
      const n = B.nodes[tk.node], [sx, sy] = proj(n.x, n.y), off = tk.count > 1 ? OFF[tk.idx % 4] : [0, 0];
      const x = sx + off[0], y = sy - 3 + off[1] - Math.round(Math.sin(Math.min(1, tk.hop) * Math.PI) * 6 * (tk.hop < 1 ? 1 : 0));
      P.ellipse(x, sy - 2 + off[1], 4, 1, 'rgba(0,0,0,.35)');
      drawFigure(P, x, y, tk);
      if (tk.current) P.sprite(x - 3, y - 22 - Math.round(Math.abs(Math.sin(t * 4)) * 3), ARROW, { o: '#13202c', y: '#ffd166' });
    });
    (extra.fx || []).forEach(f => { const n = B.nodes[f.node]; if (!n) return; const [sx, sy] = proj(n.x, n.y); fireworks(P, sx, sy - 10, f.age); });
    const tc = tint(extra.progress);
    if (tc) { ctx.fillStyle = tc; ctx.fillRect(0, 0, CW, CH); }
  }

  /** Personen aus dem Kollegen-Netzwerk: Figur in Hemdfarbe, darüber eine Sprechblase (? = noch unbekannt, Häkchen = kennengelernt). */
  const BUBBLE = ['.oooooo.', 'owwwwwwo', 'owwwwwwo', 'owwwwwwo', 'owwwwwwo', '.oooooo.', '..oo....', '..o.....'];
  const QMARK = ['.cc.', '...c', '..c.', '....', '..c.'], CHECK = ['....c', '...c.', 'c.c..', '.c...', '.....'];
  function contactFigures(P, PM, at, t, known) {
    KONTAKT_POS.forEach((c, i) => {
      const k = FA.KONTAKTE[c.id], [px, py] = proj(c.x, c.y), isKnown = known.includes(c.id), wave = Math.floor(t * 1.5 + i) % 4 === 0;
      at(c.x, c.y);
      PM.ellipse(px, py, 3, 1, 'rgba(0,0,0,.3)');
      PM.rect(px - 1, py - 3, 1, 3, '#2b3140'); PM.rect(px + 1, py - 3, 1, 3, '#2b3140');
      PM.rect(px - 2, py - 7, 5, 4, k.shirt); PM.rect(px - 2, py - 7, 1, 4, PX.shade(k.shirt, 1.2));
      PM.rect(px - 3, py - 7, 1, 3, k.shirt); PM.rect(px + 3, py - (wave ? 10 : 7), 1, 3, k.shirt); PM.px(px + 3, py - (wave ? 11 : 4), '#f2c9a0');
      PM.rect(px - 1, py - 10, 3, 3, '#f2c9a0'); PM.rect(px - 1, py - 11, 3, 1, k.hair); if (k.long) PM.rect(px - 2, py - 10, 1, 3, k.hair);
      if (k.glasses) PM.px(px, py - 9, '#2c3e50');
      const by = py - 21 - (Math.floor(t * 2 + i) % 2);
      P.sprite(px - 2, by, BUBBLE, { o: '#13202c', w: isKnown ? '#d6f5c9' : '#ffffff' });
      P.sprite(px, by + 1, isKnown ? CHECK : QMARK, { c: isKnown ? '#2e8b3a' : '#c0392b' });
    });
  }

  /** Blütenblätter im Frühling, Laub im Herbst, Schneefall im Winter. */
  function seasonFx(P, t) {
    if (SEASON === 'sommer') return;
    const winter = SEASON === 'winter', n = winter ? 150 : 50;
    for (let i = 0; i < n; i++) {
      const sp = winter ? 12 + hash(i, 7) * 10 : 8 + hash(i, 7) * 6, drift = winter ? 3 : 11;
      const x = Math.round(((hash(i, 3) * CW + Math.sin(t * 0.9 + i) * 7 + t * drift) % CW + CW) % CW), y = Math.round((hash(i, 5) * CH + t * sp) % CH);
      if (winter) P.rect(x, y, i % 6 ? 1 : 2, i % 6 ? 1 : 2, i % 3 ? '#ffffff' : '#dfe8ef');
      else if (SEASON === 'herbst') { const c = ['#d9822b', '#c0392b', '#e0b03a', '#a0522d'][i % 4]; P.rect(x, y, 2, 1, c); if (Math.floor(t * 3 + i) % 2) P.px(x + 1, y + 1, PX.shade(c, 0.8)); }
      else { P.px(x, y, i % 2 ? '#ffd6e7' : '#ffffff'); if (i % 3 === 0) P.px(x + 1, y, '#ffb7d0'); }
    }
  }

  /* ---------- Tooltips ---------- */
  function hit(x, y) {
    let best = null, bd = 11;
    B.list.forEach(n => { const [sx, sy] = proj(n.x, n.y), d = Math.hypot(sx - x, sy - 5 - y); if (d < bd) { bd = d; best = n; } });
    if (best) {
      const n = best;
      if (n.gate) return { title: '🚩 ' + n.gate.titel, text: n.gate.untertitel + ' – 2 Fragen, mindestens 1 richtig.' };
      const T = B.TYPES[n.key] || {}, ph = n.phase && B.PHASES[n.phase] ? B.PHASES[n.phase].label : '';
      if (n.projektId) return { title: 'Projekt ' + PROJECTS[n.projektId] + ': ' + PROJECT_NAMES[n.projektId], text: 'Projektfeld – das Gebäude mit derselben Nummer steht auf der Aue.' };
      return { title: (T.icon ? T.icon + ' ' : '') + (T.label || n.key), text: (ph ? 'Lebensphase: ' + ph : '') + (n.fork ? ' · Abzweigung: hier wählst du deinen Weg.' : '') };
    }
    const area = b => (b[2] - b[0]) * (b[3] - b[1]);
    return HOT.filter(o => x >= o.box[0] && x <= o.box[2] && y >= o.box[1] && y <= o.box[3]).sort((a, b) => area(a.box) - area(b.box))[0] || null;
  }

  FA.iso = { CW, CH, proj, drawStatic, drawDynamic, hit, PROJECTS, COL, progressOf, skyColors, setEra, SEASON_OF, SEASON_LABEL, season: () => SEASON, build: () => BUILD, extras: () => ({ cows: COWS, hikers: HIKERS, kontakte: KONTAKT_POS }) };
})(globalThis);
