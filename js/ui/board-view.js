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
  function landscape() {
    const g = FA.scenery.build();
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
        n.projektId && FA.scenery.PROJECTS[n.projektId] ? s('g', { class: 'pnum', transform: 'translate(' + (-r + 2) + ',' + (-r + 4) + ')' }, s('circle', { r: 11, fill: '#fff', stroke: '#6d4c41', 'stroke-width': 2.5 }), s('text', { y: 4.5, 'text-anchor': 'middle', 'font-size': 13, 'font-weight': 800, fill: '#6d4c41' }, FA.scenery.PROJECTS[n.projektId])) : null,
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
