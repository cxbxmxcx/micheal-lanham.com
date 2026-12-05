/* Yule Yank: every sound is synthesised with Web Audio. No sample files.
   Each voice takes (ctx, out, t, opts, rnd) so the same code plays live and renders offline for the video. */
(function (root) {
  'use strict';
  const noiseCache = new WeakMap();
  function noise(ctx) {
    let b = noiseCache.get(ctx);
    if (!b) {
      b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = b.getChannelData(0);
      let s = 7;
      for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
      noiseCache.set(ctx, b);
    }
    return b;
  }
  function env(g, t, a, peak, d, sustain, r) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sustain || 0.0001), t + a + d);
    if (r) g.gain.exponentialRampToValueAtTime(0.0001, t + a + d + r);
  }
  function nz(ctx, out, t, dur, type, f0, f1, q, peak, a, offset) {
    const s = ctx.createBufferSource(); s.buffer = noise(ctx);
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q || 1;
    f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); env(g, t, a || 0.005, peak, dur);
    s.connect(f); f.connect(g); g.connect(out);
    s.start(t, offset || 0); s.stop(t + dur + 0.05);
  }
  function tone(ctx, out, t, dur, type, f0, f1, peak, a) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); env(g, t, a || 0.005, peak, dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
    return o;
  }
  function formant(ctx, out, t, dur, f0, f1, formants, peak, vib) {
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur);
    if (vib) {
      const l = ctx.createOscillator(); l.frequency.value = vib[0];
      const lg = ctx.createGain(); lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05);
    }
    const g = ctx.createGain(); env(g, t, 0.03, peak, dur * 0.7, peak * 0.6, dur * 0.3);
    formants.forEach(function (F) {
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = F[0]; f.Q.value = F[1];
      const fg = ctx.createGain(); fg.gain.value = F[2];
      o.connect(f); f.connect(fg); fg.connect(g);
    });
    g.connect(out); o.start(t); o.stop(t + dur + 0.05);
  }

  const V = {};
  V.whoosh = function (ctx, out, t, o) {
    const p = Math.min(1, (o.v || 8) / 20);
    nz(ctx, out, t, 0.45, 'bandpass', 400, 4000 + p * 3000, 1.2, 0.5 + p * 0.5, 0.04);
    nz(ctx, out, t + 0.05, 0.35, 'bandpass', 2500, 900, 2, 0.25);
  };
  V.slowmo = function (ctx, out, t) {
    tone(ctx, out, t, 0.9, 'sine', 180, 45, 0.5, 0.02);
    nz(ctx, out, t, 0.9, 'lowpass', 800, 120, 1, 0.25, 0.05);
  };
  V.shatter = function (ctx, out, t, o, rnd) {
    const big = o.big ? 1.5 : 1;
    nz(ctx, out, t, 0.25 * big, 'highpass', 3000, 0, 0.7, 0.55, 0.002);
    for (let i = 0; i < 9 * big; i++) {
      const tt = t + rnd() * 0.35 * big;
      tone(ctx, out, tt, 0.06 + rnd() * 0.12, 'sine', 2500 + rnd() * 5000, 0, 0.08 + rnd() * 0.08, 0.001);
      nz(ctx, out, tt, 0.04, 'bandpass', 3000 + rnd() * 5000, 0, 6, 0.25, 0.001);
    }
  };
  V.clink = function (ctx, out, t, o, rnd) {
    tone(ctx, out, t, 0.25, 'sine', 2800 + rnd() * 900, 0, 0.12, 0.001);
    tone(ctx, out, t, 0.18, 'sine', 5200 + rnd() * 900, 0, 0.06, 0.001);
  };
  V.thud = function (ctx, out, t, o) {
    const w = o.w || 1;
    tone(ctx, out, t, 0.3 * w, 'sine', 120, 38, 0.9, 0.003);
    nz(ctx, out, t, 0.18, 'lowpass', 600, 150, 1, 0.5, 0.002);
  };
  V.splash = function (ctx, out, t, o, rnd) {
    nz(ctx, out, t, 0.5, 'lowpass', 2600, 300, 1, 0.5, 0.01);
    for (let i = 0; i < 6; i++) tone(ctx, out, t + 0.05 + rnd() * 0.3, 0.06, 'sine', 300 + rnd() * 500, 900 + rnd() * 600, 0.1, 0.005);
  };
  V.splat = function (ctx, out, t) {
    nz(ctx, out, t, 0.22, 'lowpass', 900, 200, 2, 0.8, 0.003);
    tone(ctx, out, t, 0.12, 'sine', 160, 70, 0.4, 0.002);
  };
  V.meow = function (ctx, out, t, o) {
    const angry = o.angry;
    const o1 = ctx.createOscillator(); o1.type = 'sawtooth';
    const dur = angry ? 0.7 : 0.45;
    o1.frequency.setValueAtTime(angry ? 520 : 620, t);
    o1.frequency.linearRampToValueAtTime(angry ? 950 : 880, t + dur * 0.35);
    o1.frequency.linearRampToValueAtTime(angry ? 420 : 560, t + dur);
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3;
    f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(2200, t + dur * 0.4); f.frequency.linearRampToValueAtTime(800, t + dur);
    const g = ctx.createGain(); env(g, t, 0.04, 0.5, dur * 0.6, 0.2, dur * 0.4);
    o1.connect(f); f.connect(g); g.connect(out); o1.start(t); o1.stop(t + dur + 0.1);
    if (angry) nz(ctx, out, t + dur, 0.4, 'highpass', 3000, 0, 0.5, 0.25, 0.05);
  };
  V.grunt = function (ctx, out, t, o) {
    formant(ctx, out, t, 0.35, 105, o.up ? 170 : 85, [[500, 6, 1], [900, 8, 0.6], [2400, 10, 0.2]], 0.7, [7, 6]);
  };
  V.snore = function (ctx, out, t) {
    formant(ctx, out, t, 0.8, 70, 60, [[400, 3, 1], [700, 4, 0.5]], 0.18);
    nz(ctx, out, t, 0.8, 'bandpass', 500, 300, 3, 0.12, 0.3);
  };
  V.bark = function (ctx, out, t) {
    for (let i = 0; i < 2; i++) {
      formant(ctx, out, t + i * 0.18, 0.1, 380, 260, [[800, 3, 1], [1600, 4, 0.5]], 0.7);
      nz(ctx, out, t + i * 0.18, 0.08, 'bandpass', 1200, 600, 2, 0.3);
    }
  };
  V.munch = function (ctx, out, t, o, rnd) {
    for (let i = 0; i < 5; i++) nz(ctx, out, t + i * 0.11 + rnd() * 0.03, 0.05, 'bandpass', 900 + rnd() * 900, 0, 2, 0.35, 0.003);
  };
  V.gasp = function (ctx, out, t) {
    [0, 1, 2, 3].forEach(function (i) {
      formant(ctx, out, t + i * 0.02, 1.0, 180 + i * 47, 150 + i * 40, [[480, 5, 1], [850, 6, 0.6], [2600, 8, 0.15]], 0.16, [5 + i, 4]);
    });
    nz(ctx, out, t, 0.4, 'bandpass', 1800, 900, 1, 0.12, 0.05);
  };
  V.applause = function (ctx, out, t, o, rnd) {
    const n = o.n || 50;
    for (let i = 0; i < n; i++) nz(ctx, out, t + rnd() * 2.0, 0.03, 'bandpass', 1200 + rnd() * 2200, 0, 1.4, 0.18 + rnd() * 0.2, 0.001);
    formant(ctx, out, t, 1.2, 220, 260, [[600, 4, 1], [1000, 5, 0.6]], 0.1, [6, 8]);
  };
  V.sadTrombone = function (ctx, out, t) {
    const notes = [[311, 0.32], [294, 0.32], [277, 0.32], [262, 1.1]];
    let tt = t;
    notes.forEach(function (n, i) {
      const o1 = ctx.createOscillator(); o1.type = 'sawtooth'; o1.frequency.setValueAtTime(n[0], tt);
      if (i === 3) {
        const l = ctx.createOscillator(); l.frequency.value = 6; const lg = ctx.createGain(); lg.gain.value = 9;
        l.connect(lg); lg.connect(o1.frequency); l.start(tt + 0.2); l.stop(tt + n[1] + 0.1);
      }
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 6;
      f.frequency.setValueAtTime(400, tt); f.frequency.linearRampToValueAtTime(1500, tt + 0.12); f.frequency.linearRampToValueAtTime(600, tt + n[1]);
      const g = ctx.createGain(); env(g, tt, 0.03, 0.35, n[1] * 0.8, 0.12, n[1] * 0.2);
      o1.connect(f); f.connect(g); g.connect(out); o1.start(tt); o1.stop(tt + n[1] + 0.1);
      tt += n[1];
    });
  };
  V.fanfare = function (ctx, out, t) {
    const n = [523, 659, 784, 1047];
    n.forEach(function (f, i) {
      tone(ctx, out, t + i * 0.11, i === 3 ? 0.7 : 0.18, 'square', f, 0, 0.12, 0.005);
      tone(ctx, out, t + i * 0.11, i === 3 ? 0.7 : 0.18, 'triangle', f * 2, 0, 0.1, 0.005);
    });
    V.sparkle(ctx, out, t + 0.45, {}, mulberry(3));
  };
  V.sparkle = function (ctx, out, t, o, rnd) {
    for (let i = 0; i < 10; i++) tone(ctx, out, t + i * 0.05, 0.25, 'sine', 1800 + rnd() * 2600, 0, 0.06, 0.002);
  };
  V.ching = function (ctx, out, t) {
    nz(ctx, out, t, 0.08, 'bandpass', 4000, 0, 2, 0.3, 0.001);
    tone(ctx, out, t + 0.03, 0.6, 'sine', 2093, 0, 0.18, 0.002);
    tone(ctx, out, t + 0.03, 0.5, 'sine', 3136, 0, 0.12, 0.002);
  };
  V.tick = function (ctx, out, t) {
    nz(ctx, out, t, 0.03, 'bandpass', 2500, 0, 3, 0.3, 0.001);
    tone(ctx, out, t, 0.04, 'square', 1200, 0, 0.04, 0.001);
  };
  V.sonic = function (ctx, out, t, o, rnd) {
    tone(ctx, out, t, 1.4, 'sine', 70, 25, 1.0, 0.002);
    nz(ctx, out, t, 1.2, 'lowpass', 3000, 80, 0.7, 0.9, 0.002);
    V.shatter(ctx, out, t + 0.05, { big: true }, rnd);
  };
  V.fire = function (ctx, out, t) {
    nz(ctx, out, t, 0.7, 'lowpass', 300, 1500, 1, 0.6, 0.05);
    nz(ctx, out, t, 0.5, 'bandpass', 600, 200, 1, 0.3, 0.02);
  };
  V.pop = function (ctx, out, t) { tone(ctx, out, t, 0.08, 'sine', 600, 1200, 0.2, 0.002); };
  V.grab = function (ctx, out, t) { nz(ctx, out, t, 0.08, 'bandpass', 1500, 2500, 2, 0.25, 0.002); };
  V.wobble = function (ctx, out, t, o, rnd) { tone(ctx, out, t, 0.12, 'sine', 3000 + rnd() * 600, 0, 0.06, 0.001); };

  // Music box "Deck the Halls" (traditional, public domain). [midi, beats]
  const DECK = (function () {
    const a = [[67, 1.5], [65, 0.5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1],
      [62, 0.5], [64, 0.5], [65, 0.5], [62, 0.5], [64, 1.5], [62, 0.5], [60, 1], [59, 1], [60, 2]];
    const b = [[62, 1.5], [64, 0.5], [65, 1], [62, 1], [64, 1.5], [65, 0.5], [67, 1], [62, 1],
      [64, 0.5], [66, 0.5], [67, 1], [69, 0.5], [71, 0.5], [72, 1], [71, 1], [69, 1], [67, 2]];
    const c = [[67, 1.5], [65, 0.5], [64, 1], [62, 1], [60, 1], [62, 1], [64, 1], [60, 1],
      [69, 0.5], [69, 0.5], [69, 0.5], [67, 0.5], [65, 1.5], [64, 0.5], [62, 1], [62, 1], [60, 2]];
    return a.concat(a, b, c);
  })();
  const BEAT = 0.3;
  const SONG_LEN = DECK.reduce(function (s, n) { return s + n[1]; }, 0) * BEAT;
  function musicNote(ctx, out, t, midi, dur) {
    const f = 440 * Math.pow(2, (midi - 69) / 12);
    tone(ctx, out, t, Math.min(1.2, dur + 0.6), 'sine', f, 0, 0.07, 0.003);
    tone(ctx, out, t, 0.4, 'sine', f * 2, 0, 0.025, 0.002);
    tone(ctx, out, t, 0.25, 'triangle', f * 4.01, 0, 0.012, 0.001);
  }
  function scheduleSong(ctx, out, t0, tEnd, fromT) {
    // schedule notes whose time falls in [fromT, tEnd); song loops from t0
    let loopStart = t0 + Math.floor(Math.max(0, fromT - t0) / SONG_LEN) * SONG_LEN;
    while (loopStart < tEnd) {
      let tt = loopStart;
      for (let i = 0; i < DECK.length; i++) {
        const n = DECK[i];
        if (tt >= fromT && tt < tEnd) musicNote(ctx, out, tt, n[0], n[1] * BEAT);
        tt += n[1] * BEAT;
      }
      loopStart += SONG_LEN;
    }
  }

  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- live engine ----------
  const A = {
    ctx: null, master: null, sfx: null, mus: null, muted: false, musicOn: true, log: null, clock: null,
    musicT0: 0, musicScheduledTo: 0, seed: 1,
    unlock: function () {
      if (A.log) return;
      if (!A.ctx) {
        const AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return;
        A.ctx = new AC();
        A.master = A.ctx.createGain(); A.master.gain.value = A.muted ? 0 : 0.8;
        const comp = A.ctx.createDynamicsCompressor();
        A.master.connect(comp); comp.connect(A.ctx.destination);
        A.sfx = A.ctx.createGain(); A.sfx.connect(A.master);
        A.mus = A.ctx.createGain(); A.mus.gain.value = 0.55; A.mus.connect(A.master);
        A.musicT0 = A.ctx.currentTime + 0.3; A.musicScheduledTo = A.musicT0;
        setInterval(A.pumpMusic, 200);
      }
      if (A.ctx.state === 'suspended') A.ctx.resume();
    },
    pumpMusic: function () {
      if (!A.ctx || !A.musicOn) return;
      const now = A.ctx.currentTime;
      if (A.musicScheduledTo < now) A.musicScheduledTo = now;
      const to = now + 1.0;
      if (to > A.musicScheduledTo) { scheduleSong(A.ctx, A.mus, A.musicT0, to, A.musicScheduledTo); A.musicScheduledTo = to; }
    },
    play: function (name, opts, delay) {
      opts = opts || {};
      if (A.log) { A.log.push({ t: A.clock() + (delay || 0), name: name, opts: opts }); return; }
      if (!A.ctx || A.muted || !V[name]) return;
      A.seed++;
      V[name](A.ctx, A.sfx, A.ctx.currentTime + 0.005 + (delay || 0), opts, mulberry(A.seed * 9973));
    },
    setMuted: function (m) {
      A.muted = m;
      if (A.master) A.master.gain.setTargetAtTime(m ? 0 : 0.8, A.ctx.currentTime, 0.02);
    },
    // capture mode: log instead of playing; render later with OfflineAudioContext
    startLog: function (clock) { A.log = []; A.clock = clock; },
    renderLog: function (duration) {
      const sr = 48000;
      const OAC = root.OfflineAudioContext || root.webkitOfflineAudioContext;
      const ctx = new OAC(2, Math.ceil(sr * duration), sr);
      const master = ctx.createGain(); master.gain.value = 0.8;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp); comp.connect(ctx.destination);
      const mus = ctx.createGain(); mus.gain.value = 0.55; mus.connect(master);
      scheduleSong(ctx, mus, 0.2, duration, 0);
      let seed = 1;
      A.log.forEach(function (e) { if (V[e.name] && e.t < duration) { seed++; V[e.name](ctx, master, Math.max(0, e.t), e.opts, mulberry(seed * 9973)); } });
      return ctx.startRendering().then(function (buf) {
        // 16-bit stereo WAV, base64
        const n = buf.length, ch = 2;
        const dv = new DataView(new ArrayBuffer(44 + n * ch * 2));
        function str(o, s) { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); }
        str(0, 'RIFF'); dv.setUint32(4, 36 + n * ch * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
        dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, ch, true); dv.setUint32(24, sr, true);
        dv.setUint32(28, sr * ch * 2, true); dv.setUint16(32, ch * 2, true); dv.setUint16(34, 16, true); str(36, 'data'); dv.setUint32(40, n * ch * 2, true);
        const L = buf.getChannelData(0), R = buf.getChannelData(1);
        let o = 44;
        for (let i = 0; i < n; i++) {
          dv.setInt16(o, Math.max(-1, Math.min(1, L[i])) * 32767, true); o += 2;
          dv.setInt16(o, Math.max(-1, Math.min(1, R[i])) * 32767, true); o += 2;
        }
        const bytes = new Uint8Array(dv.buffer);
        let bin = '';
        for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
        return btoa(bin);
      });
    }
  };

  root.YY = root.YY || {};
  root.YY.audio = A;
})(window);
