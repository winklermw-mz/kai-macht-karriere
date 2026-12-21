/* Kai macht Karriere – Brettansicht: isometrische Pixelkarte (Canvas) mit Kamera, Seitenleiste mit Drehrad. */
(function (root) {
  'use strict';
  const FA = root.FA;
  const { h, s, sleep, reducedMotion } = FA.ui;
  const B = FA.board;
  const W = FA.iso;

  /* ---------- Drehrad (Pixel, wird je Bild neu gerastert) ---------- */
  function createWheel() {
    const S = 64, C = 31.5, R = 28, N = FA.engine.SPIN_MAX, SEG = 360 / N, colors = ['#ffb703', '#4cc9f0', '#f78fb3', '#95e06c', '#b392f0', '#ff8c42'];
    const cv = h('canvas', { width: S, height: S + 6, class: 'wheel-canvas', role: 'img', 'aria-label': 'Drehrad 1 bis ' + N });
    const ctx = cv.getContext('2d'), P = FA.pixel.create(ctx);
    function render(rot) {
      ctx.clearRect(0, 0, S, S + 6);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const dx = x - C, dy = y + 6 - C - 6, d = Math.hypot(dx, dy);
        if (d > R + 1.5) continue;
        if (d > R - 0.5) { P.px(x, y + 6, '#13202c'); continue; }
        const ang = Math.atan2(dy, dx) * 180 / Math.PI, rel = (((ang - rot + 90) % 360) + 360) % 360, seg = Math.floor(rel / SEG);
        const edge = Math.abs(rel - Math.round(rel / SEG) * SEG) * Math.PI / 180 * d < 0.6;
        P.px(x, y + 6, edge ? '#13202c' : FA.pixel.shade(colors[seg % colors.length], d < 10 ? 1.15 : 1));
      }
      for (let i = 0; i < N; i++) {
        const c = ((i + 0.5) * SEG - 90 + rot) * Math.PI / 180, t = String(i + 1), w = P.textWidth(t);
        P.text(Math.round(C + Math.cos(c) * 19 - w / 2 + 0.5), Math.round(C + 6 + Math.sin(c) * 19 - 2), t, '#13202c');
      }
      P.disc(C, C + 6, 3, '#13202c'); P.disc(C, C + 6, 1, '#ffffff');
      P.sprite(Math.round(C) - 4, 0, ['ooooooooo', '.owwwwwo.', '..owwwo..', '...owo...', '....o....'], { o: '#13202c', w: '#ffffff' });
    }
    render(0);
    return { el: cv, render };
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

    let tokens = [], curNode = null, focusNode = null, progress = 0, known = [];
    const fx = [];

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
    let onPick = null;   // Debug: Umschalt+Klick auf ein Feld
    wrap.addEventListener('pointerup', e => {
      if (drag && !drag.moved && e.shiftKey && onPick) {
        const r = stage.getBoundingClientRect(), id = W.nodeAt((e.clientX - r.left) / cam.scale, (e.clientY - r.top) / cam.scale);
        if (id) onPick(id);
      }
      endDrag();
    });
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
      tokens.forEach(tk => { tk.hop = (now - tk.since) / (tk.mode === 'back' ? 260 : 200); const em = emotes[tk.pid]; tk.emote = em && now - em.t0 < 1700 ? { kind: em.kind, label: em.label, age: (now - em.t0) / 1000 } : null; });
      while (fx.length && now - fx[0].t0 > 2600) fx.shift();
      W.drawDynamic(dctx, reducedMotion() ? 0 : t, tokens, curNode, { fx: fx.map(f => ({ node: f.node, age: (now - f.t0) / 1000 })), progress, contacts: known });
    }
    function loop(now) {
      if (now - last > 80 || tokens.some(tk => tk.hop < 1.8) || fx.length) { last = now; draw(now); }
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    const prev = {}, modes = {}, emotes = {};
    function update(state, visual, changedTurn) {
      const cur = state.players[state.current];
      const byNode = {};
      state.players.forEach(p => { const id = visual[p.id] || p.node; (byNode[id] = byNode[id] || []).push(p); });
      const now = performance.now();
      tokens = state.players.map(p => {
        const id = visual[p.id] || p.node;
        const moved = prev[p.id] && prev[p.id].node !== id && !reducedMotion();
        const since = moved ? now : (prev[p.id] ? prev[p.id].since : -1e9), from = moved ? prev[p.id].node : (prev[p.id] ? prev[p.id].from : null);
        prev[p.id] = { node: id, since, from };
        return { pid: p.id, node: id, from, mode: modes[p.id] || null, color: p.color, phase: p.finished ? 'ruhestand' : p.phase, tracks: Object.assign({}, p.tracks), current: p === cur && state.phase !== 'DONE', idx: byNode[id].indexOf(p), count: byNode[id].length, since, hop: 1 };
      });
      // aktive Figur zuletzt zeichnen
      tokens.sort((a, b) => a.current - b.current);
      curNode = state.phase === 'DONE' ? null : visual[cur.id] || cur.node;
      const pg = W.progressOf(cur.finished ? 'ziel' : (visual[cur.id] || cur.node));
      if (pg != null) progress = pg;
      // Jahreszeit und Baufortschritt folgen der aktiven Figur; bei Wechsel die statische Ebene neu zeichnen
      const vn = B.nodes[cur.finished ? 'ziel' : (visual[cur.id] || cur.node)];
      if (W.setEra(cur.finished ? 'ruhestand' : (vn && vn.phase) || cur.phase, progress)) { W.drawStatic(cs.getContext('2d')); wrap.dataset.season = W.season(); }
      wrap.style.setProperty('--sky-a', W.skyColors(progress)[0]); wrap.style.setProperty('--sky-b', W.skyColors(progress)[1]);
      known = (cur.contacts || []).slice();
      focusNode = curNode;
      if (changedTurn) cam.follow = true;
      if (cam.inited && cam.follow) focus(true);
      draw(now);
    }
    return { update, celebrate: id => { fx.push({ node: id, t0: performance.now() }); }, setPick: fn => { onPick = fn; },
      setMode: (pid, mode) => { modes[pid] = mode; tokens.forEach(tk => { if (tk.pid === pid) tk.mode = mode; }); },
      emote: (pid, kind, label) => { if (!reducedMotion()) emotes[pid] = { kind, label, t0: performance.now() }; } };
  }

  function createUI(mount, opts) {
    opts = opts || {};
    mount.textContent = '';
    const refs = {};
    let wheelAngle = 0, lastCurrent = null;

    const wrap = h('div', { class: 'map-wrap iso', 'aria-label': 'Karte – ziehen zum Verschieben, Mausrad oder +/− zum Zoomen' });

    /* --- Seitenleiste --- */
    const wheel = createWheel();
    refs.rollBtn = h('button', { class: 'btn primary roll', type: 'button', disabled: true }, 'Drehen');
    refs.wishBtn = h('button', { class: 'btn ghost wish', type: 'button', hidden: true, disabled: true, title: 'Einmal je Lebensphase: Zahl selbst bestimmen' }, '🎯 Wunschzahl');
    refs.turnName = h('div', { class: 'turn-name' }, 'Spiel wird vorbereitet …');
    refs.status = h('p', { class: 'status', 'aria-live': 'polite' });
    refs.result = h('div', { class: 'wheel-result', 'aria-live': 'polite' }, '');
    refs.players = h('ul', { class: 'players', 'aria-live': 'polite' });
    if (opts.debug) {
      refs.force = h('select', { class: 'debug-force', 'aria-label': 'Drehwert erzwingen (Debug)' },
        h('option', { value: '' }, 'Rad: zufällig'),
        Array.from({ length: FA.engine.SPIN_MAX }, (_, i) => i + 1).map(n => h('option', { value: n }, 'Rad: ' + n)));
      // Beamen: Feldauswahl nach Lebensphase gruppiert
      const B = FA.board, groups = {};
      B.list.forEach(n => { const ph = n.phase || (n.gate ? 'meilenstein' : 'sonstige'); (groups[ph] = groups[ph] || []).push(n); });
      const label = n => (n.gate ? '🚩 ' + n.gate.titel : (B.TYPES[n.key] && B.TYPES[n.key].label) || n.key) + ' · ' + n.id;
      refs.beamSel = h('select', { class: 'debug-beam', 'aria-label': 'Zielfeld zum Beamen (Debug)' },
        Object.keys(groups).map(ph => h('optgroup', { label: (B.PHASES[ph] && B.PHASES[ph].label) || ph }, groups[ph].map(n => h('option', { value: n.id }, label(n))))));
      refs.beamTrigger = h('input', { type: 'checkbox', checked: true });
      refs.beamBtn = h('button', { class: 'btn ghost', type: 'button', disabled: true, title: 'Aktuelle Figur auf das gewählte Feld setzen (kostet keinen Zug). Alternativ: Umschalt+Klick auf ein Feld der Karte.' }, '🛸 Beamen');
      refs.beam = h('div', { class: 'debug-beam-row' }, refs.beamSel, refs.beamBtn, h('label', { class: 'debug-beam-trigger' }, refs.beamTrigger, ' Feld auslösen'));
    }
    const side = h('aside', { class: 'side' },
      h('header', { class: 'brand' }, h('h1', null, 'Kai ', h('span', null, 'macht Karriere')), h('p', null, 'Deine Karriere bei den Kraftwerken Mainz-Wiesbaden – und die KI begleitet dich.')),
      h('div', { class: 'turn' }, refs.turnName, h('div', { class: 'wheel' }, wheel.el), refs.result, h('div', { class: 'roll-row' }, refs.rollBtn, refs.wishBtn), refs.force || null, refs.beam || null, refs.status),
      refs.players,
      h('footer', { class: 'toolbar' },
        h('button', { class: 'btn ghost', type: 'button', onclick: () => opts.onRules && opts.onRules() }, 'Regeln'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => opts.onBadges && opts.onBadges() }, 'Abzeichen'),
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
      const multi = state.players.length > 1;
      refs.turnName.textContent = state.phase === 'DONE' ? 'Spiel beendet' : 'Runde ' + state.round + (multi ? ' · ' + cur.name : '') + ' · ' + B.PHASES[cur.phase].label;
      refs.turnName.style.setProperty('--pc', multi ? cur.color : 'transparent');
      refs.players.textContent = '';
      const E = FA.engine;
      state.players.forEach(q => {
        const bp = E.branchProjects(q), isCur = q === cur && state.phase !== 'DONE';
        refs.players.append(h('li', { class: 'player' + (isCur || !multi ? ' is-current' : ''), style: { '--pc': q.color } },
          h('span', { class: 'swatch', 'aria-hidden': 'true' }, q.name[0].toUpperCase()),
          h('span', { class: 'pname' }, q.name, multi && q.finishOrder === 1 ? h('small', { class: 'first', title: 'Zuerst im Ziel: +3 Zielbonus' }, ' 🏁') : null),
          h('span', { class: 'pstats' }, h('b', { title: 'Kompetenz' }, 'K ' + q.k), ' · ', h('b', { class: 'risk' + (q.r >= FA.engine.nextAuditAt(q) - 1 ? ' near-audit' : ''), title: 'Risiko – Sicherheitsprüfung ab ' + FA.engine.nextAuditAt(q) + ' Punkten' }, 'R ' + q.r + '/' + FA.engine.nextAuditAt(q))),
          h('span', { class: 'pprog' },
            q.finished ? 'Feierabend' : B.PHASES[q.phase].label, ' · ', milestones(q),
            ' · ', h('span', { title: 'Abgeschlossene Projekte' }, '🏗️ ' + q.projects.length + (bp.length ? '/' + bp.length : '')),
            q.gatePending ? h('span', { class: 'pending', title: 'Meilenstein-Test wird wiederholt' }, ' ⟳') : null)));
      });
      // Details (Weiterbildungen, Netzwerk, Profil) gelten für die Person am Zug
      const p = cur;
      if (multi) refs.players.append(h('li', { class: 'detail-for', style: { '--pc': p.color } }, 'Details: ' + p.name));
      refs.wishBtn.hidden = !(p.perks && p.perks.wunsch);
      const perks = Object.keys(p.perks || {});
      if (perks.length) refs.players.append(h('li', { class: 'profile perks' },
        h('span', { class: 'profile-title' }, 'Weiterbildungen'),
        h('p', null, perks.map(id => E.PERKS[id].icon + ' ' + E.PERKS[id].label + (id === 'mentor' ? ' (' + p.shield + ' Schutz)' : id === 'assistent' ? ' (' + E.jokersLeft(p) + '×)' : id === 'wunsch' ? (E.canWish(p) ? ' (bereit)' : ' (genutzt)') : '')).join(' · '))));
      const KT = FA.KONTAKTE || {};
      refs.players.append(h('li', { class: 'profile network' },
        h('span', { class: 'profile-title' }, 'Netzwerk ' + (p.contacts || []).length + '/' + Object.keys(KT).length),
        h('ul', { class: 'contacts' }, Object.keys(KT).map(id => {
          const known = (p.contacts || []).includes(id), used = known && FA.engine.contactSpent(p, id), k = KT[id];
          return h('li', { class: 'contact' + (known ? '' : ' unknown') + (used ? ' used' : ''),
            title: known ? k.name + ' · ' + k.rolle + (used ? ' – hat dir schon geholfen' : ' – hilft einmal bei einer passenden Frage') : 'Noch unbekannt – ' + k.rolle + ', zu treffen in: ' + k.treff + '. Auf der Karte steht die Person mit „?“-Sprechblase.' },
            FA.ui.scenes.portrait(id, known), h('small', null, known ? k.name : '?'));
        }))));
      const prof = E.profile(p);
      refs.players.append(h('li', { class: 'profile' },
        h('span', { class: 'profile-title' }, 'Laufbahn-Profil'),
        prof.length ? h('div', { class: 'tracks' }, prof.map(t => h('span', { class: 'track-chip', tabindex: 0,
          title: t.label + '\n👍 ' + (t.pro || t.plus) + '\n👎 ' + (t.contra || t.minus),
          'aria-label': t.label + ': Vorteil ' + (t.pro || t.plus) + ', Nachteil ' + (t.contra || t.minus) }, t.icon + ' ' + t.label)))
          : h('p', null, 'Entsteht an den Abzweigungen.')));
      setTokens(state, visual);
    }

    function setStatus(t) { refs.status.textContent = t || ''; }
    /** Kurze, nicht blockierende Ansage beim Zugwechsel (Spiel zu zweit). */
    function announce(text, color) {
      const el = h('div', { class: 'turn-announce', role: 'status', style: { '--pc': color || '#ffd166' } }, text);
      document.body.append(el);
      return new Promise(res => setTimeout(() => { el.remove(); res(); }, reducedMotion() ? 600 : 1300));
    }
    function log() { /* Protokoll entfällt (Anzeige entfernt); Aufrufe bleiben als Haken bestehen */ }

    function waitRoll(canWish) {
      return new Promise(resolve => {
        const done = v => { refs.rollBtn.disabled = true; refs.wishBtn.disabled = true; if (refs.beamBtn) refs.beamBtn.disabled = true; map.setPick(null); resolve(v); };
        if (refs.beamBtn) {
          const beam = id => done({ beam: id, trigger: refs.beamTrigger.checked });
          refs.beamBtn.disabled = false;
          refs.beamBtn.onclick = () => beam(refs.beamSel.value);
          map.setPick(id => { refs.beamSel.value = id; beam(id); });
        }
        refs.rollBtn.disabled = false;
        refs.wishBtn.disabled = !canWish;
        refs.rollBtn.focus();
        refs.rollBtn.onclick = () => done(refs.force && refs.force.value ? Number(refs.force.value) : null);
        refs.wishBtn.onclick = () => done('wish');
      });
    }

    /** Dreht das Rad so, dass der Zeiger auf Segment value (1..SPIN_MAX) steht. */
    async function animateWheel(value) {
      const target = -((value - 0.5) * 360 / FA.engine.SPIN_MAX);
      const turns = reducedMotion() ? 0 : 4;
      const delta = (((target - wheelAngle) % 360) + 360) % 360;
      const from = wheelAngle, to = wheelAngle + 360 * turns + delta;
      wheelAngle = to;
      if (reducedMotion()) { wheel.render(to); refs.result.textContent = String(value); return; }
      const dur = 2200, t0 = performance.now();
      await new Promise(done => {
        const step = now => {
          const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3.2);
          wheel.render(from + (to - from) * e);
          if (k < 1) requestAnimationFrame(step); else done();
        };
        requestAnimationFrame(step);
      });
      refs.result.textContent = String(value);
    }

    return { render, setTokens, setStatus, announce, log, waitRoll, animateWheel, celebrate: id => map.celebrate(id),
      emote: (p, kind, label) => map.emote(p.id, kind, label), setMode: (p, mode) => map.setMode(p.id, mode) };
  }

  FA.ui.createUI = createUI;
})(globalThis);
