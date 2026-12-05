/* Yule Yank: the tablecloth physics. No rendering here, so it also runs in Node for tuning.
   World: metres, y up, floor at y = 0, table top at TOP. The cloth is pulled to the right. */
(function (root) {
  'use strict';
  const G = 9.8;
  const TOP = 0.78;
  const HALF_PI = Math.PI / 2;

  function hash(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  function createWorld(level, DEFS) {
    const x0 = 1.25, x1 = x0 + level.len;
    const w = {
      t: 0, top: TOP, x0, x1,
      viewL: 0, viewR: x1 + 1.6, ceil: 2.05,
      cloth: { s: 0, v: 0, vs: 0, drape: 0.24, lift: 0, off: false, offT: 0, peak: 0, startT: -1 },
      items: [], events: [], sonic: false, fires: [], puddles: []
    };
    level.items.forEach(function (spec, i) {
      const d = DEFS[spec.k];
      w.ceil = Math.max(w.ceil, TOP + d.h + 0.32);
      w.items.push({
        id: i, k: spec.k, d: d, nw: d.w, nh: d.h, w: d.w, h: d.h,
        x: x0 + spec.x, y: TOP, vx: 0, vy: 0, phi: 0, om: 0, rest: 0,
        state: 'table', wasOn: true, toppling: false, toppled: false, spilled: false, fire: false,
        cx: 0, cy: 0, ang: 0, x00: x0 + spec.x, moved: 0, bounces: 0, tAir: 0, landT: -1, eaten: 0
      });
    });
    return w;
  }

  function clothLeft(w) { return w.x0 + Math.max(0, w.cloth.s - w.cloth.drape); }

  function emit(w, type, it, extra) {
    const e = { type: type, t: w.t, it: it || null };
    if (extra) for (const k in extra) e[k] = extra[k];
    w.events.push(e);
  }

  // Centre and angle of an item in any state.
  function pose(it) {
    if (it.state === 'air') return { cx: it.cx, cy: it.cy, ang: it.ang };
    const s = it.phi >= 0 ? 1 : -1;
    const px = it.x - s * it.w / 2;
    const lx = s * it.w / 2, ly = it.h / 2;
    const c = Math.cos(it.phi), sn = Math.sin(it.phi);
    return { cx: px + lx * c - ly * sn, cy: it.y + lx * sn + ly * c, ang: it.rest + it.phi };
  }

  function extents(it, ang) {
    const c = Math.abs(Math.cos(ang)), s = Math.abs(Math.sin(ang));
    return { hx: it.nw / 2 * c + it.nh / 2 * s, hy: it.nw / 2 * s + it.nh / 2 * c };
  }

  function toAir(w, it, vy, om) {
    const p = pose(it);
    it.state = 'air';
    it.cx = p.cx; it.cy = p.cy; it.ang = p.ang;
    it.vy = vy || 0;
    it.om = om !== undefined ? om : -it.vx / Math.max(0.18, it.h) * 0.7;
    it.phi = 0; it.toppling = false; it.tAir = 0;
  }

  function breakItem(w, it, x, y, v) {
    it.state = 'broken';
    it.vx = 0; it.vy = 0;
    it.bx = x; it.by = y;
    if (it.d.liquid) {
      const onT = x > w.x0 && x < w.x1 && y >= w.top - 0.03;
      w.puddles.push({ x: x, y: onT ? w.top : 0, r: Math.min(0.5, 0.12 + it.nw * 0.8), c: it.d.liquid, t: w.t, onTable: onT });
    }
    emit(w, 'break', it, { x: x, y: y, v: v || 2 });
  }

  function finishTopple(w, it) {
    const s = it.phi >= 0 ? 1 : -1;
    const kind = it.d.topple || 'lie';
    if (kind === 'break') {
      const p = pose(it);
      breakItem(w, it, p.cx, w.top, 2);
      return;
    }
    const pivot = it.x - s * it.w / 2;
    const oh = it.h;
    it.rest += s * HALF_PI;
    it.x = pivot - s * oh / 2;
    const tw = it.w; it.w = it.h; it.h = tw;
    it.phi = 0; it.om = 0; it.toppling = false; it.toppled = true;
    if (kind === 'spill') {
      it.spilled = true;
      w.puddles.push({ x: it.x - s * 0.15, y: w.top, r: 0.22, c: it.d.liquid, t: w.t, onTable: true });
      emit(w, 'spill', it);
    } else if (kind === 'fire') {
      it.fire = true;
      w.fires.push({ x: it.x - s * it.w / 2, t: w.t, it: it });
      emit(w, 'fire', it);
    } else {
      emit(w, kind === 'crash' ? 'crash' : 'topple', it);
    }
  }

  function tilt(w, it, a, dt) {
    if (it.d.noTip) return;
    const W = it.w, H = it.h, k2 = (W * W + H * H) / 3;
    if (it.phi === 0 && it.om === 0) {
      if (a * H > G * W * 1.02) it.phi = 1e-7;
      else if (-a * H > G * W * 1.02) it.phi = -1e-7;
      else return;
    }
    const s = it.phi >= 0 ? 1 : -1;
    const ps = Math.abs(it.phi);
    const xc = W / 2 * Math.cos(ps) - H / 2 * Math.sin(ps);
    const yc = W / 2 * Math.sin(ps) + H / 2 * Math.cos(ps);
    const acc = (s * a * yc - G * xc) / k2;
    let pom = s * it.om + acc * dt;
    let pn = ps + pom * dt;
    if (pn <= 0) {
      if (pom < -0.6) emit(w, 'wobble', it, { v: -pom });
      it.phi = 0; it.om = 0;
      return;
    }
    it.phi = s * pn; it.om = s * pom;
    if (!it.toppling && pn > Math.atan2(W, H)) { it.toppling = true; emit(w, 'tipping', it); }
    if (pn >= HALF_PI) finishTopple(w, it);
  }

  function stepTable(w, it, dt, left) {
    const c = w.cloth;
    const on = !c.off && left < it.x;
    let a = 0;
    if (on) {
      const am = (it.d.muC || 0.45) * G;
      a = clamp((c.v - it.vx) / dt, -am, am);
    } else if (it.vx !== 0) {
      const am = (it.d.muT || 0.3) * G;
      a = -Math.sign(it.vx) * Math.min(am, Math.abs(it.vx) / dt);
    }
    if (it.wasOn && !on) {
      it.wasOn = false;
      const rel = c.v - it.vx;
      if (c.lift > 0.12 && rel > 1.2) {
        const r = hash(it.id + 3) - 0.5;
        it.vx += rel * 0.1;
        toAir(w, it, rel * c.lift * 0.55, r * 14 * c.lift);
        emit(w, 'launch', it, { v: rel * c.lift });
        return;
      }
    } else if (on) it.wasOn = true;
    it.vx += a * dt;
    it.x += it.vx * dt;
    const m = Math.abs(it.x - it.x00);
    if (m > it.moved) it.moved = m;
    if (it.d.character && !it.woke && it.moved > (it.d.wake || 0.06)) { it.woke = true; emit(w, 'woke', it); }
    if (it.toppling) tilt(w, it, 0, dt); else tilt(w, it, a, dt);
    if (it.state !== 'table') return;
    if (it.x > w.x1 || it.x < w.x0) {
      toAir(w, it);
      emit(w, 'falloff', it);
    }
  }

  function stepAir(w, it, dt) {
    const prevBottom = it.cy - extents(it, it.ang).hy;
    it.vy -= G * dt;
    it.cx += it.vx * dt;
    it.cy += it.vy * dt;
    it.ang += it.om * dt;
    it.tAir += dt;
    const e = extents(it, it.ang);
    const sp = Math.hypot(it.vx, it.vy);
    if (it.cx + e.hx > w.viewR) {
      it.cx = w.viewR - e.hx; it.vx = -Math.abs(it.vx) * 0.35;
      if (it.d.fragile && sp > 3) { breakItem(w, it, it.cx, it.cy, sp); return; }
      emit(w, 'wall', it, { v: sp });
    }
    if (it.cx - e.hx < w.viewL) { it.cx = w.viewL + e.hx; it.vx = Math.abs(it.vx) * 0.35; emit(w, 'wall', it, { v: sp }); }
    if (it.cy + e.hy > w.ceil) {
      it.cy = w.ceil - e.hy; it.vy = -Math.abs(it.vy) * 0.3;
      if (it.d.fragile && sp > 3) { breakItem(w, it, it.cx, it.cy, sp); return; }
      emit(w, 'ceiling', it, { v: sp });
    }
    const overTable = it.cx > w.x0 && it.cx < w.x1 && prevBottom >= w.top - 0.02;
    const ground = overTable ? w.top : 0;
    if (it.cy - e.hy <= ground && it.vy <= 0) land(w, it, ground, -it.vy, e);
  }

  function land(w, it, ground, vimp, e) {
    if (it.d.fragile && vimp > (ground > 0 ? 1.7 : 1.1)) { breakItem(w, it, it.cx, ground, vimp); return; }
    if (vimp > 2.4 && it.bounces < 1 && !it.d.character) {
      it.bounces++;
      it.cy = ground + e.hy;
      it.vy = vimp * 0.3; it.vx *= 0.6; it.om *= 0.5;
      emit(w, 'thud', it, { v: vimp, ground: ground });
      return;
    }
    const q = Math.round(it.ang / HALF_PI);
    it.rest = q * HALF_PI;
    const odd = Math.abs(q) % 2 === 1;
    it.w = odd ? it.nh : it.nw; it.h = odd ? it.nw : it.nh;
    it.x = it.cx; it.y = ground; it.phi = 0; it.om = 0; it.vy = 0;
    it.vx *= 0.55;
    it.toppled = it.toppled || q !== 0;
    it.landT = w.t;
    it.state = ground > 0 ? 'table' : 'floor';
    it.wasOn = false;
    if (ground > 0 && it.x > w.x1 - 0.01) it.x = w.x1 - 0.01;
    emit(w, 'land', it, { v: vimp, ground: ground, upside: Math.abs(q) % 4 === 2 });
    if (ground > 0 && q !== 0 && it.d.topple === 'fire') { it.fire = true; w.fires.push({ x: it.x, t: w.t, it: it }); emit(w, 'fire', it); }
    if (ground > 0 && q !== 0 && it.d.topple === 'spill') { it.spilled = true; w.puddles.push({ x: it.x, y: w.top, r: 0.2, c: it.d.liquid, t: w.t, onTable: true }); emit(w, 'spill', it); }
  }

  function stepFloor(w, it, dt) {
    if (it.vx !== 0) {
      const am = 0.55 * G;
      it.vx -= Math.sign(it.vx) * Math.min(am * dt, Math.abs(it.vx));
      it.x += it.vx * dt;
    }
    if (it.x + it.w / 2 > w.viewR) { it.x = w.viewR - it.w / 2; it.vx = 0; }
  }

  // Move the cloth to position sNew over dt, with the given lift (0..1), then step everything.
  function step(w, dt, sNew, lift) {
    const c = w.cloth;
    if (!c.off) {
      const v = (sNew - c.s) / dt;
      c.v = v; c.s = sNew; c.lift = lift || 0;
      c.vs += (v - c.vs) * Math.min(1, dt / 0.035);
      if (v > 0.05 && c.startT < 0) c.startT = w.t;
      const left = clothLeft(w);
      if (c.vs > c.peak && left < w.x1) c.peak = c.vs;
      if (!w.sonic && c.vs > 34 && left < w.x1) { w.sonic = true; emit(w, 'sonic', null, { v: c.vs }); }
      if (left >= w.x1) { c.off = true; c.offT = w.t; c.v = v; emit(w, 'clothOff', null, { v: v }); }
    }
    const left = clothLeft(w);
    for (let i = 0; i < w.items.length; i++) {
      const it = w.items[i];
      if (it.state === 'table') stepTable(w, it, dt, left);
      else if (it.state === 'air') stepAir(w, it, dt);
      else if (it.state === 'floor') stepFloor(w, it, dt);
    }
    w.t += dt;
  }

  function settled(w) {
    if (!w.cloth.off) return false;
    for (const it of w.items) {
      if (it.state === 'air') return false;
      if ((it.state === 'table' || it.state === 'floor') && (Math.abs(it.vx) > 0.01 || it.phi !== 0 || it.om !== 0)) return false;
    }
    return true;
  }

  function outcome(it) {
    if (it.state === 'broken') return 'broken';
    if (it.state === 'floor' || it.state === 'air' || it.state === 'gone') return 'floor';
    if (it.fire) return 'fire';
    if (it.spilled) return 'spilled';
    if (it.toppled && it.d.topple === 'crash') return 'toppled';
    if (it.d.character && it.woke) return 'woke';
    return 'ok';
  }

  // Receipt lines and score for a finished world.
  function assess(w) {
    const lines = [];
    let total = 0, maxTotal = 0;
    for (const it of w.items) {
      const costs = it.d.cost;
      let worst = 0;
      for (const k in costs) worst = Math.max(worst, costs[k][0]);
      maxTotal += worst;
      const o = outcome(it);
      const c = costs[o] || (o === 'floor' ? costs.broken : null) || (o === 'broken' ? costs.floor : null);
      if (o !== 'ok' && c) { lines.push({ label: c[1], cost: c[0], k: it.k, o: o }); total += c[0]; }
    }
    if (w.sonic) { lines.push({ label: 'Window (sonic boom)', cost: 400, k: 'window', o: 'sonic' }); total += 400; }
    const lost = maxTotal ? Math.min(1, total / maxTotal) : 0;
    let stars = 0;
    if (lines.length === 0) stars = 3;
    else if (lost <= 0.2) stars = 2;
    else if (lost <= 0.45) stars = 1;
    return { lines: lines, total: total, stars: stars, lost: lost, peak: w.cloth.peak };
  }

  function rank(v) {
    if (v >= 38) return 'SONIC YANK';
    if (v >= 26) return 'Speed of Plaid';
    if (v >= 17) return 'Tablecloth Wizard';
    if (v >= 11) return 'Party Magician';
    if (v >= 7) return 'Brave Cousin';
    if (v >= 4) return 'Nervous Nephew';
    if (v >= 2) return 'Sleepy Uncle';
    return 'Literal Sloth';
  }

  root.YY = root.YY || {};
  root.YY.physics = { G: G, TOP: TOP, createWorld: createWorld, step: step, pose: pose, extents: extents,
    clothLeft: clothLeft, settled: settled, assess: assess, outcome: outcome, rank: rank };
})(typeof window !== 'undefined' ? window : globalThis);
