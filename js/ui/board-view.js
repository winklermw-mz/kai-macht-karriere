/* Feierabend 4.0 – Brettansicht: isometrische Pixelkarte (Canvas) mit Kamera, Seitenleiste mit Drehrad. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h, s, sleep, reducedMotion } = FA.ui;
  const B = FA.board;
  const W = FA.iso;

  /* ---------- Drehrad ---------- */
  function wheelSvg() {
    const N = 10, R = 70, colors = ['#ffb703', '#4cc9f0', '#f78fb3', '#95e06c', '#b392f0'];
    const svg = s('svg', { viewBox: '-80 -90 160 170', class: 'wheel-svg', role: 'img', 'aria-label': 'Drehrad 1 bis 10' });
    const rot = s('g', { class: 'wheel-rot' });
    for (let i = 0; i < N; i++) {
      const a0 = (i * 360 / N - 90) * Math.PI / 180, a1 = ((i + 1) * 360 / N - 90) * Math.PI / 180, am = (a0 + a1) / 2;
      rot.append(s('path', { d: 'M0 0 L' + (R * Math.cos(a0)).toFixed(2) + ' ' + (R * Math.sin(a0)).toFixed(2) + ' A' + R + ' ' + R + ' 0 0 1 ' + (R * Math.cos(a1)).toFixed(2) + ' ' + (R * Math.sin(a1)).toFixed(2) + ' Z', fill: colors[i % 5], stroke: '#143049', 'stroke-width': 1.5 }));
      rot.append(s('text', { x: (R * .68 * Math.cos(am)).toFixed(2), y: (R * .68 * Math.sin(am) + 5).toFixed(2), 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 800, fill: '#1a1a1a' }, i + 1));
    }
    svg.append(rot, s('circle', { r: 8, fill: '#143049', stroke: '#fff', 'stroke-width': 2 }), s('polygon', { points: '-9,-84 9,-84 0,-68', fill: '#fff', stroke: '#143049', 'stroke-width': 2 }));
    return { svg, rot };
  }

  function milestones(p) {
    const n = p.gatesPassed.length, max = new Set(Object.values(B.GATES).map(g => g.id)).size;
    return h('span', { class: 'stars', title: n + ' von ' + max + ' Meilensteinen', 'aria-label': n + ' von ' + max + ' Meilensteinen' }, '★'.repeat(n) + '☆'.repeat(max - n));
  }

  /* ---------- Karte mit Kamera ---------- */
  function createMap(wrap) {
    const stage = h('div', { class: 'iso-stage' });
    const cs = h('canvas', { width: W.CW, height: W.CH, class: 'iso-layer', role: 'img', 'aria-label': 'Spielbrett: isometrische Pixelkarte der Ingelheimer Aue mit dem Karriereweg vom Schulabschluss bis zum Feierabend' });
    const cd = h('canvas', { width: W.CW, height: W.CH, class: 'iso-layer', 'aria-hidden': 'true' });
    stage.append(cs, cd);
    const tip = h('div', { class: 'iso-tip', hidden: true, role: 'tooltip' });
    const cam = { scale: 2, tx: 0, ty: 0, follow: true, inited: false };
    const btn = (label, title, fn) => h('button', { type: 'button', title, 'aria-label': title, onclick: e => { e.stopPropagation(); fn(); } }, label);
    const LEG = [['wissen', 'Wissen (KI allgemein)'], ['strategie', 'KMW-Strategie'], ['szenario', 'Szenario'], ['praxis', 'Praxis'], ['ereignis', 'Lebensereignis'],
      ['projekt', 'Projekt (Nr. = Gebäude)'], ['zahltag', 'Zahltag +1 K'], ['gate', 'Meilenstein'], ['weg', 'Weg (ohne Aktion)']];
    const legend = h('div', { class: 'map-legend', role: 'region', 'aria-label': 'Legende der Spielfelder' },
      h('b', null, 'Felder'),
      h('ul', null, LEG.map(([k, t]) => h('li', null, h('span', { class: 'chip', style: { background: W.COL[k] } }), t))),
      h('p', null, 'Wegfarbe = Lebensphase (siehe Schilder)'));
    const tools = h('div', { class: 'map-tools' },
      btn('−', 'Herauszoomen', () => zoom(-1)), btn('+', 'Hineinzoomen', () => zoom(1)), btn('⌖', 'Aktive Figur zentrieren', () => { cam.follow = true; focus(true); }),
      btn('?', 'Legende ein-/ausblenden', () => { legend.hidden = !legend.hidden; }));
    wrap.append(stage, tools, legend, tip);
    wrap.tabIndex = 0;

    W.drawStatic(cs.getContext('2d'));
    const dctx = cd.getContext('2d');

    let tokens = [], curNode = null, focusNode = null;

    function apply(animate) {
      const ww = wrap.clientWidth, wh = wrap.clientHeight, sw = W.CW * cam.scale, sh = W.CH * cam.scale;
      cam.tx = sw <= ww ? (ww - sw) / 2 : Math.min(0, Math.max(ww - sw, cam.tx));
      cam.ty = sh <= wh ? (wh - sh) / 2 : Math.min(0, Math.max(wh - sh, cam.ty));
      stage.classList.toggle('anim', !!animate && !reducedMotion());
      stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
      stage.style.transform = 'translate(' + Math.round(cam.tx) + 'px,' + Math.round(cam.ty) + 'px)';
    }
    function centerOn(x, y, animate) { cam.tx = wrap.clientWidth / 2 - x * cam.scale; cam.ty = wrap.clientHeight / 2 - y * cam.scale; apply(animate); }
    function focus(animate) {
      if (!focusNode) return apply(animate);
      const n = B.nodes[focusNode], p = W.proj(n.x, n.y);
      centerOn(p[0], p[1] - 10, animate);
    }
    function zoom(d, fx, fy) {
      const ns = Math.max(1, Math.min(4, cam.scale + d));
      if (ns === cam.scale) return;
      fx = fx == null ? wrap.clientWidth / 2 : fx; fy = fy == null ? wrap.clientHeight / 2 : fy;
      const wx = (fx - cam.tx) / cam.scale, wy = (fy - cam.ty) / cam.scale;
      cam.scale = ns; cam.tx = fx - wx * ns; cam.ty = fy - wy * ns;
      apply(false);
    }
    function initCam() {
      const fit = Math.min(wrap.clientWidth / W.CW, wrap.clientHeight / W.CH);
      cam.scale = fit >= 2 ? Math.floor(fit) : wrap.clientWidth < 700 ? 1 : 2;
      cam.inited = true;
      focus(false);
    }

    /* Ziehen, Zoomen per Mausrad, Tastatur */
    let drag = null;
    wrap.addEventListener('pointerdown', e => {
      if (e.target.closest('.map-tools') || e.target.closest('.map-legend')) return;
      drag = { x: e.clientX, y: e.clientY, tx: cam.tx, ty: cam.ty, moved: false };
      wrap.setPointerCapture(e.pointerId);
    });
    wrap.addEventListener('pointermove', e => {
      if (drag) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; cam.follow = false; tip.hidden = true; wrap.classList.add('dragging'); }
        if (drag.moved) { cam.tx = drag.tx + dx; cam.ty = drag.ty + dy; apply(false); }
        return;
      }
      const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / cam.scale, y = (e.clientY - r.top) / cam.scale;
      const hitRes = W.hit(x, y);
      if (!hitRes) { tip.hidden = true; return; }
      tip.textContent = '';
      tip.append(h('b', null, hitRes.title), hitRes.text ? h('span', null, hitRes.text) : null);
      tip.hidden = false;
      const wr = wrap.getBoundingClientRect();
      let lx = e.clientX - wr.left + 16, ly = e.clientY - wr.top + 16;
      if (lx + tip.offsetWidth > wr.width - 8) lx = e.clientX - wr.left - tip.offsetWidth - 12;
      if (ly + tip.offsetHeight > wr.height - 8) ly = e.clientY - wr.top - tip.offsetHeight - 12;
      tip.style.left = lx + 'px'; tip.style.top = ly + 'px';
    });
    const endDrag = () => { drag = null; wrap.classList.remove('dragging'); };
    wrap.addEventListener('pointerup', endDrag);
    wrap.addEventListener('pointercancel', endDrag);
    wrap.addEventListener('pointerleave', () => { tip.hidden = true; });
    wrap.addEventListener('wheel', e => { e.preventDefault(); const r = wrap.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1 : -1, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    wrap.addEventListener('keydown', e => {
      const step = 60, k = e.key;
      if (k === '+' || k === '=') zoom(1); else if (k === '-') zoom(-1);
      else if (k.startsWith('Arrow')) { cam.follow = false; cam.tx += k === 'ArrowLeft' ? step : k === 'ArrowRight' ? -step : 0; cam.ty += k === 'ArrowUp' ? step : k === 'ArrowDown' ? -step : 0; apply(true); }
      else return;
      e.preventDefault();
    });
    new ResizeObserver(() => { if (!cam.inited && wrap.clientWidth) initCam(); else apply(false); }).observe(wrap);

    /* Animationsschleife (~12 Bilder/s, passend zum Pixel-Look) */
    let last = 0;
    const t0 = performance.now();
    function draw(now) {
      const t = Math.max(0, now - t0) / 1000;
      tokens.forEach(tk => { tk.hop = (now - tk.since) / 220; });
      W.drawDynamic(dctx, reducedMotion() ? 0 : t, tokens, curNode);
    }
    function loop(now) {
      if (now - last > 80 || tokens.some(tk => tk.hop < 1)) { last = now; draw(now); }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    const prev = {};
    function update(state, visual, changedTurn) {
      const cur = state.players[state.current];
      const byNode = {};
      state.players.forEach(p => { const id = visual[p.id] || p.node; (byNode[id] = byNode[id] || []).push(p); });
      const now = performance.now();
      tokens = state.players.map(p => {
        const id = visual[p.id] || p.node;
        const since = prev[p.id] && prev[p.id].node !== id && !reducedMotion() ? now : (prev[p.id] ? prev[p.id].since : -1e9);
        prev[p.id] = { node: id, since };
        return { node: id, color: p.color, current: p === cur && state.phase !== 'DONE', idx: byNode[id].indexOf(p), count: byNode[id].length, since, hop: 1 };
      });
      // aktive Figur zuletzt zeichnen
      tokens.sort((a, b) => a.current - b.current);
      curNode = state.phase === 'DONE' ? null : visual[cur.id] || cur.node;
      focusNode = curNode;
      if (changedTurn) cam.follow = true;
      if (cam.inited && cam.follow) focus(true);
      draw(now);
    }
    return { update };
  }

  function createUI(mount, opts) {
    opts = opts || {};
    mount.textContent = '';
    const refs = {};
    let wheelAngle = 0, lastCurrent = null;

    const wrap = h('div', { class: 'map-wrap iso', 'aria-label': 'Karte – ziehen zum Verschieben, Mausrad oder +/− zum Zoomen' });

    /* --- Seitenleiste --- */
    const wheel = wheelSvg();
    refs.rollBtn = h('button', { class: 'btn primary roll', type: 'button', disabled: true }, 'Drehen');
    refs.turnName = h('div', { class: 'turn-name' }, 'Spiel wird vorbereitet …');
    refs.status = h('p', { class: 'status', 'aria-live': 'polite' });
    refs.result = h('div', { class: 'wheel-result', 'aria-live': 'polite' }, '');
    refs.players = h('ul', { class: 'players' });
    refs.log = h('ol', { class: 'log', 'aria-label': 'Spielprotokoll' });
    if (opts.debug) {
      refs.force = h('select', { class: 'debug-force', 'aria-label': 'Drehwert erzwingen (Debug)' },
        h('option', { value: '' }, 'Rad: zufällig'),
        [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => h('option', { value: n }, 'Rad: ' + n)));
    }
    const side = h('aside', { class: 'side' },
      h('header', { class: 'brand' }, h('h1', null, 'Feierabend ', h('span', null, '4.0')), h('p', null, 'Deine Karriere bei den Kraftwerken Mainz-Wiesbaden – und die KI begleitet dich.')),
      h('div', { class: 'turn' }, refs.turnName, h('div', { class: 'wheel' }, wheel.svg), refs.result, refs.rollBtn, refs.force || null, refs.status),
      refs.players,
      h('h2', { class: 'log-title' }, 'Protokoll'), refs.log,
      h('footer', { class: 'toolbar' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => opts.onRules && opts.onRules() }, 'Spielregeln'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => opts.onNew && opts.onNew() }, 'Neues Spiel')));

    mount.append(h('div', { class: 'game' }, wrap, side));
    const map = createMap(wrap);

    function setTokens(state, visual) {
      const cur = state.players[state.current];
      const changed = cur !== lastCurrent;
      lastCurrent = cur;
      map.update(state, visual, changed);
    }

    function render(state, visual) {
      const cur = state.players[state.current];
      refs.turnName.textContent = state.phase === 'DONE' ? 'Spiel beendet' : cur.name + ' ist am Zug · Runde ' + state.round;
      refs.players.textContent = '';
      state.players.forEach(p => {
        refs.players.append(h('li', {
          class: 'player' + (p === cur && state.phase !== 'DONE' ? ' is-current' : '') + (p.finished ? ' is-finished' : ''),
          style: { '--pc': p.color }
        },
          h('span', { class: 'swatch', 'aria-hidden': 'true' }, p.name[0].toUpperCase()),
          h('span', { class: 'pname' }, p.name),
          h('span', { class: 'pstats' }, h('b', { title: 'Kompetenz' }, 'K ' + p.k), ' · ', h('b', { class: 'risk', title: 'Risiko' }, 'R ' + p.r)),
          h('span', { class: 'pprog' },
            p.finished ? 'Feierabend (' + p.finishOrder + '.)' : B.PHASES[p.phase].label, ' · ', milestones(p),
            ' · ', h('span', { title: 'Abgeschlossene Projekte' }, '🏗️ ' + p.projects.length),
            p.gatePending ? h('span', { class: 'pending', title: 'Meilenstein-Test wird wiederholt' }, ' ⟳') : null)));
      });
      setTokens(state, visual);
    }

    function setStatus(t) { refs.status.textContent = t || ''; }
    function log(t) { refs.log.prepend(h('li', null, t)); while (refs.log.children.length > 8) refs.log.lastChild.remove(); }

    function waitRoll() {
      return new Promise(resolve => {
        refs.rollBtn.disabled = false;
        refs.rollBtn.focus();
        refs.rollBtn.onclick = () => {
          refs.rollBtn.disabled = true;
          resolve(refs.force && refs.force.value ? Number(refs.force.value) : null);
        };
      });
    }

    /** Dreht das Rad so, dass der Zeiger auf Segment value (1..10) steht. */
    async function animateWheel(value) {
      const target = -((value - 0.5) * 36);
      const turns = reducedMotion() ? 0 : 4;
      const delta = (((target - wheelAngle) % 360) + 360) % 360;
      wheelAngle = wheelAngle + 360 * turns + delta;
      wheel.rot.style.transition = reducedMotion() ? 'none' : 'transform 2.2s cubic-bezier(.12,.7,.15,1)';
      wheel.rot.style.transform = 'rotate(' + wheelAngle + 'deg)';
      if (!reducedMotion()) await sleep(2300);
      refs.result.textContent = String(value);
    }

    return { render, setTokens, setStatus, log, waitRoll, animateWheel };
  }

  FA.ui.createUI = createUI;
})(globalThis);
