/* Yule Yank: game loop, input, effects, rendering and UI. */
(function () {
  'use strict';
  const YY = window.YY, P = YY.physics, ART = YY.art, AU = YY.audio;
  const params = new URLSearchParams(location.search);
  const CAPTURE = params.has('capture');
  const $ = function (id) { return document.getElementById(id); };
  const canvas = $('c'), ctx = canvas.getContext('2d');
  let CW = 0, CH = 0, DPR = 1;

  // ---------- clocks ----------
  const T0 = performance.now() / 1000;
  let rt = 0;            // real clock (virtual in capture mode)
  let gt = 0;            // game clock (slows down in slow motion)
  function nowReal() { return CAPTURE ? rt : performance.now() / 1000 - T0; }

  // ---------- save data ----------
  const SAVE_KEY = 'yuleyank.v1';
  let save = { unlocked: 0, best: {}, lifetime: 0, plays: 0 };
  try { const s = JSON.parse(localStorage.getItem(SAVE_KEY)); if (s) save = Object.assign(save, s); } catch (e) { /* private mode or file:// */ }
  if (CAPTURE) save = { unlocked: 99, best: {}, lifetime: 0, plays: 0 };
  function persist() { if (CAPTURE) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

  // ---------- state ----------
  const S = {
    li: 0, level: null, world: null, phase: 'ready',
    timeScale: 1, slowTarget: 1, pan: 0, slowFired: false, shake: 0, zoom: 1, flash: 0,
    view: { S: 100, ox: 0, oy: 0 },
    hand: null, result: null, resultAt: 0, settleAt: -1, levelAt: 0, firstLevel: true,
    fx: null
  };

  function levelAt(i) { return i < YY.LEVELS.length ? YY.LEVELS[i] : YY.encore(i - YY.LEVELS.length + 1); }

  function newFx(w) {
    return {
      parts: [], words: [], bubbles: [], fish: [], cats: [], cloth: null, rng: 12345 + S.li * 31,
      dog: { x: w.x1 + 1.05, mode: 'lie', dir: -1, target: null, happy: false, eatT: 0, barked: false },
      grandma: { mood: 'smile', until: 0 }, yeeted: false, whooshed: false, snoreT: 0, speedShown: 0, hintT: 0
    };
  }
  function rnd() { const f = S.fx; f.rng = (f.rng * 16807) % 2147483647; return f.rng / 2147483647; }

  function loadLevel(i, quiet) {
    S.li = i; S.level = levelAt(i);
    S.world = P.createWorld(S.level, YY.DEFS);
    S.phase = 'ready'; S.timeScale = 1; S.slowTarget = 1; S.slowFired = false; S.shake = 0; S.zoom = 1; S.flash = 0;
    S.hand = null; S.result = null; S.settleAt = -1; S.levelAt = rt;
    S.fx = newFx(S.world);
    hideReceipt();
    $('lvlnum').textContent = (i < YY.LEVELS.length ? (i + 1) + '/' + YY.LEVELS.length : '★');
    $('lvlname').textContent = S.level.title;
    $('cardt').textContent = (i < YY.LEVELS.length ? 'Dinner ' + (i + 1) + ': ' : '') + S.level.title;
    $('cards').textContent = S.level.sub;
    $('card').classList.toggle('big', S.firstLevel);
    S.firstLevel = false;
    resize();
    if (!quiet) AU.play('pop');
  }

  // ---------- view ----------
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    if (CAPTURE) DPR = 1;
    CW = window.innerWidth; CH = window.innerHeight;
    canvas.width = Math.round(CW * DPR); canvas.height = Math.round(CH * DPR);
    if (!S.world) return;
    const w = S.world;
    const portrait = CH > CW;
    const left = portrait ? w.x0 - 0.72 : 0.35, right = portrait ? Math.min(w.viewR, w.x1 + 1.15) : w.viewR, top = w.ceil, bottom = -0.18;
    const availH = portrait ? CH * 0.4 : CH * 0.9;
    const sc = Math.min(CW / (right - left), availH / (top - bottom));
    S.view.S = sc;
    S.view.ox = (CW - (right - left) * sc) / 2 - left * sc;
    S.view.oy = portrait ? Math.max(CH * 0.42, (top + 0.35) * sc + 60) : CH / 2 + (top + bottom) / 2 * sc + CH * 0.03;
    $('rotate').style.display = portrait && !CAPTURE ? 'block' : 'none';
  }
  window.addEventListener('resize', resize);

  function cam() {
    const v = S.view, z = S.zoom, w = S.world;
    const cxw = (w.x0 + w.x1) / 2, cyw = 0.9;
    const Sz = v.S * z;
    const sxC = v.ox + cxw * v.S, syC = v.oy - cyw * v.S;
    let sh = S.shake > 0 ? S.shake : 0;
    const shx = sh ? (Math.sin(rt * 91) + Math.sin(rt * 53)) * sh * 0.5 : 0;
    const shy = sh ? (Math.cos(rt * 77) + Math.sin(rt * 41)) * sh * 0.5 : 0;
    let ox = sxC - cxw * Sz, oy = syC + cyw * Sz;
    const k = S.pan;
    if (k > 0.001) {
      // result view: fit the table and the fall zone to the left of the receipt
      const recLeft = CW - Math.min(380, CW * 0.92) - CW * 0.03;
      const Sr = Math.min(v.S, (recLeft - 30) / (w.x1 - w.x0 + 2.4));
      const oxr = 20 - (w.x0 - 1.3) * Sr;
      const oyr = CH / 2 + (w.ceil - 0.18) / 2 * Sr + CH * 0.03;
      return { S: Sz + (Sr - Sz) * k, ox: ox + (oxr - ox) * k + shx, oy: oy + (oyr - oy) * k + shy };
    }
    return { S: Sz, ox: ox + shx, oy: oy + shy };
  }
  function toScreen(c, x, y) { return [c.ox + x * c.S, c.oy - y * c.S]; }
  function toWorld(px, py) { const c = cam(); return [(px - c.ox) / c.S, (c.oy - py) / c.S]; }
  function gestureScale() { return Math.max(S.view.S, 170); }

  // ---------- input ----------
  function corner() { return [S.world.x1 + 0.06, S.world.top - 0.34]; }
  function canGrab() { return S.world && !S.world.cloth.off && (S.phase === 'ready' || S.phase === 'pull'); }

  function onDown(e) {
    AU.unlock();
    if (!$('levels').hidden) return;
    if (!canGrab()) return;
    e.preventDefault();
    try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* synthetic */ }
    const t = nowReal();
    const wp = toWorld(e.clientX, e.clientY);
    const c = corner();
    const s0 = S.world.cloth.s;
    S.hand = { id: e.pointerId, held: true, samples: [{ t: t, s: s0, hx: c[0], hy: c[1], lift: 0 }], pc: t, gx: wp[0], gy: wp[1],
      lastX: e.clientX, lastY: e.clientY, lift: 0, released: false, vRel: 0, relT: 0, liftRel: 0, openT: -1 };
    if (S.phase === 'ready') { S.phase = 'pull'; save.plays++; }
    canvas.classList.add('grabbing');
    AU.play('grab');
  }
  function onMove(e) {
    const h = S.hand;
    if (!h || !h.held || e.pointerId !== h.id) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    const list = evs && evs.length ? evs : [e];
    for (let i = 0; i < list.length; i++) addSample(h, list[i].clientX, list[i].clientY);
  }
  function addSample(h, x, y) {
    const t = nowReal();
    const dx = x - h.lastX, dy = y - h.lastY;
    h.lastX = x; h.lastY = y;
    if (dx === 0 && dy === 0) return;
    const g = gestureScale();
    const ds = (Math.max(0, dx) + 0.8 * Math.max(0, dy)) / g;
    const len = Math.hypot(dx, dy);
    const up = dx > -2 ? Math.max(0, -dy) / len : 0;
    h.lift = h.lift * 0.6 + up * 0.4;
    const last = h.samples[h.samples.length - 1];
    const wp = toWorld(x, y);
    const c = corner();
    const sample = { t: Math.max(t, last.t + 1e-4), s: last.s + ds, hx: c[0] + (wp[0] - h.gx), hy: c[1] + (wp[1] - h.gy), lift: h.lift };
    h.samples.push(sample);
    if (h.samples.length > 600) h.samples.splice(1, 100);
  }
  function onUp(e) {
    const h = S.hand;
    if (!h || !h.held || e.pointerId !== h.id) return;
    addSample(h, e.clientX, e.clientY);
    h.held = false; h.released = true;
    const sm = h.samples, last = sm[sm.length - 1];
    const win = 0.07;
    const sThen = sAt(h, last.t - win, true);
    h.vRel = Math.max(0, (last.s - sThen) / win);
    if (h.vRel < 0.6) h.vRel = 0;
    h.relT = last.t; h.liftRel = last.lift;
    canvas.classList.remove('grabbing');
  }
  function sAt(h, t, raw) {
    const sm = h.samples;
    if (t <= sm[0].t) return sm[0].s;
    const last = sm[sm.length - 1];
    if (t >= last.t) {
      if (!raw && h.released && h.vRel > 0) return last.s + h.vRel * (t - last.t);
      return last.s;
    }
    let lo = 0, hi = sm.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (sm[m].t <= t) lo = m; else hi = m; }
    const a = sm[lo], b = sm[hi], k = (t - a.t) / (b.t - a.t);
    return a.s + (b.s - a.s) * k;
  }
  function sampleAt(h, t) {
    const sm = h.samples;
    if (t <= sm[0].t) return sm[0];
    const last = sm[sm.length - 1];
    if (t >= last.t) return last;
    let lo = 0, hi = sm.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (sm[m].t <= t) lo = m; else hi = m; }
    const a = sm[lo], b = sm[hi], k = (t - a.t) / (b.t - a.t);
    return { hx: a.hx + (b.hx - a.hx) * k, hy: a.hy + (b.hy - a.hy) * k, lift: a.lift + (b.lift - a.lift) * k, s: a.s + (b.s - a.s) * k };
  }
  canvas.addEventListener('pointerdown', onDown);
  if (CAPTURE) {
    const rip = document.createElement('div'); rip.id = 'ripple'; document.body.appendChild(rip);
    document.addEventListener('pointerdown', function (e) { if (e.target === canvas) return; S.ripple = { x: e.clientX, y: e.clientY, t: rt }; });
  }
  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  window.addEventListener('keydown', function (e) {
    AU.unlock();
    if (e.key === 'r' || e.key === 'R' || (e.key === ' ' && S.phase === 'result')) { e.preventDefault(); retry(); }
    else if ((e.key === 'n' || e.key === 'N' || e.key === 'Enter') && S.phase === 'result' && S.result.stars > 0) nextLevel();
    else if (e.key === 'm' || e.key === 'M') toggleMute();
  });

  function retry() { loadLevel(S.li); }
  function nextLevel() { loadLevel(S.li + 1); }

  // ---------- update ----------
  function update(dtReal) {
    const w = S.world;
    // ease time scale
    S.timeScale += (S.slowTarget - S.timeScale) * Math.min(1, dtReal * (S.slowTarget < S.timeScale ? 14 : 5));
    const dt = dtReal * S.timeScale;
    gt += dt;
    // cloth driver
    const h = S.hand;
    let sTarget = w.cloth.s, lift = w.cloth.lift;
    if (h) h.pc += dt;
    if (h && !w.cloth.off) {
      const last = h.samples[h.samples.length - 1];
      sTarget = Math.max(w.cloth.s, sAt(h, h.pc));
      lift = h.pc > last.t && h.released ? h.liftRel : sampleAt(h, h.pc).lift;
    }
    if (dt > 1e-6) {
      const n = Math.max(1, Math.ceil(dt / (1 / 240)));
      const s0 = w.cloth.s;
      for (let i = 1; i <= n; i++) {
        P.step(w, dt / n, w.cloth.off ? w.cloth.s : s0 + (sTarget - s0) * (i / n), lift);
      }
    }
    handleEvents(w);

    // slow motion during a fast yank
    const c = w.cloth;
    if (!c.off && c.vs > 7 && anyOnCloth(w) && !S.slowFired) { S.slowFired = true; S.slowTarget = 0.28; S.timeScale = 0.28; AU.play('slowmo'); }
    if (S.slowTarget < 1 && ((c.off && w.t - c.offT > 0.32) || (!c.off && c.vs < 3.5))) S.slowTarget = 1;
    if (!c.off && c.v > 3 && !S.fx.whooshed) { S.fx.whooshed = true; AU.play('whoosh', { v: c.v }); }
    S.zoom += ((S.slowTarget < 1 ? 1.07 : 1) - S.zoom) * Math.min(1, dtReal * 4);
    const panT = S.phase === 'result' && CW > CH ? 1 : 0;
    S.pan += (panT - S.pan) * Math.min(1, dtReal * 4);
    if (Math.abs(panT - S.pan) < 0.002) S.pan = panT;
    S.shake = Math.max(0, S.shake - dtReal * 40);
    S.flash = Math.max(0, S.flash - dtReal * 2.5);

    updateFx(dt, dtReal);

    if (S.phase === 'pull' && c.off) { S.phase = 'settle'; S.settleAt = -1; }
    if (S.phase === 'settle') {
      if (P.settled(w) && fxSettled()) { if (S.settleAt < 0) S.settleAt = rt; }
      else S.settleAt = -1;
      if ((S.settleAt >= 0 && rt - S.settleAt > 0.45) || w.t - c.offT > 6) finish();
    }
    // grandpa snores while asleep
    if (S.phase !== 'result') {
      for (const it of w.items) if (it.k === 'grandpa' && !it.woke && it.state === 'table' && gt - S.fx.snoreT > 2.6) { S.fx.snoreT = gt; AU.play('snore'); }
    }
    updateHud(dtReal);
  }
  function anyOnCloth(w) { const l = P.clothLeft(w); for (const it of w.items) if (it.state === 'table' && it.x > l) return true; return false; }

  // ---------- effects ----------
  const COLORS = {
    milk: ['#ffffff', '#cfe8ff'], cookies: ['#fbfaf5', '#c9894a', '#c62e2e'], plate: ['#fbfaf5', '#2f6fb3', '#e8a2a0', '#4caf50'],
    wine: ['#d6ecff', '#ffffff', '#8d1131'], bottle: ['#1f4d2b', '#2f6b3d', '#f3e6c4'], gravy: ['#fbfaf5', '#2f6fb3', '#6e3f16'],
    potatoes: ['#3f78c2', '#fff8e8', '#ffd84d'], tower: ['#fbfaf5', '#2f6fb3', '#fbfaf5', '#2f6fb3', '#d8a637'], teapot: ['#fbfaf5', '#2f6fb3'],
    teacup: ['#fbfaf5', '#d4455b'], globe: ['#cfe8ff', '#ffffff', '#7b4a25', '#2e7d32'], fishbowl: ['#cfe8ff', '#ffffff', '#9fd6ff'],
    ginger: ['#b5703a', '#a0602e', '#ffffff', '#e53935', '#43a047'], turkey: ['#b8642a'], pie: ['#d99a4e', '#e07a26'], tree: ['#e53935', '#1e88e5', '#fdd835', '#8e24aa', '#2c8a4b']
  };
  const WORDS = { glass: ['SMASH!', 'CRASH!', 'TINKLE!', 'KRSSH!'], soft: ['SPLAT!', 'SPLOOT!'], heavy: ['THUD!', 'WHUMP!', 'OOF!'] };
  function pick(a) { return a[Math.floor(rnd() * a.length)]; }

  function word(text, x, y, col, size) {
    for (let k = 0; k < 4; k++) {
      let hit = false;
      for (const o of S.fx.words) if (rt - o.t < 0.7 && Math.abs(o.x - x) < 0.55 && Math.abs(o.y - y) < 0.2) { hit = true; break; }
      if (!hit) break;
      y += 0.24;
    }
    S.fx.words.push({ text: text, x: x, y: y, t: rt, col: col || '#ffd43b', size: size || 1, rot: (rnd() - 0.5) * 0.4 });
  }
  function bubble(text, x, y, dur) {
    S.fx.bubbles = S.fx.bubbles.filter(function (b) { return Math.abs(b.x - x) > 0.3; });
    S.fx.bubbles.push({ text: text, x: x, y: y, t: rt, dur: dur || 2.2 });
  }
  function moodGrandma(m, dur) { S.fx.grandma.mood = m; S.fx.grandma.until = dur ? rt + dur : 0; }
  function shards(x, y, k, n, speed) {
    const cols = COLORS[k] || ['#fff'];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (rnd() - 0.5) * 2.6;
      const v = speed * (0.4 + rnd());
      S.fx.parts.push({ kind: 'shard', x: x + (rnd() - 0.5) * 0.08, y: y + 0.02, vx: Math.cos(a) * v * (rnd() < 0.5 ? -1 : 1), vy: -Math.sin(a) * v,
        a: rnd() * 6, va: (rnd() - 0.5) * 30, sz: 0.012 + rnd() * 0.022, col: cols[i % cols.length], life: 99, rest: false });
    }
  }
  function drops(x, y, col, n, speed) {
    for (let i = 0; i < n; i++) {
      const a = Math.PI / 2 + (rnd() - 0.5) * 2.4;
      const v = speed * (0.3 + rnd());
      S.fx.parts.push({ kind: 'drop', x: x, y: y + 0.03, vx: Math.cos(a) * v, vy: Math.sin(a) * v, sz: 0.008 + rnd() * 0.012, col: col, life: 2, rest: false });
    }
  }
  function crumbs(x, y, cols, n) {
    for (let i = 0; i < n; i++) S.fx.parts.push({ kind: 'shard', x: x, y: y + 0.03, vx: (rnd() - 0.5) * 2.5, vy: 1 + rnd() * 2, a: rnd() * 6, va: (rnd() - 0.5) * 20, sz: 0.01 + rnd() * 0.015, col: cols[i % cols.length], life: 99, rest: false });
  }

  function handleEvents(w) {
    const ev = w.events;
    if (!ev.length) return;
    for (let i = 0; i < ev.length; i++) {
      const e = ev[i], it = e.it;
      switch (e.type) {
        case 'break': {
          const k = it.k;
          const big = k === 'tower' || k === 'fishbowl' || k === 'teapot';
          if (k === 'ginger') { AU.play('splat'); crumbs(e.x, e.y, COLORS.ginger, 40); word('CRUNCH!', e.x, e.y + 0.4); }
          else if (k === 'potatoes') { AU.play('splat'); AU.play('shatter'); shards(e.x, e.y, k, 12, 2.2); crumbs(e.x, e.y, ['#fff8e8', '#fff8e8', '#ffd84d'], 20); word('SPLOOT!', e.x, e.y + 0.4); }
          else { AU.play('shatter', { big: big }); shards(e.x, e.y, k, big ? 46 : 22, Math.min(4, 1.6 + e.v * 0.4)); word(pick(WORDS.glass), e.x, e.y + 0.45, '#fff', big ? 1.4 : 1); }
          if (it.d.liquid) { AU.play('splash'); drops(e.x, e.y, it.d.liquid, 26, 2.4); }
          if (k === 'cookies' || k === 'plate') crumbs(e.x, e.y, k === 'cookies' ? ['#c9894a', '#4a2a14'] : ['#e8a2a0', '#4caf50', '#fff8e6'], 16);
          if (k === 'fishbowl') { S.fx.fish.push({ x: e.x, y: 0, vy: 2, vx: 0.4, t: rt }); bubble('GERALD!!', w.x0 - 0.35, 1.62, 2); }
          if (k === 'globe') for (let j = 0; j < 30; j++) S.fx.parts.push({ kind: 'snow', x: e.x, y: e.y + 0.05, vx: (rnd() - 0.5) * 1.5, vy: 0.5 + rnd() * 1.6, sz: 0.008, col: '#fff', life: 3 + rnd() * 2, rest: false });
          if (k === 'tower') { bubble('MY CHINA!!', w.x0 - 0.35, 1.62, 2.4); S.shake = 16; }
          else if (k === 'gravy') bubble('MY GRAVY BOAT!', w.x0 - 0.35, 1.62, 2.4);
          else if (k === 'teapot') bubble('THE ROYAL TEAPOT!', w.x0 - 0.35, 1.62, 2.4);
          S.shake = Math.max(S.shake, big ? 14 : 7);
          moodGrandma('shock', 1.6);
          if (it.d.food && e.y < 0.1) dogWants(e.x);
          break;
        }
        case 'land':
          if (e.ground === 0) {
            if (it.k === 'cat') { AU.play('meow', { angry: true }); word('MROWR!', it.x, 0.5, '#ffb3c1'); S.fx.cats.push({ x: it.x, t: rt, dir: 1 }); it.state = 'gone'; bubble('HSSSS', it.x, 0.55, 1.2); }
            else if (it.k === 'grandpa') { AU.play('thud', { w: 2 }); AU.play('grunt', { up: true }, 0.5); word('THUD!', it.x, 0.5, '#fff', 1.5); bubble("I'M OKAY!!", it.x + 0.4, 0.55, 2.6); S.shake = 18; moodGrandma('shock', 2); }
            else if (it.k === 'pie' || it.k === 'turkey') { AU.play('splat'); AU.play('thud'); word(pick(WORDS.soft), it.x, 0.45, '#ffcf8a'); dogWants(it.x); S.shake = Math.max(S.shake, 6); moodGrandma('shock', 1.2); if (it.k === 'turkey') bubble('THE TURKEY!', w.x0 - 0.35, 1.62, 2); }
            else if (it.k === 'tree') { AU.play('thud', { w: 2 }); AU.play('shatter', { big: true }); shards(it.x, 0.05, 'tree', 30, 2.5); word('TIMBER!', it.x, 0.6, '#9be37d', 1.4); S.shake = 16; }
            else if (it.k === 'candle') { AU.play('thud'); word('FWUMP', it.x, 0.4); }
            else { AU.play('thud'); word(pick(WORDS.heavy), it.x, 0.45); }
          } else if (e.v > 0.8) AU.play('thud', { w: 0.6 });
          break;
        case 'thud': AU.play('thud', { w: 0.8 }); break;
        case 'spill': AU.play('splash'); word('GLUG', it.x, w.top + 0.35, '#cfe8ff', 0.8); drops(it.x, w.top, it.d.liquid, 14, 1.2); moodGrandma('worried', 1.2); break;
        case 'fire': AU.play('fire'); word('FWOOMP!', it.x, w.top + 0.45, '#ff8a1f', 1.3); bubble('FIRE!! FIRE!!', w.x0 - 0.35, 1.62, 2.2); moodGrandma('shock', 2.5); S.shake = 8; break;
        case 'crash': AU.play('thud', { w: 1.5 }); AU.play('shatter'); shards(it.x, w.top + 0.2, 'tree', 24, 2); word('TIMBER!', it.x, w.top + 0.6, '#9be37d', 1.4); S.shake = 12; moodGrandma('shock', 1.5); break;
        case 'topple': AU.play('thud', { w: 0.5 }); break;
        case 'wobble': AU.play('wobble'); break;
        case 'woke':
          if (it.k === 'cat') { AU.play('meow'); bubble('MRRP?!', it.x + 0.2, w.top + 0.42, 1.4); }
          else if (it.k === 'grandpa') { AU.play('grunt', { up: true }); bubble('HM? WHA-', it.x + 0.6, w.top + 0.5, 1.6); }
          break;
        case 'launch':
          if (!S.fx.yeeted) { S.fx.yeeted = true; word('YEET!', it.cx, it.cy + 0.5, '#7df9ff', 1.5); AU.play('whoosh', { v: 25 }); }
          break;
        case 'wall': case 'ceiling': if (e.v > 1.5) { AU.play('thud', { w: 0.5 }); word('BONK', it.cx, it.cy + 0.2, '#fff', 0.8); } break;
        case 'clothOff': {
          const v = w.cloth.vs;
          const tp = clothTailPts(null, w);
          if (v < 6) S.fx.pile = { x: Math.min(w.viewR - 0.5, Math.max(w.x1 + 0.3, tp.x)), t0: gt };
          else {
            S.fx.cloth = { x: Math.min(w.viewR + 0.5, Math.max(w.x1 + 0.2, tp.x)), y: Math.max(0.3, tp.y), vx: Math.min(v, 14) * 0.5 + 1, vy: 0.8 + w.cloth.lift * 4, t0: gt, len: Math.min(2.2, S.level.len * 0.75) };
            AU.play('whoosh', { v: v });
          }
          break;
        }
        case 'sonic': AU.play('sonic'); word('KA-BOOM!', (w.x0 + w.x1) / 2, 2.2, '#ff5d5d', 2.2); S.shake = 30; S.flash = 1; moodGrandma('shock', 2); break;
      }
    }
    ev.length = 0;
  }

  function dogWants(x) {
    const d = S.fx.dog;
    if (!d.barked) { d.barked = true; AU.play('bark', {}, 0.2); }
    if (d.mode === 'lie' || d.mode === 'sit' || d.mode === 'eat') { if (d.mode !== 'eat') { d.mode = 'run'; } }
    d.queue = d.queue || [];
    d.queue.push(x);
  }

  function updateFx(dt, dtReal) {
    const f = S.fx, w = S.world;
    // particles
    for (const p of f.parts) {
      if (p.kind === 'snow') p.life -= dt;
      if (p.rest) continue;
      if (p.kind === 'smoke') { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; p.sz += dt * 0.08; continue; }
      const gr = p.kind === 'snow' ? 1.2 : 9.8;
      p.vy -= gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.va) p.a += p.va * dt;
      if (p.kind === 'snow') p.vx *= 0.98;
      const onTable = p.x > w.x0 && p.x < w.x1 && p.y < w.top && p.y - p.vy * dt >= w.top - 0.005;
      const floorY = onTable ? w.top : 0;
      if (p.y <= floorY) {
        p.y = floorY;
        if (p.kind === 'drop') { p.rest = true; p.life = 0; if (rnd() < 0.35) w.puddles.push({ x: p.x, y: floorY, r: 0.03 + rnd() * 0.05, c: p.col, t: w.t, onTable: floorY > 0, small: true }); }
        else if (Math.abs(p.vy) > 0.8) { p.vy = -p.vy * 0.3; p.vx *= 0.6; }
        else { p.rest = true; p.vy = 0; }
      }
      if (p.x > w.viewR) { p.x = w.viewR; p.vx = -Math.abs(p.vx) * 0.3; }
    }
    f.parts = f.parts.filter(function (p) { return p.kind === 'shard' || p.life > 0; });
    if (f.parts.length > 900) f.parts.splice(0, f.parts.length - 900);
    // fire smoke
    for (const fi of w.fires) if (rnd() < dt * 18) f.parts.push({ kind: 'smoke', x: fi.x + (rnd() - 0.5) * 0.1, y: w.top + 0.2, vx: (rnd() - 0.3) * 0.2, vy: 0.4 + rnd() * 0.3, sz: 0.04, life: 1.6, col: '#555' });
    // fish flop
    for (const fs of f.fish) { fs.vy -= 9.8 * dt; fs.y += fs.vy * dt; fs.x += fs.vx * dt; if (fs.y <= 0) { fs.y = 0; fs.vy = 1.6 + rnd() * 0.8; fs.vx = (rnd() - 0.5) * 0.8; if (rt - fs.t < 6) AU.play('splat'); } }
    // running cats
    for (const ct of f.cats) ct.x += ct.dir * 3.2 * dt;
    // flying tablecloth
    if (f.cloth) { const fc = f.cloth; fc.vy -= 2.2 * dt; fc.x += fc.vx * dt; fc.y += fc.vy * dt; }
    if (f.pile && f.pile.k === undefined) f.pile.k = 0;
    if (f.pile) f.pile.k = Math.min(1, f.pile.k + dt * 4);
    // dog
    const d = f.dog;
    if (d.queue && d.queue.length && d.mode !== 'eat') {
      d.mode = 'run';
      let tx = d.queue[0];
      tx = Math.max(w.x1 + 0.15, Math.min(w.viewR - 0.3, tx));
      d.dir = tx > d.x ? 1 : -1;
      d.x += d.dir * Math.min(Math.abs(tx - d.x), 2.6 * dt);
      if (Math.abs(tx - d.x) < 0.02) { d.mode = 'eat'; d.eatT = gt; AU.play('munch'); }
    } else if (d.mode === 'eat') {
      if (gt - d.eatT > 1.4) {
        const tx = d.queue.shift();
        for (const it of w.items) if (it.d.food && (it.state === 'floor') && Math.abs(it.x - tx) < 0.6) { it.eaten = 1; it.state = 'gone'; }
        d.happy = true; d.mode = 'sit';
        if (d.queue.length) d.mode = 'run';
        else word('BEST. XMAS. EVER.', d.x, 0.75, '#ffe08a', 0.75);
      } else {
        for (const it of w.items) if (it.d.food && it.state === 'floor' && Math.abs(it.x - d.x) < 0.7) it.eaten = Math.min(0.85, (gt - d.eatT) / 1.4);
        if (Math.floor((gt - d.eatT) * 2) !== Math.floor((gt - d.eatT - dt) * 2)) AU.play('munch');
      }
    }
    // grandma mood decay
    if (f.grandma.until && rt > f.grandma.until && S.phase !== 'result') { f.grandma.mood = S.phase === 'ready' ? 'smile' : 'worried'; f.grandma.until = 0; }
    if (S.phase === 'pull' && f.grandma.mood === 'smile' && w.cloth.v > 0.5) f.grandma.mood = 'worried';
  }
  function fxSettled() {
    const d = S.fx.dog;
    if (d.mode === 'run' || d.mode === 'eat') return false;
    for (const p of S.fx.parts) if (!p.rest && p.kind === 'shard') return false;
    return true;
  }

  // ---------- result ----------
  function finish() {
    if (S.phase === 'result') return;
    const w = S.world;
    S.phase = 'result';
    const r = P.assess(w);
    S.result = r; S.resultAt = rt;
    S.slowTarget = 1;
    save.lifetime += r.total;
    const key = S.level.encore ? 'e' + S.level.encore : String(S.li);
    save.best[key] = Math.max(save.best[key] || 0, r.stars);
    if (r.stars > 0) save.unlocked = Math.max(save.unlocked, S.li + 1);
    persist();
    if (r.stars === 3) { moodGrandma('cheer'); AU.play('fanfare'); AU.play('applause', { n: 70 }, 0.3); word('FLAWLESS!', (w.x0 + w.x1) / 2, 1.9, '#ffd43b', 2); confetti(); }
    else if (r.stars === 2) { moodGrandma('cheer'); AU.play('applause', { n: 35 }, 0.1); }
    else if (r.stars === 1) { moodGrandma('worried'); }
    else { moodGrandma('faint'); AU.play('sadTrombone', {}, 0.2); AU.play('gasp'); }
    showReceipt(r);
  }
  function confetti() {
    const w = S.world, cols = ['#ffd43b', '#e53935', '#43a047', '#1e88e5', '#ffffff'];
    for (let i = 0; i < 120; i++) S.fx.parts.push({ kind: 'snow', x: w.x0 + rnd() * (w.x1 - w.x0), y: 2.6 + rnd() * 0.5, vx: (rnd() - 0.5) * 1.2, vy: rnd() * 0.5, sz: 0.014, col: cols[i % 5], life: 4 + rnd() * 2, rest: false });
  }

  function money(n) { return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function moneyShort(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  const TITLES = ['CHRISTMAS: RUINED', 'CHRISTMAS: SURVIVABLE', 'CHRISTMAS: MOSTLY SAVED', 'CHRISTMAS: SAVED'];
  const NONE = ['No damage. Grandma is weeping with joy.', 'Not a crumb out of place. Witchcraft.', 'Nothing broke. Everyone is suspicious.'];

  let receiptLines = [];
  function showReceipt(r) {
    const el = $('receipt');
    el.classList.add('on');
    $('rstars').innerHTML = [0, 1, 2].map(function (i) { return i < r.stars ? '★' : '<span class="dim">★</span>'; }).join('');
    $('rtitle').textContent = TITLES[r.stars];
    $('rtitle').className = r.stars >= 2 ? 'good' : '';
    $('rstore').textContent = 'The damage · ' + S.level.title;
    const box = $('rlines');
    box.innerHTML = '';
    receiptLines = [];
    if (!r.lines.length) {
      const d = document.createElement('div'); d.className = 'rrow none'; d.textContent = NONE[S.li % NONE.length]; box.appendChild(d); receiptLines.push(d);
    } else {
      // group identical lines
      const g = {};
      r.lines.forEach(function (l) { const k = l.label; if (!g[k]) g[k] = { label: l.label, cost: 0, n: 0 }; g[k].cost += l.cost; g[k].n++; });
      Object.keys(g).forEach(function (k) {
        const l = g[k];
        const d = document.createElement('div'); d.className = 'rrow';
        const a = document.createElement('span'); a.textContent = (l.n > 1 ? l.n + '× ' : '') + l.label;
        const b = document.createElement('span'); b.textContent = money(l.cost);
        d.appendChild(a); d.appendChild(b); box.appendChild(d); receiptLines.push(d);
      });
    }
    receiptLines.forEach(function (d) { d.style.visibility = 'hidden'; });
    $('rtotal').textContent = money(r.total);
    $('rtotal').parentNode.style.visibility = 'hidden';
    $('rspeed').innerHTML = 'Yank speed <b>' + r.peak.toFixed(1) + ' m/s</b> · “' + P.rank(r.peak) + '”';
    const nx = $('next');
    nx.disabled = r.stars === 0;
    nx.textContent = r.stars === 0 ? 'Need 1★' : (S.li + 1 >= YY.LEVELS.length ? 'Encore →' : 'Next →');
    $('toast').textContent = '';
    S.receiptTick = 0;
  }
  function hideReceipt() {
    const el = $('receipt');
    el.classList.remove('on');
    el.style.opacity = 0;
  }

  // receipt animation, driven by the real clock so it also works in capture mode
  function animRipple() {
    const el = document.getElementById('ripple');
    if (!el) return;
    const r = S.ripple, age = r ? rt - r.t : 9;
    if (age > 0.45) { el.style.opacity = 0; return; }
    const k = age / 0.45;
    el.style.opacity = 1 - k;
    el.style.transform = 'translate(' + (r.x - 30) + 'px,' + (r.y - 30) + 'px) scale(' + (0.4 + k * 0.9) + ')';
  }
  function animReceipt() {
    animRipple();
    const el = $('receipt');
    if (S.phase !== 'result') { el.style.opacity = 0; return; }
    const k = Math.min(1, (rt - S.resultAt) / 0.35);
    const e = 1 - Math.pow(1 - k, 3);
    const portrait = CH > CW;
    el.style.opacity = e;
    el.style.transform = portrait ? 'translate(50%,' + ((1 - e) * 120) + 'px)' : 'translate(' + ((1 - e) * 140) + 'px,-50%) rotate(' + ((1 - e) * 6) + 'deg)';
    const shown = Math.floor((rt - S.resultAt - 0.3) / 0.2);
    while (S.receiptTick < receiptLines.length && S.receiptTick <= shown) {
      receiptLines[S.receiptTick].style.visibility = 'visible'; S.receiptTick++;
      AU.play(S.result.lines.length ? 'tick' : 'sparkle');
    }
    if (S.receiptTick >= receiptLines.length && shown >= receiptLines.length && $('rtotal').parentNode.style.visibility === 'hidden') {
      $('rtotal').parentNode.style.visibility = 'visible';
      AU.play('ching');
    }
  }

  // ---------- HUD ----------
  function updateHud() {
    const w = S.world;
    const hint = $('hint');
    const since = rt - S.levelAt;
    const hintAt = $('card').classList.contains('big') ? 2.6 : 1.9;
    hint.style.opacity = S.phase === 'ready' ? Math.min(1, Math.max(0, (since - hintAt) * 3)) : (S.phase === 'pull' && !S.hand.held && w.cloth.v < 0.1 && !w.cloth.off ? 1 : 0);
    if (S.phase === 'pull' && S.hand && !S.hand.held && w.cloth.v < 0.1) hint.innerHTML = 'Keep going! <b>YANK&nbsp;HARDER&nbsp;&rarr;</b>';
    else hint.innerHTML = 'Grab the tablecloth and <b>YANK&nbsp;IT&nbsp;&rarr;</b>';
    const card = $('card');
    const big = card.classList.contains('big');
    const life = big ? 2.4 : 1.7;
    const ck = since < 0.25 ? since / 0.25 : since > life ? Math.max(0, 1 - (since - life) / 0.4) : 1;
    S.cardK = S.phase === 'ready' ? ck : Math.max(0, Math.min(S.cardK || 0, ck) - 0.08);
    card.style.opacity = S.cardK;
    card.style.transform = 'translate(-50%,-50%) scale(' + (0.9 + 0.1 * Math.min(1, since / 0.25)) + ')';
    const sp = $('speed');
    if (S.phase === 'pull' || S.phase === 'settle') {
      const v = w.cloth.off ? w.cloth.peak : Math.max(w.cloth.vs, 0);
      S.fx.speedShown = w.cloth.off ? w.cloth.peak : Math.max(S.fx.speedShown * 0.9, v);
      sp.style.opacity = S.fx.speedShown > 0.5 ? 1 : 0;
      $('speedv').textContent = S.fx.speedShown.toFixed(1);
      $('speedr').textContent = w.cloth.off ? 'm/s · ' + P.rank(w.cloth.peak) : 'm/s';
    } else sp.style.opacity = 0;
    $('lifev').textContent = moneyShort(save.lifetime + (S.phase !== 'result' ? 0 : 0));
  }

  // ---------- rendering ----------
  function render() {
    const c = cam(), w = S.world, sc = c.S;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    drawBackground(c, w);
    // grandma
    withWorld(c, w.x0 - 0.42, 0, 0, function () { ART.grandma(ctx, S.fx.grandma.mood, rt); });
    drawTable(c, w);
    drawCloth(c, w);
    drawPuddles(c, w, true);
    drawFires(c, w, false);
    drawPile(c);
    // items
    for (const it of w.items) drawItem(c, it);
    drawFires(c, w, true);
    drawDog(c, w);
    for (const ct of S.fx.cats) withWorld(c, ct.x, 0.0 + Math.abs(Math.sin(rt * 20)) * 0.04, 0, function () { ctx.scale(ct.dir, 1); ART.ITEM.cat(ctx, { woke: true, state: 'air', id: 0 }, rt); });
    for (const fs of S.fx.fish) drawFish(c, fs);
    drawParticles(c);
    drawFlyingCloth(c, w);
    drawHand(c, w);
    drawWords(c);
    drawBubbles(c);
    if (S.flash > 0) { ctx.fillStyle = 'rgba(255,255,255,' + S.flash * 0.8 + ')'; ctx.fillRect(0, 0, CW, CH); }
    if (S.timeScale < 0.8) {
      const a = (1 - S.timeScale) * 0.5;
      const g = ctx.createRadialGradient(CW / 2, CH / 2, Math.min(CW, CH) * 0.35, CW / 2, CH / 2, Math.max(CW, CH) * 0.75);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,' + a + ')');
      ctx.fillStyle = g; ctx.fillRect(0, 0, CW, CH);
    }
  }

  // run fn with the canvas set to world metres (y down) at world point (x, y)
  function withWorld(c, x, y, ang, fn) {
    ctx.save();
    ctx.translate(c.ox + x * c.S, c.oy - y * c.S);
    if (ang) ctx.rotate(-ang);
    ctx.scale(c.S, c.S);
    fn();
    ctx.restore();
  }

  function drawBackground(c, w) {
    const sc = c.S;
    const fy = c.oy; // floor line
    // wall
    ctx.fillStyle = '#1d4a33'; ctx.fillRect(0, 0, CW, CH);
    const stripe = 0.34 * sc;
    ctx.fillStyle = '#21543a';
    const x0s = ((c.ox % (stripe * 2)) + stripe * 2) % (stripe * 2) - stripe * 2;
    for (let x = x0s; x < CW; x += stripe * 2) ctx.fillRect(x, 0, stripe, fy);
    ctx.fillStyle = 'rgba(244,211,94,0.22)';
    for (let x = x0s; x < CW; x += stripe * 2) for (let y = fy - 1.2 * sc; y > -stripe; y -= stripe * 1.2) {
      ctx.save(); ctx.translate(x + stripe * 1.5, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-sc * 0.018, -sc * 0.018, sc * 0.036, sc * 0.036); ctx.restore();
    }
    // crown moulding & garland
    const vt = w.ceil;
    const gy = c.oy - (vt - 0.16) * sc;
    const cy = c.oy - (vt + 0.02) * sc;
    if (cy > 0) {
      const cg = ctx.createLinearGradient(0, 0, 0, cy);
      cg.addColorStop(0, '#102a1d'); cg.addColorStop(1, '#25553b');
      ctx.fillStyle = cg; ctx.fillRect(0, 0, CW, cy);
    }
    ctx.fillStyle = '#e9e1cc'; ctx.fillRect(0, c.oy - (vt + 0.04) * sc, CW, 0.05 * sc);
    ctx.strokeStyle = '#2c6b3a'; ctx.lineWidth = Math.max(4, 0.07 * sc); ctx.lineCap = 'round';
    const span = 1.1 * sc;
    const gx0 = ((c.ox % span) + span) % span - span;
    ctx.beginPath();
    for (let x = gx0; x < CW + span; x += span) { ctx.moveTo(x, gy); ctx.quadraticCurveTo(x + span / 2, gy + 0.32 * sc, x + span, gy); }
    ctx.stroke();
    const bulbCols = ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff', '#ff80ab'];
    let bi = 0;
    for (let x = gx0; x < CW + span; x += span) {
      for (let k = 1; k < 5; k++) {
        const u = k / 5, bx = x + span * u, by = gy + 0.32 * sc * 2 * u * (1 - u) + 0.03 * sc;
        const on = Math.sin(rt * 3 + bi * 1.7) > -0.3;
        ctx.fillStyle = bulbCols[bi % 5]; ctx.globalAlpha = on ? 1 : 0.35;
        ctx.beginPath(); ctx.ellipse(bx, by, 0.025 * sc, 0.04 * sc, 0, 0, Math.PI * 2); ctx.fill();
        if (on) { ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(bx, by, 0.08 * sc, 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = 1; bi++;
      }
    }
    ctx.lineCap = 'butt';
    // window
    drawWindow(c, w);
    // sampler on the wall
    withWorld(c, w.x0 - 0.3, Math.min(2.42, w.ceil - 0.62), 0.03, function () {
      ART.rr(ctx, -0.27, -0.2, 0.54, 0.4, 0.02); ART.fillStroke(ctx, '#8a5a2b', ART.INK, 0.012);
      ctx.fillStyle = '#f4ecd6'; ctx.fillRect(-0.23, -0.16, 0.46, 0.32);
      ctx.fillStyle = '#b3202a'; ctx.font = 'bold 0.085px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText('BLESS', 0, -0.05); ctx.fillText('THIS MESS', 0, 0.06);
      ctx.fillStyle = '#2c8a4b'; for (let i = 0; i < 9; i++) { ctx.fillRect(-0.2 + i * 0.05, 0.11, 0.025, 0.012); }
    });
    // wainscoting
    const wy = c.oy - 0.95 * sc;
    ctx.fillStyle = '#5a3420'; ctx.fillRect(0, wy, CW, fy - wy);
    ctx.fillStyle = '#4a2a19';
    const pw = 0.7 * sc, px0 = ((c.ox % pw) + pw) % pw - pw;
    for (let x = px0; x < CW; x += pw) ctx.fillRect(x + 0.07 * sc, wy + 0.12 * sc, pw - 0.14 * sc, fy - wy - 0.28 * sc);
    ctx.fillStyle = '#7a4a2c'; ctx.fillRect(0, wy - 0.03 * sc, CW, 0.05 * sc);
    // floor
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(0, fy, CW, CH - fy);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (let i = 1; i < 12; i++) { const y = fy + i * i * 0.012 * sc + i * 0.02 * sc; if (y > CH) break; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CW, y); ctx.stroke(); }
    ctx.fillStyle = '#3b2416'; ctx.fillRect(0, fy - 0.06 * sc, CW, 0.06 * sc);
    // rug
    const rx0 = c.ox + (w.x0 - 0.5) * sc, rx1 = c.ox + (w.x1 + 0.6) * sc;
    ctx.fillStyle = '#9b1d2a'; ctx.fillRect(rx0, fy, rx1 - rx0, 0.12 * sc);
    ctx.fillStyle = '#f4d35e'; ctx.fillRect(rx0, fy + 0.03 * sc, rx1 - rx0, 0.015 * sc); ctx.fillRect(rx0, fy + 0.08 * sc, rx1 - rx0, 0.01 * sc);
    drawPuddles(c, w, false);
  }

  function drawWindow(c, w) {
    const cx = (w.x0 + w.x1) / 2 + 0.35, y0 = 1.22, y1 = Math.min(2.42, w.ceil - 0.42), hw = 0.55;
    const a = toScreen(c, cx - hw, y1), b = toScreen(c, cx + hw, y0);
    const sc = c.S;
    const g = ctx.createLinearGradient(0, a[1], 0, b[1]);
    g.addColorStop(0, '#0b1636'); g.addColorStop(1, '#2a3f7a');
    ctx.fillStyle = g; ctx.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    ctx.save(); ctx.beginPath(); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); ctx.clip();
    ctx.fillStyle = '#fff8d6'; ctx.beginPath(); ctx.arc(a[0] + 0.25 * sc, a[1] + 0.22 * sc, 0.09 * sc, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1024';
    ctx.beginPath(); ctx.moveTo(a[0], b[1]);
    for (let i = 0; i <= 6; i++) { const x = a[0] + (b[0] - a[0]) * i / 6; ctx.lineTo(x, b[1] - (0.18 + ((i * 7) % 3) * 0.06) * sc); ctx.lineTo(x + 0.09 * sc, b[1] - (0.18 + ((i * 5) % 4) * 0.05) * sc); }
    ctx.lineTo(b[0], b[1]); ctx.fill();
    ctx.fillStyle = '#ffd54f';
    for (let i = 0; i < 6; i++) ctx.fillRect(a[0] + (0.08 + i * 0.18) * sc, b[1] - 0.12 * sc, 0.035 * sc, 0.035 * sc);
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 40; i++) {
      const sx = a[0] + (((i * 97.3) % 1.1) + Math.sin(rt * 0.7 + i) * 0.03) * sc;
      const sy = a[1] + (((i * 0.37 + rt * (0.12 + (i % 5) * 0.03)) % 1.1)) * sc;
      ctx.beginPath(); ctx.arc(sx, sy, (0.006 + (i % 3) * 0.003) * sc, 0, Math.PI * 2); ctx.fill();
    }
    if (S.world.sonic) {
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
      const ccx = (a[0] + b[0]) / 2, ccy = (a[1] + b[1]) / 2;
      for (let i = 0; i < 14; i++) {
        const an = i * 0.45; let x = ccx, y = ccy; ctx.beginPath(); ctx.moveTo(x, y);
        for (let k = 0; k < 4; k++) { x += Math.cos(an + k * 0.3) * 0.12 * sc; y += Math.sin(an + k * 0.3) * 0.12 * sc; ctx.lineTo(x, y); }
        ctx.stroke();
      }
    }
    ctx.restore();
    ctx.strokeStyle = '#efe7d3'; ctx.lineWidth = 0.05 * sc; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    ctx.lineWidth = 0.025 * sc; ctx.beginPath(); ctx.moveTo((a[0] + b[0]) / 2, a[1]); ctx.lineTo((a[0] + b[0]) / 2, b[1]); ctx.moveTo(a[0], (a[1] + b[1]) / 2); ctx.lineTo(b[0], (a[1] + b[1]) / 2); ctx.stroke();
    ctx.fillStyle = '#efe7d3'; ctx.fillRect(a[0] - 0.08 * sc, b[1], b[0] - a[0] + 0.16 * sc, 0.05 * sc);
    // curtains
    ctx.fillStyle = '#a3212d';
    [[a[0] - 0.2 * sc, 1], [b[0] + 0.2 * sc, -1]].forEach(function (p) {
      ctx.beginPath(); ctx.moveTo(p[0], a[1] - 0.12 * sc); ctx.lineTo(p[0] + p[1] * 0.3 * sc, a[1] - 0.12 * sc);
      ctx.quadraticCurveTo(p[0] + p[1] * 0.1 * sc, a[1] + 0.6 * sc, p[0] + p[1] * 0.22 * sc, b[1] + 0.15 * sc); ctx.lineTo(p[0], b[1] + 0.15 * sc); ctx.fill();
    });
    ctx.fillStyle = '#d8a637'; ctx.fillRect(a[0] - 0.3 * sc, a[1] - 0.16 * sc, b[0] - a[0] + 0.6 * sc, 0.04 * sc);
  }

  function drawTable(c, w) {
    const sc = c.S;
    const lx = [w.x0 + 0.1, w.x1 - 0.1];
    ctx.fillStyle = '#6b3e1f'; ctx.strokeStyle = '#3a2418'; ctx.lineWidth = Math.max(1, 0.008 * sc);
    lx.forEach(function (x) { const p = toScreen(c, x - 0.035, w.top - 0.05); ctx.fillRect(p[0], p[1], 0.07 * sc, (w.top - 0.05) * sc); ctx.strokeRect(p[0], p[1], 0.07 * sc, (w.top - 0.05) * sc); });
    const a = toScreen(c, w.x0 - 0.03, w.top);
    ctx.fillStyle = '#7a4a26'; ctx.fillRect(a[0], a[1], (w.x1 - w.x0 + 0.06) * sc, 0.05 * sc); ctx.strokeRect(a[0], a[1], (w.x1 - w.x0 + 0.06) * sc, 0.05 * sc);
    ctx.fillStyle = '#5e3519'; const ap = toScreen(c, w.x0 + 0.05, w.top - 0.05); ctx.fillRect(ap[0], ap[1], (w.x1 - w.x0 - 0.1) * sc, 0.08 * sc);
  }

  function clothPattern(x0s, y0s, x1s, y1s, off, sc) {
    ctx.save(); ctx.beginPath(); ctx.rect(x0s, y0s, x1s - x0s, y1s - y0s); ctx.clip();
    ctx.fillStyle = '#c8202c'; ctx.fillRect(x0s, y0s, x1s - x0s, y1s - y0s);
    const p = 0.16 * sc;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    const start = x0s - ((off % p) + p) % p - p;
    for (let x = start; x < x1s + p; x += p) ctx.fillRect(x, y0s, p * 0.22, y1s - y0s);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let y = y0s + p * 0.35; y < y1s; y += p) ctx.fillRect(x0s, y, x1s - x0s, p * 0.14);
    ctx.fillStyle = '#1f7a3f'; ctx.fillRect(x0s, y1s - 0.03 * sc, x1s - x0s, 0.03 * sc);
    ctx.fillStyle = '#f4d35e'; ctx.fillRect(x0s, y1s - 0.038 * sc, x1s - x0s, 0.008 * sc);
    ctx.restore();
  }

  function clothTailPts(c, w) {
    // returns the end point (world) of the right-hand tail and a sag amount
    const h = S.hand, cl = w.cloth;
    if (!h) return { x: w.x1 + 0.04, y: w.top - 0.34, sag: 0 };
    const sm = sampleAt(h, h.pc);
    if (h.held || h.pc <= h.samples[h.samples.length - 1].t) return { x: sm.hx, y: sm.hy, sag: 0.05 };
    if (h.vRel > 0) {
      const dtp = h.pc - h.relT;
      return { x: sm.hx + Math.min(4, dtp * Math.min(h.vRel, 10)), y: sm.hy + dtp * h.liftRel * 3, sag: 0.02 };
    }
    return { x: w.x1 + 0.08, y: 0.02, sag: 0, pile: true };
  }

  function drawCloth(c, w) {
    const cl = w.cloth, sc = c.S;
    if (cl.off) return;
    const left = P.clothLeft(w);
    const off = cl.s * sc;
    // top + front skirt
    const a = toScreen(c, left, w.top + 0.012), b = toScreen(c, w.x1 + 0.005, w.top - 0.17);
    clothPattern(a[0], a[1], b[0], b[1], -off, sc);
    ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5; ctx.strokeRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    // left drape
    const dl = cl.drape - cl.s;
    if (dl > 0) { const p = toScreen(c, w.x0 - 0.012, w.top + 0.012), q = toScreen(c, w.x0 + 0.02, w.top - 0.17 - dl); clothPattern(p[0], p[1], q[0], q[1], -off, sc); }
    // right tail to the hand
    const t = clothTailPts(c, w);
    const cx0 = c.ox + w.x1 * sc, cy0 = c.oy - w.top * sc;
    const ex = c.ox + t.x * sc, ey = c.oy - t.y * sc;
    const wv = Math.sin(rt * 30) * (t.sag ? 0.02 : 0) * sc;
    ctx.fillStyle = '#c8202c'; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx0 - 2, cy0 - 0.012 * sc);
    ctx.quadraticCurveTo((cx0 + ex) / 2 + 0.04 * sc, Math.max(cy0, ey) - 0.0 * sc + (t.sag * sc) + wv, ex, ey - 0.04 * sc);
    ctx.lineTo(ex, ey + 0.08 * sc);
    ctx.quadraticCurveTo((cx0 + ex) / 2 - 0.02 * sc, Math.max(cy0, ey) + 0.17 * sc + t.sag * sc + wv, cx0 - 2, cy0 + 0.17 * sc);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    const len = Math.hypot(ex - cx0, ey - cy0) + 0.3 * sc;
    const ang = Math.atan2(ey - cy0, ex - cx0);
    for (let d = -((off % (0.16 * sc)) + 0.16 * sc); d < len; d += 0.16 * sc) {
      const px = cx0 + Math.cos(ang) * d, py = cy0 + Math.sin(ang) * d;
      ctx.save(); ctx.translate(px, py); ctx.rotate(ang); ctx.fillRect(0, -0.3 * sc, 0.035 * sc, 0.6 * sc); ctx.restore();
    }
    ctx.restore();
    if (t.pile) { ctx.fillStyle = '#b01c27'; ctx.beginPath(); ctx.ellipse(ex + 0.12 * sc, c.oy - 0.03 * sc, Math.min(0.45, 0.1 + cl.s * 0.15) * sc, 0.06 * sc, 0, 0, Math.PI * 2); ctx.fill(); }
  }

  function drawPile(c) {
    const pl = S.fx.pile;
    if (pl) {
      const s = toScreen(c, pl.x, 0), sc = c.S, k = pl.k || 0;
      ctx.save(); ctx.translate(s[0], s[1]); ctx.scale(sc, sc);
      ctx.beginPath(); ctx.moveTo(-0.45, 0); ctx.bezierCurveTo(-0.4, -0.2 * k, -0.1, -0.28 * k, 0.05, -0.2 * k); ctx.bezierCurveTo(0.2, -0.3 * k, 0.42, -0.15 * k, 0.45, 0); ctx.closePath();
      ART.fillStroke(ctx, '#c8202c', 'rgba(0,0,0,0.4)', 0.008);
      ctx.save(); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.8)';
      for (let i = 0; i < 7; i++) { ctx.save(); ctx.translate(-0.4 + i * 0.13, -0.1); ctx.rotate(0.5 - i * 0.15); ctx.fillRect(-0.015, -0.3, 0.03, 0.6); ctx.restore(); }
      ctx.restore(); ctx.restore();
    }
  }
  function drawFlyingCloth(c, w) {
    const f = S.fx.cloth;
    if (!f) return;
    const age = gt - f.t0;
    if (age > 2.5) return;
    const sc = c.S;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 2.5);
    ctx.fillStyle = '#c8202c'; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.5;
    const N = 16, top = [], bot = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const x = f.x - u * f.len * (0.6 + 0.4 * Math.min(1, age * 3));
      const y = f.y - u * 0.05 + Math.sin(u * 7 - gt * 22) * 0.06 * u - u * u * age * 0.6;
      top.push(toScreen(c, x, y + 0.02)); bot.push(toScreen(c, x, y - 0.16 - Math.sin(u * 5 - gt * 18) * 0.04));
    }
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]);
    for (let i = 1; i <= N; i++) ctx.lineTo(top[i][0], top[i][1]);
    for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    for (let i = 0; i <= N; i += 2) { ctx.fillRect(top[i][0] - 0.015 * sc, Math.min(top[i][1], bot[i][1]) - 0.1 * sc, 0.03 * sc, 0.5 * sc); }
    ctx.restore();
  }

  function drawPuddles(c, w, onTable) {
    for (const p of w.puddles) {
      if (!!p.onTable !== onTable) continue;
      const k = Math.min(1, (w.t - p.t) / 0.6 + 0.2);
      const r = p.r * k;
      const s = toScreen(c, p.x, p.y);
      ctx.fillStyle = p.c; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.ellipse(s[0], s[1] + (onTable ? -0.004 * c.S : 0.015 * c.S), r * c.S, Math.max(2, r * 0.18 * c.S), 0, 0, Math.PI * 2); ctx.fill();
      if (onTable && !p.small) {
        ctx.fillRect(s[0] + r * c.S * 0.6, s[1], 0.02 * c.S, 0.07 * c.S * k);
      }
      ctx.globalAlpha = 1;
    }
  }

  function drawFires(c, w, front) {
    for (const f of w.fires) {
      const s = toScreen(c, f.x, w.top);
      const sc = c.S;
      for (let i = 0; i < 5; i++) {
        const h = (0.22 + 0.12 * Math.sin(rt * 17 + i * 2.1) + (front ? 0 : 0.1)) * sc;
        const wd = (0.07 + i * 0.012) * sc;
        const x = s[0] + (i - 2) * 0.05 * sc;
        ctx.fillStyle = front ? (i % 2 ? '#ffd43b' : '#ffb627') : '#ff5a1f';
        ctx.beginPath(); ctx.moveTo(x - wd, s[1]); ctx.quadraticCurveTo(x - wd * 0.6, s[1] - h * 0.6, x + Math.sin(rt * 9 + i) * 0.03 * sc, s[1] - h);
        ctx.quadraticCurveTo(x + wd * 0.6, s[1] - h * 0.6, x + wd, s[1]); ctx.fill();
      }
    }
  }

  function drawItem(c, it) {
    if (it.state === 'broken' || it.state === 'gone') return;
    const p = P.pose(it);
    const fn = ART.ITEM[it.k];
    // shadow
    if (it.state === 'table' || it.state === 'floor') {
      const s = toScreen(c, it.x, it.y);
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(s[0], s[1], it.w * 0.55 * c.S, 0.02 * c.S, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.save();
    ctx.translate(c.ox + p.cx * c.S, c.oy - p.cy * c.S);
    ctx.rotate(-p.ang);
    ctx.scale(c.S, c.S);
    ctx.translate(0, it.nh / 2);
    if (it.eaten) ctx.scale(1, 1 - it.eaten);
    fn(ctx, it, rt);
    ctx.restore();
    // sleeping Zzz
    if (it.d.character && !it.woke && it.state === 'table') {
      const s = toScreen(c, it.x + (it.k === 'grandpa' ? 0.55 : 0.15), it.y + it.h + 0.05);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.font = 'bold ' + Math.round(0.07 * c.S) + 'px "Trebuchet MS", sans-serif';
      for (let i = 0; i < 3; i++) { const u = (rt * 0.5 + i / 3) % 1; ctx.globalAlpha = 1 - u; ctx.fillText('z', s[0] + u * 0.12 * c.S, s[1] - u * 0.25 * c.S); }
      ctx.globalAlpha = 1;
    }
  }

  function drawDog(c, w) {
    const d = S.fx.dog;
    withWorld(c, d.x, 0, 0, function () { ART.dog(ctx, d, gt); });
  }
  function drawFish(c, fs) {
    withWorld(c, fs.x, fs.y + 0.02, Math.sin(rt * 20) * 0.6, function () {
      ART.ell(ctx, 0, 0, 0.028, 0.017); ART.fillStroke(ctx, '#ff8a1f', ART.INK, 0.003);
      ctx.beginPath(); ctx.moveTo(-0.024, 0); ctx.lineTo(-0.045, -0.016); ctx.lineTo(-0.045, 0.016); ctx.closePath(); ART.fillStroke(ctx, '#ff8a1f', ART.INK, 0.003);
      ctx.fillStyle = '#111'; ART.ell(ctx, 0.014, -0.004, 0.004, 0.004); ctx.fill();
    });
  }

  function drawParticles(c) {
    const sc = c.S;
    for (const p of S.fx.parts) {
      const s = toScreen(c, p.x, p.y);
      if (p.kind === 'shard') {
        ctx.save(); ctx.translate(s[0], s[1]); ctx.rotate(p.a || 0);
        ctx.fillStyle = p.col; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1;
        const z = p.sz * sc;
        ctx.beginPath(); ctx.moveTo(-z, -z * 0.3); ctx.lineTo(z * 0.6, -z * 0.6); ctx.lineTo(z * 0.4, z * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'smoke') {
        ctx.fillStyle = 'rgba(80,80,80,' + Math.max(0, p.life / 1.6) * 0.45 + ')';
        ctx.beginPath(); ctx.arc(s[0], s[1], p.sz * sc, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillStyle = p.col; ctx.globalAlpha = p.kind === 'snow' ? Math.min(1, p.life) : 0.95;
        ctx.beginPath(); ctx.arc(s[0], s[1], Math.max(1.2, p.sz * sc), 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      }
    }
  }

  function drawHand(c, w) {
    const sc = c.S;
    if (S.phase === 'ready') {
      // ghost hand demonstrating the yank
      const u = ((rt - S.levelAt) % 1.6) / 1.6;
      const k = u < 0.25 ? 0 : Math.min(1, (u - 0.25) / 0.35);
      const e = k * k;
      const x = w.x1 + 0.06 + e * 1.0, y = w.top - 0.34 - e * 0.1;
      ctx.globalAlpha = u > 0.85 ? (1 - u) / 0.15 : Math.min(1, u * 6);
      withWorld(c, x, y, 0, function () { ART.hand(ctx, false); });
      ctx.globalAlpha = 1;
      // arrow
      const p = toScreen(c, w.x1 + 0.25, w.top - 0.12);
      ctx.save(); ctx.translate(p[0], p[1]);
      const bob = Math.sin(rt * 6) * 0.03 * sc;
      ctx.fillStyle = '#ffd43b'; ctx.strokeStyle = '#7a1420'; ctx.lineWidth = Math.max(2, 0.012 * sc);
      ctx.beginPath(); ctx.moveTo(bob, -0.04 * sc); ctx.lineTo(bob + 0.38 * sc, -0.04 * sc); ctx.lineTo(bob + 0.38 * sc, -0.11 * sc); ctx.lineTo(bob + 0.55 * sc, 0); ctx.lineTo(bob + 0.38 * sc, 0.11 * sc); ctx.lineTo(bob + 0.38 * sc, 0.04 * sc); ctx.lineTo(bob, 0.04 * sc); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.font = Math.round(0.17 * sc) + 'px Impact, "Arial Black", sans-serif'; ctx.textAlign = 'left';
      ctx.lineWidth = Math.max(3, 0.02 * sc); ctx.strokeText('YANK!', bob + 0.02 * sc, -0.16 * sc); ctx.fillText('YANK!', bob + 0.02 * sc, -0.16 * sc);
      ctx.restore();
      return;
    }
    const h = S.hand;
    if (!h) return;
    const sm = sampleAt(h, h.pc);
    const last = h.samples[h.samples.length - 1];
    const holding = h.held || h.pc < last.t;
    if (holding) { withWorld(c, sm.hx, sm.hy, -Math.min(0.6, sm.lift), function () { ART.hand(ctx, false); }); }
    else {
      const age = h.pc - h.relT;
      if (age < 0.6) { ctx.globalAlpha = 1 - age / 0.6; withWorld(c, last.hx + age * 0.4, last.hy, 0, function () { ART.hand(ctx, true); }); ctx.globalAlpha = 1; }
    }
  }

  function drawWords(c) {
    const sc = c.S;
    S.fx.words = S.fx.words.filter(function (wd) { return rt - wd.t < 1.3; });
    for (const wd of S.fx.words) {
      const age = rt - wd.t;
      const pop = age < 0.12 ? age / 0.12 * 1.25 : age < 0.22 ? 1.25 - (age - 0.12) / 0.1 * 0.25 : 1;
      const s = toScreen(c, wd.x, wd.y + age * 0.15);
      const size = Math.max(22, 0.2 * sc * wd.size) * pop;
      ctx.save(); ctx.translate(s[0], s[1]); ctx.rotate(wd.rot);
      ctx.globalAlpha = age > 1 ? (1.3 - age) / 0.3 : 1;
      ctx.font = Math.round(size) + 'px Impact, "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.18; ctx.strokeStyle = '#2a0d12'; ctx.strokeText(wd.text, 0, 0);
      ctx.fillStyle = wd.col; ctx.fillText(wd.text, 0, 0);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawBubbles(c) {
    const sc = c.S;
    S.fx.bubbles = S.fx.bubbles.filter(function (b) { return rt - b.t < b.dur; });
    for (const b of S.fx.bubbles) {
      const age = rt - b.t;
      const k = Math.min(1, age / 0.12);
      const s = toScreen(c, b.x, b.y);
      const fs = Math.max(13, 0.075 * sc);
      ctx.font = 'bold ' + Math.round(fs) + 'px "Trebuchet MS", sans-serif';
      const tw = ctx.measureText(b.text).width;
      const pw = tw + fs * 1.1, ph = fs * 1.7;
      ctx.save(); ctx.translate(s[0], s[1]); ctx.scale(k, k);
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#2a0d12'; ctx.lineWidth = 2.5;
      ART.rr(ctx, -pw / 2, -ph, pw, ph, ph / 2.4); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-fs * 0.3, -2); ctx.lineTo(-fs * 0.1, fs * 0.6); ctx.lineTo(fs * 0.25, -2); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-fs * 0.3, -1); ctx.lineTo(-fs * 0.1, fs * 0.6); ctx.lineTo(fs * 0.25, -1); ctx.stroke();
      ctx.fillStyle = '#b3202a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.text, 0, -ph / 2);
      ctx.restore();
    }
  }

  // ---------- buttons, share, levels ----------
  $('again').addEventListener('click', function () { AU.unlock(); retry(); });
  $('next').addEventListener('click', function () { AU.unlock(); if (S.result && S.result.stars > 0) nextLevel(); });
  $('mute').addEventListener('click', toggleMute);
  function toggleMute() { AU.unlock(); AU.setMuted(!AU.muted); $('mute').classList.toggle('off', AU.muted); }
  $('lvlbtn').addEventListener('click', function () {
    AU.unlock();
    const box = $('llist'); box.innerHTML = '';
    const n = Math.max(YY.LEVELS.length, Math.min(save.unlocked + 1, YY.LEVELS.length + 20));
    for (let i = 0; i < n; i++) {
      const L = levelAt(i);
      const b = document.createElement('button'); b.className = 'lrow';
      const st = save.best[L.encore ? 'e' + L.encore : String(i)] || 0;
      b.innerHTML = '<span></span><span class="st"></span>';
      b.firstChild.textContent = (i < YY.LEVELS.length ? (i + 1) + '. ' : '') + L.title;
      b.lastChild.textContent = '★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st);
      b.disabled = i > save.unlocked;
      b.addEventListener('click', function () { $('levels').hidden = true; loadLevel(i); });
      box.appendChild(b);
    }
    $('levels').hidden = false;
  });
  $('lclose').addEventListener('click', function () { $('levels').hidden = true; });

  function shareText() {
    const r = S.result;
    const worst = r.lines.slice().sort(function (a, b) { return b.cost - a.cost; })[0];
    let t = 'I yanked the tablecloth out from under "' + S.level.title + '" at ' + r.peak.toFixed(1) + ' m/s. ';
    t += r.total ? 'Damage: ' + money(r.total) + (worst ? ' (incl. ' + worst.label + ')' : '') + '. ' : 'Zero damage. Flawless. ';
    t += '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) + ' #YuleYank';
    if (/^https?:/.test(location.href)) t += '\n' + location.href.split('?')[0];
    return t;
  }
  function shareCard() {
    const Wc = 1080, Hc = 1350;
    const cv = document.createElement('canvas'); cv.width = Wc; cv.height = Hc;
    const g = cv.getContext('2d');
    g.fillStyle = '#1d4a33'; g.fillRect(0, 0, Wc, Hc);
    // scene crop
    const sw = canvas.width, sh = canvas.height;
    const ar = Wc / 720;
    let cw = sw, ch = sw / ar; if (ch > sh) { ch = sh; cw = sh * ar; }
    g.drawImage(canvas, (sw - cw) / 2, (sh - ch) / 2, cw, ch, 0, 110, Wc, 720);
    g.font = '86px Impact, "Arial Black", sans-serif'; g.textAlign = 'center'; g.fillStyle = '#fff';
    g.fillText('YULE', Wc / 2 - 120, 92); g.fillStyle = '#ffd43b'; g.fillText('YANK', Wc / 2 + 120, 92);
    const r = S.result;
    g.fillStyle = '#fffdf5'; g.fillRect(60, 860, Wc - 120, 440);
    g.fillStyle = '#d9a400'; g.font = '60px sans-serif'; g.fillText('★'.repeat(r.stars) + '☆'.repeat(3 - r.stars), Wc / 2, 935);
    g.fillStyle = r.stars >= 2 ? '#1f7a3f' : '#b3202a'; g.font = '58px Impact, "Arial Black", sans-serif'; g.fillText(TITLES[r.stars], Wc / 2, 1005);
    g.fillStyle = '#333'; g.font = 'bold 34px "Courier New", monospace';
    g.fillText(S.level.title.toUpperCase(), Wc / 2, 1055);
    const worst = r.lines.slice().sort(function (a, b) { return b.cost - a.cost; }).slice(0, 2);
    g.font = '28px "Courier New", monospace';
    worst.forEach(function (l, i) { g.fillText(l.label + '  ' + money(l.cost), Wc / 2, 1105 + i * 38); });
    g.fillStyle = '#b3202a'; g.font = 'bold 54px "Courier New", monospace';
    g.fillText('DAMAGE ' + money(r.total), Wc / 2, 1215 + (worst.length ? 0 : -40));
    g.fillStyle = '#555'; g.font = '30px "Courier New", monospace';
    g.fillText(r.peak.toFixed(1) + ' m/s · ' + P.rank(r.peak), Wc / 2, 1268);
    return cv;
  }
  function toast(t) { $('toast').textContent = t; }
  $('share').addEventListener('click', function () {
    if (!S.result) return;
    const text = shareText();
    const cv = shareCard();
    cv.toBlob(function (blob) {
      const file = blob && typeof File !== 'undefined' ? new File([blob], 'yule-yank.png', { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], text: text, title: 'Yule Yank' }).catch(function () { /* cancelled */ });
        return;
      }
      if (navigator.share) { navigator.share({ text: text, title: 'Yule Yank' }).catch(function () { /* cancelled */ }); return; }
      // desktop fallback: save the card and copy the brag
      if (blob) {
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'yule-yank-damage.png';
        document.body.appendChild(a); a.click(); a.remove();
      }
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('Picture saved + brag copied. Go ruin a group chat.'); }, function () { toast('Picture saved.'); });
      else toast('Picture saved.');
    });
  });

  window.__S = S;
  // ---------- loop ----------
  let lastFrame = 0;
  function frame(ts) {
    const now = nowReal();
    const dt = Math.min(0.05, Math.max(0, now - (lastFrame || now)));
    lastFrame = now; rt = now;
    update(dt);
    animReceipt();
    render();
    requestAnimationFrame(frame);
  }

  loadLevel(Math.max(0, Math.min((parseInt(params.get('level'), 10) || 1) - 1, 99)), true);
  if (!CAPTURE) requestAnimationFrame(frame);
  else {
    rt = 0;
    AU.startLog(function () { return rt; });
    window.__cap = {
      advance: function (dt, steps) {
        steps = steps || 1;
        for (let i = 0; i < steps; i++) { rt += dt / steps; update(dt / steps); }
        animReceipt(); render();
        return { phase: S.phase, t: rt, v: S.world.cloth.v, li: S.li };
      },
      level: function (i) { loadLevel(i, true); },
      state: function () { return { phase: S.phase, li: S.li, result: S.result ? { stars: S.result.stars, total: S.result.total, peak: S.result.peak } : null }; },
      audio: function (dur) { return AU.renderLog(dur); },
      shareText: function () { return S.result ? shareText() : ''; }
    };
    render();
  }
})();
