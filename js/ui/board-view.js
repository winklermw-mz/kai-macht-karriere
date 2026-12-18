/* Feierabend 4.0 – Brettansicht: SVG-Landschaft mit Karrierepfad, Seitenleiste mit Drehrad. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h, s, sleep, reducedMotion } = FA.ui;
  const B = FA.board;

  const NODE_R = 20;
  const OFFS = [[-11, -11], [11, -11], [-11, 11], [11, 11]];
  const ZONES = [
    ['Ausbildung & Studium', 420, 882], ['Festanstellung', 440, 722], ['Karrieresprung', 360, 262],
    ['Projekte', 1100, 178], ['Ruhestand', 300, 32]
  ];

  /* ---------- Landschaft (nur Dekoration) ---------- */
  function rng(seed) { let a = seed; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const nearNode = (x, y, d) => B.list.some(n => Math.hypot(n.x - x, n.y - y) < d);

  function tree(x, y, k) { return s('g', { transform: 'translate(' + x + ',' + y + ') scale(' + k + ')' }, s('rect', { x: -2, y: 4, width: 4, height: 9, fill: '#6b4a2b' }), s('circle', { r: 10, cy: 0, fill: '#2f7d46' }), s('circle', { r: 6, cx: -4, cy: 3, fill: '#3b9a58' })); }
  function turbine(x, y) { return s('g', { transform: 'translate(' + x + ',' + y + ')' }, s('rect', { x: -2, y: -60, width: 4, height: 60, fill: '#e8eef2' }), s('g', { transform: 'translate(0,-60)' }, [0, 120, 240].map(a => s('rect', { x: -2, y: -30, width: 4, height: 30, fill: '#fff', transform: 'rotate(' + a + ')' })), s('circle', { r: 4, fill: '#cfd8dc' }))); }
  function plant(x, y) { return s('g', { transform: 'translate(' + x + ',' + y + ')' }, s('rect', { x: -70, y: -30, width: 140, height: 50, rx: 3, fill: '#b9c3cb' }), s('rect', { x: -45, y: -90, width: 18, height: 60, fill: '#d8dee3' }), s('rect', { x: 10, y: -110, width: 18, height: 80, fill: '#d8dee3' }), s('ellipse', { cx: -36, cy: -102, rx: 22, ry: 10, fill: '#fff', opacity: '.8' }), s('ellipse', { cx: 19, cy: -122, rx: 26, ry: 12, fill: '#fff', opacity: '.8' }), s('text', { y: 40, 'text-anchor': 'middle', 'font-size': 16, fill: '#27455c', 'font-weight': 700 }, 'Ingelheimer Aue')); }
  function datacenter(x, y) { return s('g', { transform: 'translate(' + x + ',' + y + ')' }, [0, 1, 2].map(i => s('rect', { x: -60 + i * 42, y: -30 - i * 8, width: 38, height: 40 + i * 8, fill: '#9fb4c4', stroke: '#6d8ca3' })), s('text', { y: 32, 'text-anchor': 'middle', 'font-size': 15, fill: '#27455c', 'font-weight': 700 }, 'Green Rocks')); }
  function campus(x, y) { return s('g', { transform: 'translate(' + x + ',' + y + ')' }, s('rect', { x: -55, y: -28, width: 110, height: 40, fill: '#e9d9b4', stroke: '#b89c5e' }), s('rect', { x: -40, y: -42, width: 40, height: 14, fill: '#cfb87c' }), s('text', { y: 32, 'text-anchor': 'middle', 'font-size': 15, fill: '#27455c', 'font-weight': 700 }, 'KMW Campus')); }
  function battery(x, y) { return s('g', { transform: 'translate(' + x + ',' + y + ')' }, [0, 1, 2, 3].map(i => s('rect', { x: -52 + i * 28, y: -14, width: 24, height: 22, fill: '#6aa5c9', stroke: '#3d7699' })), s('text', { y: 28, 'text-anchor': 'middle', 'font-size': 15, fill: '#27455c', 'font-weight': 700 }, 'Batteriespeicher')); }
  function house(x, y) { return s('g', { transform: 'translate(' + x + ',' + y + ')' }, s('rect', { x: -20, y: -14, width: 40, height: 28, fill: '#f3e6cf' }), s('polygon', { points: '-26,-14 0,-36 26,-14', fill: '#b5543c' })); }

  const AVOID = [[1290, 780, 120], [1460, 450, 90], [1180, 530, 90], [1010, 730, 90], [60, 722, 50], [150, 706, 50], [1520, 540, 50],
    [420, 882, 190], [440, 722, 190], [360, 262, 190], [1100, 178, 170], [300, 32, 190], [1470, 640, 90]];

  function landscape() {
    const g = s('g', { 'aria-hidden': 'true' });
    g.append(s('rect', { width: B.W, height: B.H, fill: 'url(#grass)' }));
    // Rhein
    g.append(s('path', { d: 'M1650 600 C1400 520 1300 660 1060 600 S760 480 560 540 S260 470 -50 440', fill: 'none', stroke: '#5fa8d3', 'stroke-width': 74, 'stroke-linecap': 'round', opacity: '.55' }));
    g.append(s('path', { d: 'M1650 600 C1400 520 1300 660 1060 600 S760 480 560 540 S260 470 -50 440', fill: 'none', stroke: '#8cc6e8', 'stroke-width': 54, 'stroke-linecap': 'round', opacity: '.6' }));
    g.append(s('text', { x: 1210, y: 640, 'font-size': 22, fill: '#2d6a92', 'font-style': 'italic', opacity: '.8' }, 'Rhein'));
    // Hügel
    [[1350, 880, 230], [1500, 940, 180], [260, 520, 0]].forEach(([x, y, r]) => { if (r) g.append(s('ellipse', { cx: x, cy: y, rx: r, ry: r * .45, fill: '#7bb26b', opacity: '.55' })); });
    // Bauwerke (reale KMW-Orte als Kulisse)
    [[plant, 1290, 820], [datacenter, 1460, 450], [campus, 1180, 530], [battery, 1010, 730], [house, 60, 722], [house, 150, 706], [house, 1520, 540]].forEach(([fn, x, y]) => g.append(fn(x, y)));
    [[turbine, 1470, 640], [turbine, 1530, 690], [turbine, 1410, 700]].forEach(([fn, x, y]) => g.append(fn(x, y)));
    // Bäume
    const r = rng(7);
    for (let i = 0, n = 0; i < 400 && n < 70; i++) {
      const x = 30 + r() * (B.W - 60), y = 30 + r() * (B.H - 60);
      if (nearNode(x, y, 62) || AVOID.some(a => Math.hypot(a[0] - x, a[1] - y) < a[2])) continue;
      if (y > 480 && y < 680 && x > 380 && x < 1650 && Math.abs(y - (560 + Math.sin(x / 140) * 40)) < 50) continue;   // nicht im Fluss
      g.append(tree(x, y, 0.8 + r() * 0.7)); n++;
    }
    // Zonenbeschriftung
    ZONES.forEach(([t, x, y]) => g.append(s('text', { x, y, 'text-anchor': 'middle', 'font-size': 30, 'font-weight': 800, fill: '#1d4a2a', opacity: '.28', 'letter-spacing': 3 }, t.toUpperCase())));
    return g;
  }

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
    const n = p.gatesPassed.length;
    return h('span', { class: 'stars', title: n + ' von 3 Meilensteinen', 'aria-label': n + ' von 3 Meilensteinen' }, '★'.repeat(n) + '☆'.repeat(3 - n));
  }

  function createUI(mount, opts) {
    opts = opts || {};
    mount.textContent = '';
    const refs = {};
    const nodeEls = {};
    const tokenEls = {};
    let wheelAngle = 0;

    /* --- Karte --- */
    const svg = s('svg', { class: 'map', viewBox: '0 0 ' + B.W + ' ' + B.H, role: 'group', 'aria-label': 'Spielbrett: Karriere bei der KMW', preserveAspectRatio: 'xMidYMid meet' });
    svg.append(s('defs', null, s('linearGradient', { id: 'grass', x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: '0', 'stop-color': '#a3cd8a' }), s('stop', { offset: '1', 'stop-color': '#9ccb84' }))));
    svg.append(landscape());
    const roadG = s('g', { class: 'roads' });
    B.roads.forEach(d => roadG.append(s('path', { d, class: 'road-edge' })));
    B.roads.forEach(d => roadG.append(s('path', { d, class: 'road' })));
    B.roads.forEach(d => roadG.append(s('path', { d, class: 'road-line' })));
    svg.append(roadG);

    const nodeG = s('g', { class: 'nodes' });
    B.list.forEach(n => {
      const big = n.key === 'gate' || n.key === 'start' || n.key === 'ziel';
      const r = big ? 29 : NODE_R;
      const label = n.gate ? n.gate.titel + ': ' + n.gate.untertitel : n.label + (n.phase ? ' · ' + B.PHASES[n.phase].label : '');
      const g = s('g', { class: 'node n-' + n.key, transform: 'translate(' + n.x + ',' + n.y + ')' },
        s('title', null, label),
        s('circle', { r: r + 3, class: 'ring' }),
        s('circle', { r, class: 'disc' }),
        n.icon ? s('text', { class: 'ico', y: big ? 10 : 7, 'text-anchor': 'middle', 'font-size': big ? 28 : 19 }, n.icon) : s('circle', { r: 4, fill: '#fff', opacity: '.8' }),
        n.fork ? s('g', { class: 'fork', transform: 'translate(' + (r - 2) + ',' + (-r + 4) + ')' }, s('circle', { r: 13, fill: '#fff', stroke: '#143049', 'stroke-width': 2 }), s('text', { y: 6, 'text-anchor': 'middle', 'font-size': 16 }, '🔀')) : null);
      nodeEls[n.id] = g;
      nodeG.append(g);
    });
    svg.append(nodeG);
    const tokenG = s('g', { class: 'tokens' });
    svg.append(tokenG);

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

    mount.append(h('div', { class: 'game' }, h('div', { class: 'map-wrap' }, svg), side));

    /* --- Rendering --- */
    function setTokens(state, visual) {
      const cur = state.players[state.current];
      Object.values(nodeEls).forEach(g => g.classList.remove('is-current'));
      const byNode = {};
      state.players.forEach(p => { const id = visual[p.id] || p.node; (byNode[id] = byNode[id] || []).push(p); });
      state.players.forEach(p => {
        const id = visual[p.id] || p.node;
        const n = B.nodes[id];
        const idx = byNode[id].indexOf(p);
        const off = byNode[id].length > 1 ? OFFS[idx % 4] : [0, 0];
        let t = tokenEls[p.id];
        if (!t) {
          t = tokenEls[p.id] = s('g', { class: 'token' }, s('circle', { r: 11, fill: p.color }), s('text', { y: 4.5, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 800, fill: '#111' }, p.name[0].toUpperCase()), s('title', null, p.name));
          tokenG.append(t);
        }
        t.style.transform = 'translate(' + (n.x + off[0]) + 'px,' + (n.y + off[1]) + 'px)';
        t.classList.toggle('current', p === cur && state.phase !== 'DONE');
        if (p === cur) nodeEls[id].classList.add('is-current');
      });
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
