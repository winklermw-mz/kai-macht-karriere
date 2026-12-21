/* Kai macht Karriere – Pinnwand mit den Meilenstein-Polaroids als PNG (z. B. für ein Teams-Posting). */
(function (root) {
  'use strict';
  const FA = root.FA;
  const PX = FA.pixel;
  const SC = 3;                                // Ausgabe-Skalierung (Pixel bleiben scharf)
  const PW = 212, PH = 120, M = 16, GAP = 18, HEAD = 46, FOOT = 18;
  const OUT = '#1d1030', RED = '#e30613';
  const TILT = [-3, 2.5, -1.5, 3, -2];

  function hash(a, b) { let x = (a * 374761393 + b * 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }
  function scaled(src) {
    const c = document.createElement('canvas'); c.width = src.width * SC; c.height = src.height * SC;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height);
    return c;
  }
  /** Ein Polaroid in Pixelauflösung. */
  function polaroid(entry) {
    const S = FA.ui.scenes, c = document.createElement('canvas'); c.width = PW; c.height = PH;
    const ctx = c.getContext('2d'), P = PX.create(ctx);
    P.rect(0, 0, PW, PH, '#fbf8f1'); P.rect(0, PH - 1, PW, 1, '#e4ddcf'); P.rect(PW - 1, 0, 1, PH, '#e4ddcf');
    P.rect(5, 5, S.W + 2, S.H + 2, '#1b1b1b');
    ctx.drawImage(S.canvas(entry.szene, { still: true }), 6, 6);
    const cap = S.CAPTIONS[entry.szene], meta = 'RUNDE ' + entry.round + (entry.attempts > 1 ? ' · ' + entry.attempts + '. VERSUCH' : '');
    P.text(Math.round(PW / 2 - P.textWidth(cap) / 2), S.H + 13, cap, '#2a1530');
    P.text(Math.round(PW / 2 - P.textWidth(meta) / 2), S.H + 21, meta, '#8a7a7f');
    return c;
  }
  /** Rendert die Pinnwand. info = { score, rounds, date } */
  function render(p, info) {
    const S = FA.ui.scenes, list = (p.album || []).filter(a => S.CAPTIONS[a.szene]);
    const cols = list.length > 1 ? 2 : 1, rows = Math.max(1, Math.ceil(list.length / cols));
    const w = M * 2 + cols * PW + (cols - 1) * GAP, hh = HEAD + rows * PH + (rows - 1) * GAP + M + FOOT;
    // Hintergrund in Pixelauflösung
    const bg = document.createElement('canvas'); bg.width = w; bg.height = hh;
    const P = PX.create(bg.getContext('2d'));
    P.rect(0, 0, w, hh, '#6d4c2f'); P.rect(3, 3, w - 6, hh - 6, '#c99a66'); P.rect(4, 4, w - 8, hh - 8, '#b0804f');
    for (let y = 4; y < hh - 4; y++) for (let x = 4; x < w - 4; x++) { const r = hash(x, y); if (r < 0.06) P.px(x, y, '#9a6c3f'); else if (r > 0.95) P.px(x, y, '#c4955f'); }
    const title = 'WERDEGANG VON ' + String(p.name || '').toUpperCase(), tw = P.textWidth(title, 2);
    P.rect(Math.round(w / 2 - tw / 2) - 7, 9, tw + 14, 20, OUT); P.rect(Math.round(w / 2 - tw / 2) - 6, 10, tw + 12, 18, '#fbf3ec');
    P.rect(Math.round(w / 2 - tw / 2) - 6, 26, tw + 12, 2, RED);
    P.text(Math.round(w / 2 - tw / 2), 13, title, RED, 2);
    const sub = 'KAI MACHT KARRIERE · WERTUNG ' + info.score + ' · ' + info.rounds + ' RUNDEN · ' + info.date, sw = P.textWidth(sub);
    P.text(Math.round(w / 2 - sw / 2), 34, sub, '#fff3e0');
    const foot = 'KRAFTWERKE MAINZ-WIESBADEN · DAS KI-LERNSPIEL', fw = P.textWidth(foot);
    P.text(Math.round(w / 2 - fw / 2), hh - 12, foot, '#5a3a22');
    // Endbild: hochskalieren, dann Polaroids gedreht einsetzen
    const out = scaled(bg), ctx = out.getContext('2d');
    list.forEach((e, i) => {
      const col = i % cols, row = Math.floor(i / cols), alone = cols > 1 && i === list.length - 1 && list.length % cols === 1;
      const x = alone ? Math.round((w - PW) / 2) * SC : (M + col * (PW + GAP)) * SC, y = (HEAD + row * (PH + GAP)) * SC;
      const img = scaled(polaroid(e)), ang = TILT[i % TILT.length] * Math.PI / 180;
      ctx.save(); ctx.translate(x + img.width / 2, y + img.height / 2); ctx.rotate(ang);
      ctx.imageSmoothingEnabled = true;
      ctx.fillStyle = 'rgba(40,20,10,.45)'; ctx.fillRect(-img.width / 2 + 3 * SC, -img.height / 2 + 4 * SC, img.width, img.height);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      // Pinnnadel
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(-4 * SC, -img.height / 2 - 5 * SC, 12 * SC, 12 * SC);
      ctx.fillStyle = '#9c0410'; ctx.fillRect(-6 * SC, -img.height / 2 - 7 * SC, 12 * SC, 12 * SC);
      ctx.fillStyle = RED; ctx.fillRect(-6 * SC, -img.height / 2 - 7 * SC, 9 * SC, 9 * SC);
      ctx.fillStyle = '#ff6b6b'; ctx.fillRect(-5 * SC, -img.height / 2 - 6 * SC, 2 * SC, 2 * SC);
      ctx.restore();
    });
    return out;
  }
  const fileName = name => 'kai-macht-karriere-werdegang' + (name ? '-' + String(name).trim().toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') : '') + '.png';
  /** Speichert die Pinnwand als PNG-Download. Resolve: Dateiname. */
  function download(p, info) {
    info = Object.assign({ date: new Date().toLocaleDateString('de-DE') }, info);
    const cv = render(p, info), name = fileName(p.name);
    return new Promise((resolve, reject) => cv.toBlob(blob => {
      if (!blob) { reject(new Error('Bild konnte nicht erzeugt werden')); return; }
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      resolve(name);
    }, 'image/png'));
  }

  FA.ui.album = { render, download, fileName };
})(globalThis);
