/* Yule Yank: everything is drawn here with canvas paths. No image files.
   Item art is drawn in metres with the origin at the item's bottom centre and y pointing down. */
(function (root) {
  'use strict';

  function rr(c, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function ell(c, x, y, rx, ry) { c.beginPath(); c.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2); }
  function fillStroke(c, f, s, lw) { if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw || 0.006; c.stroke(); } }
  const INK = '#3a2418';

  // ---------- items ----------
  const ITEM = {};

  ITEM.milk = function (c) {
    c.beginPath(); c.moveTo(-0.031, 0); c.lineTo(-0.038, -0.15); c.lineTo(0.038, -0.15); c.lineTo(0.031, 0); c.closePath();
    fillStroke(c, 'rgba(220,240,255,0.35)');
    c.beginPath(); c.moveTo(-0.029, -0.006); c.lineTo(-0.035, -0.12); c.lineTo(0.035, -0.12); c.lineTo(0.029, -0.006); c.closePath();
    fillStroke(c, '#fbfcff');
    c.beginPath(); c.moveTo(-0.031, 0); c.lineTo(-0.038, -0.15); c.lineTo(0.038, -0.15); c.lineTo(0.031, 0); c.closePath();
    fillStroke(c, null, '#6d8fa8', 0.005);
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-0.026, -0.13, 0.008, 0.1);
  };

  function plateSide(c, w, rim) {
    rr(c, -w / 2, -0.018, w, 0.018, 0.009); fillStroke(c, '#fbfaf5', INK, 0.005);
    c.fillStyle = rim || '#2f6fb3'; c.fillRect(-w / 2 + 0.012, -0.016, w - 0.024, 0.004);
    rr(c, -w * 0.22, -0.004, w * 0.44, 0.006, 0.003); fillStroke(c, '#e9e6dc');
  }

  ITEM.cookies = function (c) {
    plateSide(c, 0.26, '#c62e2e');
    const cookie = function (x, y, a) {
      c.save(); c.translate(x, y); c.rotate(a);
      rr(c, -0.055, -0.016, 0.11, 0.016, 0.008); fillStroke(c, '#c9894a', INK, 0.004);
      c.fillStyle = '#4a2a14'; [-0.03, 0, 0.028].forEach(function (dx, i) { ell(c, dx, -0.008 - (i % 2) * 0.003, 0.007, 0.004); c.fill(); });
      c.restore();
    };
    cookie(-0.04, -0.018, 0); cookie(0.05, -0.018, 0); cookie(0.0, -0.034, -0.08);
  };

  ITEM.plate = function (c) {
    plateSide(c, 0.27, '#2f6fb3');
    ell(c, -0.05, -0.03, 0.06, 0.026); fillStroke(c, '#e8a2a0', INK, 0.004);
    ell(c, 0.055, -0.026, 0.045, 0.02); fillStroke(c, '#fff8e6', INK, 0.004);
    c.fillStyle = '#4caf50';
    [[0.0, -0.02], [0.015, -0.024], [0.008, -0.03], [-0.01, -0.024]].forEach(function (p) { ell(c, p[0], p[1], 0.009, 0.008); c.fill(); });
  };

  ITEM.wine = function (c, it) {
    ell(c, 0, -0.004, 0.034, 0.005); fillStroke(c, 'rgba(220,240,255,0.5)', '#6d8fa8', 0.004);
    c.fillStyle = 'rgba(200,225,245,0.9)'; c.fillRect(-0.004, -0.11, 0.008, 0.106);
    c.beginPath(); c.moveTo(-0.035, -0.21); c.bezierCurveTo(-0.037, -0.13, -0.02, -0.105, 0, -0.105); c.bezierCurveTo(0.02, -0.105, 0.037, -0.13, 0.035, -0.21);
    fillStroke(c, 'rgba(220,240,255,0.3)');
    c.save(); c.clip();
    c.fillStyle = '#8d1131'; c.fillRect(-0.05, -0.15, 0.1, 0.06);
    c.restore();
    c.stroke();
    c.strokeStyle = '#6d8fa8'; c.lineWidth = 0.004; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(-0.026, -0.2, 0.006, 0.05);
  };

  ITEM.bottle = function (c) {
    c.beginPath();
    c.moveTo(-0.042, 0); c.lineTo(-0.042, -0.2); c.quadraticCurveTo(-0.042, -0.245, -0.015, -0.255);
    c.lineTo(-0.015, -0.33); c.lineTo(0.015, -0.33); c.lineTo(0.015, -0.255); c.quadraticCurveTo(0.042, -0.245, 0.042, -0.2); c.lineTo(0.042, 0); c.closePath();
    fillStroke(c, '#1f4d2b', INK, 0.005);
    c.fillStyle = '#c62e2e'; c.fillRect(-0.016, -0.33, 0.032, 0.04);
    rr(c, -0.038, -0.16, 0.076, 0.09, 0.006); fillStroke(c, '#f3e6c4', INK, 0.003);
    c.fillStyle = '#7a1f2b'; c.font = 'bold 0.026px Georgia, serif'; c.textAlign = 'center'; c.fillText("'98", 0, -0.105);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-0.033, -0.23, 0.007, 0.2);
  };

  ITEM.candle = function (c, it, t) {
    ell(c, 0, -0.008, 0.045, 0.009); fillStroke(c, '#d8a637', INK, 0.004);
    c.fillStyle = '#c9952c'; c.fillRect(-0.008, -0.05, 0.016, 0.042);
    rr(c, -0.026, -0.056, 0.052, 0.012, 0.004); fillStroke(c, '#d8a637', INK, 0.004);
    rr(c, -0.019, -0.27, 0.038, 0.216, 0.005); fillStroke(c, '#d9343a', INK, 0.005);
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-0.013, -0.26, 0.006, 0.19);
    c.fillStyle = '#f2d8d0'; ell(c, 0.006, -0.262, 0.01, 0.014); c.fill();
    c.strokeStyle = '#222'; c.lineWidth = 0.003; c.beginPath(); c.moveTo(0, -0.27); c.lineTo(0, -0.283); c.stroke();
    if (it && it.state === 'broken') return;
    const f = 1 + Math.sin(t * 23 + (it ? it.id : 0)) * 0.08 + Math.sin(t * 37) * 0.05;
    c.save(); c.translate(0, -0.283); c.scale(1, f);
    c.beginPath(); c.moveTo(0, -0.055); c.bezierCurveTo(0.022, -0.025, 0.018, 0.004, 0, 0.004); c.bezierCurveTo(-0.018, 0.004, -0.022, -0.025, 0, -0.055);
    c.fillStyle = '#ffb627'; c.fill();
    c.beginPath(); c.moveTo(0, -0.032); c.bezierCurveTo(0.01, -0.016, 0.009, 0.002, 0, 0.002); c.bezierCurveTo(-0.009, 0.002, -0.01, -0.016, 0, -0.032);
    c.fillStyle = '#fff4c2'; c.fill();
    c.restore();
  };

  ITEM.turkey = function (c) {
    ell(c, 0, -0.012, 0.25, 0.016); fillStroke(c, '#f6f3ea', INK, 0.005);
    c.fillStyle = '#5ea34a';
    [-0.2, -0.16, 0.17, 0.205].forEach(function (x, i) { ell(c, x, -0.03 - (i % 2) * 0.008, 0.026, 0.016); c.fill(); });
    ell(c, -0.02, -0.11, 0.19, 0.1); fillStroke(c, '#b8642a', INK, 0.006);
    ell(c, -0.06, -0.15, 0.09, 0.04); c.fillStyle = 'rgba(255,220,160,0.35)'; c.fill();
    c.save(); c.translate(0.14, -0.1); c.rotate(-0.45);
    ell(c, 0.02, 0, 0.07, 0.042); fillStroke(c, '#a9571f', INK, 0.005);
    rr(c, 0.08, -0.011, 0.05, 0.022, 0.008); fillStroke(c, '#f4efe2', INK, 0.004);
    c.restore();
    c.save(); c.translate(0.13, -0.05); c.rotate(-0.15);
    ell(c, 0.02, 0, 0.065, 0.036); fillStroke(c, '#9c4f1c', INK, 0.005);
    rr(c, 0.075, -0.01, 0.045, 0.02, 0.008); fillStroke(c, '#f4efe2', INK, 0.004);
    c.restore();
  };

  ITEM.gravy = function (c) {
    rr(c, -0.035, -0.012, 0.07, 0.012, 0.004); fillStroke(c, '#fbfaf5', INK, 0.004);
    c.beginPath(); c.moveTo(-0.085, -0.085); c.quadraticCurveTo(-0.08, -0.012, 0, -0.012); c.quadraticCurveTo(0.07, -0.012, 0.11, -0.1);
    c.lineTo(0.06, -0.08); c.lineTo(-0.085, -0.085); c.closePath();
    fillStroke(c, '#fbfaf5', INK, 0.005);
    c.fillStyle = '#6e3f16'; c.beginPath(); c.moveTo(-0.08, -0.082); c.lineTo(0.06, -0.078); c.lineTo(0.09, -0.087); c.quadraticCurveTo(0, -0.07, -0.08, -0.075); c.fill();
    c.strokeStyle = INK; c.lineWidth = 0.005; c.beginPath(); c.moveTo(-0.082, -0.07); c.bezierCurveTo(-0.13, -0.09, -0.12, -0.03, -0.075, -0.04); c.stroke();
    c.strokeStyle = '#2f6fb3'; c.lineWidth = 0.004; c.beginPath(); c.moveTo(-0.07, -0.05); c.quadraticCurveTo(0, -0.03, 0.06, -0.055); c.stroke();
  };

  ITEM.potatoes = function (c) {
    c.beginPath(); c.moveTo(-0.11, -0.07); c.lineTo(-0.08, 0); c.lineTo(0.08, 0); c.lineTo(0.11, -0.07); c.closePath();
    fillStroke(c, '#3f78c2', INK, 0.005);
    c.fillStyle = '#fff'; c.fillRect(-0.09, -0.05, 0.18, 0.006);
    c.beginPath(); c.moveTo(-0.1, -0.07); c.bezierCurveTo(-0.08, -0.13, -0.02, -0.12, 0, -0.135); c.bezierCurveTo(0.03, -0.12, 0.09, -0.12, 0.1, -0.07); c.closePath();
    fillStroke(c, '#fff8e8', INK, 0.005);
    rr(c, -0.015, -0.135, 0.032, 0.018, 0.003); fillStroke(c, '#ffd84d', INK, 0.003);
  };

  ITEM.pie = function (c) {
    c.beginPath(); c.moveTo(-0.14, -0.05); c.lineTo(-0.12, 0); c.lineTo(0.12, 0); c.lineTo(0.14, -0.05); c.closePath();
    fillStroke(c, '#b9c0c8', INK, 0.005);
    rr(c, -0.145, -0.07, 0.29, 0.026, 0.012); fillStroke(c, '#d99a4e', INK, 0.005);
    c.fillStyle = '#e07a26'; c.fillRect(-0.12, -0.05, 0.24, 0.008);
    ell(c, 0.02, -0.082, 0.04, 0.02); fillStroke(c, '#fffdf6', INK, 0.004);
  };

  ITEM.tower = function (c) {
    let y = 0;
    const layers = ['saucer', 'plate', 'plate', 'cup', 'saucer', 'plate', 'bowl', 'saucer', 'cup', 'plate', 'saucer', 'cup', 'saucer', 'pot'];
    for (let i = 0; i < layers.length && y > -0.56; i++) {
      const L = layers[i];
      const off = Math.sin(i * 2.3) * 0.008;
      c.save(); c.translate(off, y);
      if (L === 'plate') { rr(c, -0.1, -0.014, 0.2, 0.014, 0.007); fillStroke(c, '#fbfaf5', INK, 0.004); c.fillStyle = '#2f6fb3'; c.fillRect(-0.09, -0.011, 0.18, 0.004); y -= 0.014; }
      else if (L === 'saucer') { rr(c, -0.07, -0.012, 0.14, 0.012, 0.006); fillStroke(c, '#fbfaf5', INK, 0.004); c.fillStyle = '#2f6fb3'; c.fillRect(-0.05, -0.008, 0.1, 0.003); y -= 0.012; }
      else if (L === 'cup') {
        c.beginPath(); c.moveTo(-0.045, -0.07); c.lineTo(-0.033, 0); c.lineTo(0.033, 0); c.lineTo(0.045, -0.07); c.closePath(); fillStroke(c, '#fbfaf5', INK, 0.004);
        c.fillStyle = '#2f6fb3'; ell(c, 0, -0.035, 0.012, 0.012); c.fill();
        c.strokeStyle = INK; c.lineWidth = 0.005; c.beginPath(); c.arc(0.048, -0.04, 0.016, -1.4, 1.4); c.stroke(); y -= 0.07;
      } else if (L === 'bowl') { c.beginPath(); c.moveTo(-0.08, -0.06); c.quadraticCurveTo(-0.07, 0, 0, 0); c.quadraticCurveTo(0.07, 0, 0.08, -0.06); c.closePath(); fillStroke(c, '#fbfaf5', INK, 0.004); c.fillStyle = '#2f6fb3'; c.fillRect(-0.06, -0.045, 0.12, 0.006); y -= 0.06; }
      else if (L === 'pot') {
        ell(c, 0, -0.05, 0.06, 0.05); fillStroke(c, '#fbfaf5', INK, 0.004);
        c.fillStyle = '#2f6fb3'; ell(c, -0.02, -0.05, 0.012, 0.012); c.fill(); ell(c, 0.02, -0.06, 0.01, 0.01); c.fill();
        ell(c, 0, -0.1, 0.012, 0.01); fillStroke(c, '#2f6fb3', INK, 0.003);
        c.strokeStyle = INK; c.lineWidth = 0.005; c.beginPath(); c.moveTo(0.05, -0.04); c.lineTo(0.085, -0.075); c.stroke();
        y -= 0.1;
      }
      c.restore();
    }
  };

  ITEM.teapot = function (c) {
    rr(c, -0.05, -0.012, 0.1, 0.012, 0.004); fillStroke(c, '#fbfaf5', INK, 0.004);
    c.strokeStyle = INK; c.lineWidth = 0.006;
    c.beginPath(); c.moveTo(0.06, -0.06); c.quadraticCurveTo(0.1, -0.06, 0.11, -0.14); c.stroke();
    c.beginPath(); c.arc(-0.085, -0.075, 0.03, Math.PI * 0.5, Math.PI * 1.5); c.stroke();
    ell(c, 0, -0.075, 0.085, 0.065); fillStroke(c, '#fbfaf5', INK, 0.005);
    c.fillStyle = '#2f6fb3';
    [[-0.04, -0.08], [0.02, -0.06], [0.03, -0.1], [-0.01, -0.04]].forEach(function (p) {
      for (let k = 0; k < 5; k++) { ell(c, p[0] + Math.cos(k * 1.26) * 0.009, p[1] + Math.sin(k * 1.26) * 0.009, 0.006, 0.006); c.fill(); }
    });
    ell(c, 0, -0.14, 0.04, 0.012); fillStroke(c, '#fbfaf5', INK, 0.004);
    ell(c, 0, -0.158, 0.01, 0.01); fillStroke(c, '#d8a637', INK, 0.003);
  };

  ITEM.teacup = function (c) {
    rr(c, -0.055, -0.01, 0.11, 0.01, 0.005); fillStroke(c, '#fbfaf5', INK, 0.004);
    c.beginPath(); c.moveTo(-0.045, -0.072); c.quadraticCurveTo(-0.04, -0.01, 0, -0.01); c.quadraticCurveTo(0.04, -0.01, 0.045, -0.072); c.closePath();
    fillStroke(c, '#fbfaf5', INK, 0.004);
    c.fillStyle = '#d4455b'; c.fillRect(-0.04, -0.06, 0.08, 0.008);
    c.strokeStyle = INK; c.lineWidth = 0.005; c.beginPath(); c.arc(0.05, -0.045, 0.014, -1.5, 1.5); c.stroke();
  };

  ITEM.globe = function (c, it, t) {
    c.beginPath(); c.moveTo(-0.065, 0); c.lineTo(-0.05, -0.04); c.lineTo(0.05, -0.04); c.lineTo(0.065, 0); c.closePath();
    fillStroke(c, '#7b4a25', INK, 0.005);
    c.fillStyle = '#d8a637'; c.fillRect(-0.05, -0.028, 0.1, 0.006);
    ell(c, 0, -0.098, 0.062, 0.062); fillStroke(c, 'rgba(190,225,255,0.55)', '#6d8fa8', 0.004);
    c.fillStyle = '#2e7d32'; c.beginPath(); c.moveTo(0, -0.14); c.lineTo(-0.025, -0.06); c.lineTo(0.025, -0.06); c.closePath(); c.fill();
    c.fillStyle = '#fff';
    for (let i = 0; i < 9; i++) { const a = i * 2.1 + t * 0.6, r = 0.04 * ((i * 37) % 10) / 10; ell(c, Math.cos(a) * r, -0.098 + Math.sin(a * 1.3) * r, 0.004, 0.004); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.7)'; ell(c, -0.025, -0.125, 0.012, 0.02); c.fill();
  };

  ITEM.fishbowl = function (c, it, t) {
    c.beginPath(); c.moveTo(-0.06, -0.21); c.bezierCurveTo(-0.15, -0.16, -0.14, 0, -0.04, 0); c.lineTo(0.04, 0); c.bezierCurveTo(0.14, 0, 0.15, -0.16, 0.06, -0.21); c.closePath();
    fillStroke(c, 'rgba(200,235,255,0.35)');
    c.save(); c.clip();
    c.fillStyle = 'rgba(110,190,250,0.65)'; c.fillRect(-0.2, -0.16, 0.4, 0.2);
    c.fillStyle = '#e9d1a0'; c.fillRect(-0.2, -0.02, 0.4, 0.03);
    c.restore();
    c.strokeStyle = '#6d8fa8'; c.lineWidth = 0.005; c.stroke();
    const fx = Math.sin(t * 1.3) * 0.04, dir = Math.cos(t * 1.3) >= 0 ? 1 : -1;
    c.save(); c.translate(fx, -0.09); c.scale(dir, 1);
    ell(c, 0, 0, 0.028, 0.017); fillStroke(c, '#ff8a1f', INK, 0.003);
    c.beginPath(); c.moveTo(-0.024, 0); c.lineTo(-0.045, -0.016); c.lineTo(-0.045, 0.016); c.closePath(); fillStroke(c, '#ff8a1f', INK, 0.003);
    c.fillStyle = '#111'; ell(c, 0.014, -0.004, 0.004, 0.004); c.fill();
    c.restore();
    c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, -0.07, -0.12, 0.01, 0.03); c.fill();
  };

  ITEM.cat = function (c, it, t) {
    const awake = it && (it.woke || it.state !== 'table');
    c.strokeStyle = INK; c.lineWidth = 0.007; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-0.17, -0.03); c.bezierCurveTo(-0.26, -0.04, -0.22, awake ? -0.24 : -0.005, awake ? -0.16 : -0.05, awake ? -0.25 : -0.006);
    c.strokeStyle = '#e0892e'; c.lineWidth = 0.03; c.stroke();
    ell(c, -0.02, -0.075, 0.17, awake ? 0.085 : 0.075); fillStroke(c, '#f09a3e', INK, 0.006);
    c.strokeStyle = '#c66d1c'; c.lineWidth = 0.012;
    [-0.1, -0.05, 0.0, 0.05].forEach(function (x) { c.beginPath(); c.moveTo(x, -0.15); c.lineTo(x + 0.012, -0.12); c.stroke(); });
    c.save(); c.translate(0.14, awake ? -0.12 : -0.08);
    ell(c, 0, 0, 0.07, 0.06); fillStroke(c, '#f09a3e', INK, 0.006);
    c.beginPath(); c.moveTo(-0.05, -0.035); c.lineTo(-0.04, -0.095); c.lineTo(-0.01, -0.055); c.closePath(); fillStroke(c, '#f09a3e', INK, 0.005);
    c.beginPath(); c.moveTo(0.02, -0.055); c.lineTo(0.05, -0.095); c.lineTo(0.06, -0.03); c.closePath(); fillStroke(c, '#f09a3e', INK, 0.005);
    c.strokeStyle = INK; c.lineWidth = 0.005;
    if (awake) {
      c.fillStyle = '#fff'; ell(c, -0.02, -0.005, 0.016, 0.018); c.fill(); c.stroke(); ell(c, 0.03, -0.005, 0.016, 0.018); c.fill(); c.stroke();
      c.fillStyle = '#111'; ell(c, -0.018, -0.003, 0.005, 0.012); c.fill(); ell(c, 0.032, -0.003, 0.005, 0.012); c.fill();
      c.beginPath(); c.arc(0.005, 0.03, 0.012, Math.PI, 0); c.stroke();
    } else {
      c.beginPath(); c.arc(-0.02, -0.005, 0.014, 0.2, Math.PI - 0.2); c.stroke();
      c.beginPath(); c.arc(0.03, -0.005, 0.014, 0.2, Math.PI - 0.2); c.stroke();
    }
    c.fillStyle = '#e46a7b'; ell(c, 0.005, 0.016, 0.007, 0.005); c.fill();
    c.beginPath(); c.moveTo(0.05, 0.015); c.lineTo(0.1, 0.005); c.moveTo(0.05, 0.022); c.lineTo(0.1, 0.03); c.lineWidth = 0.003; c.stroke();
    c.restore();
    c.lineCap = 'butt';
  };

  ITEM.grandpa = function (c, it, t) {
    const awake = it && (it.woke || it.state !== 'table');
    // legs and slippers on the left, head on the right
    rr(c, -0.75, -0.11, 0.55, 0.1, 0.04); fillStroke(c, '#5b4a3a', INK, 0.007);
    rr(c, -0.78, -0.14, 0.11, 0.14, 0.05); fillStroke(c, '#8b2232', INK, 0.007);
    c.beginPath(); c.moveTo(-0.25, -0.02); c.bezierCurveTo(-0.25, -0.3, 0.38, -0.32, 0.42, -0.02); c.closePath();
    fillStroke(c, '#2e7d4f', INK, 0.008);
    c.strokeStyle = '#f2efe6'; c.lineWidth = 0.014;
    c.beginPath(); for (let i = 0; i < 9; i++) { const x = -0.16 + i * 0.065; c.lineTo(x, -0.17 + (i % 2) * 0.03); } c.stroke();
    c.fillStyle = '#c62e2e'; [-0.05, 0.1, 0.25].forEach(function (x) { ell(c, x, -0.1, 0.016, 0.016); c.fill(); });
    rr(c, -0.02, -0.24, 0.2, 0.06, 0.03); fillStroke(c, '#f1c9a5', INK, 0.006);
    c.save(); c.translate(0.56, -0.11);
    ell(c, 0, 0, 0.12, 0.105); fillStroke(c, '#f1c9a5', INK, 0.007);
    c.beginPath(); c.moveTo(-0.11, -0.01); c.bezierCurveTo(-0.13, 0.12, 0.04, 0.12, 0.06, 0.06); c.lineTo(-0.02, 0.02); c.closePath();
    fillStroke(c, '#f5f5f5', '#bbb', 0.004);
    c.fillStyle = '#eee'; ell(c, 0.08, -0.06, 0.06, 0.05); c.fill();
    ell(c, -0.03, -0.035, 0.026, 0.02); fillStroke(c, '#e8735f', INK, 0.004);
    c.strokeStyle = INK; c.lineWidth = 0.006;
    if (awake) {
      c.fillStyle = '#fff'; ell(c, 0.0, -0.07, 0.016, 0.016); c.fill(); c.stroke(); ell(c, 0.045, -0.065, 0.016, 0.016); c.fill(); c.stroke();
      c.fillStyle = '#111'; ell(c, -0.004, -0.072, 0.006, 0.006); c.fill(); ell(c, 0.041, -0.067, 0.006, 0.006); c.fill();
    } else {
      c.beginPath(); c.arc(0.0, -0.07, 0.014, 0.2, Math.PI - 0.2); c.stroke();
      c.beginPath(); c.arc(0.045, -0.065, 0.014, 0.2, Math.PI - 0.2); c.stroke();
    }
    const m = awake ? 0.018 : 0.012 + Math.abs(Math.sin(t * 2.2)) * 0.01;
    c.fillStyle = '#5a1f1f'; ell(c, -0.07, 0.01, 0.016, m); c.fill();
    c.beginPath(); c.moveTo(0.06, -0.1); c.lineTo(0.16, -0.2); c.lineTo(0.1, -0.03); c.closePath(); fillStroke(c, '#c62e2e', INK, 0.005);
    c.fillStyle = '#fff'; ell(c, 0.165, -0.205, 0.025, 0.025); c.fill();
    c.restore();
  };

  ITEM.tree = function (c, it, t) {
    c.beginPath(); c.moveTo(-0.13, -0.17); c.lineTo(-0.1, 0); c.lineTo(0.1, 0); c.lineTo(0.13, -0.17); c.closePath();
    fillStroke(c, '#b3282d', INK, 0.007);
    c.fillStyle = '#f4d35e'; c.fillRect(-0.12, -0.13, 0.24, 0.02);
    c.fillStyle = '#6b3e1f'; c.fillRect(-0.03, -0.25, 0.06, 0.09);
    const tiers = [[-0.22, 0.36, -0.56], [-0.48, 0.29, -0.82], [-0.74, 0.22, -1.06], [-0.98, 0.14, -1.27]];
    tiers.forEach(function (T) {
      c.beginPath(); c.moveTo(-T[1], T[0] + 0.0); c.lineTo(0, T[2]); c.lineTo(T[1], T[0]); c.closePath();
      fillStroke(c, '#2c8a4b', '#1b5a30', 0.008);
    });
    c.strokeStyle = '#f4d35e'; c.lineWidth = 0.008;
    c.beginPath(); c.moveTo(-0.26, -0.36); c.quadraticCurveTo(0, -0.3, 0.2, -0.48); c.stroke();
    c.beginPath(); c.moveTo(-0.2, -0.66); c.quadraticCurveTo(0, -0.6, 0.15, -0.74); c.stroke();
    const cols = ['#e53935', '#1e88e5', '#fdd835', '#8e24aa', '#ff7043'];
    const orn = [[-0.2, -0.27], [0.12, -0.33], [-0.05, -0.42], [0.22, -0.25], [-0.15, -0.55], [0.1, -0.6], [-0.08, -0.7], [0.13, -0.86], [-0.1, -0.9], [0.03, -1.0], [-0.04, -1.13]];
    orn.forEach(function (p, i) {
      ell(c, p[0], p[1], 0.028, 0.028); fillStroke(c, cols[i % cols.length], INK, 0.004);
      c.fillStyle = 'rgba(255,255,255,0.6)'; ell(c, p[0] - 0.008, p[1] - 0.008, 0.007, 0.007); c.fill();
    });
    const tw = 0.5 + 0.5 * Math.sin(t * 6);
    c.save(); c.translate(0, -1.3); c.rotate(t * 0.0);
    c.beginPath();
    for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.035 : 0.08, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.closePath(); fillStroke(c, '#ffd43b', INK, 0.005);
    c.fillStyle = 'rgba(255,240,150,' + (0.25 * tw) + ')'; ell(c, 0, 0, 0.14, 0.14); c.fill();
    c.restore();
  };

  ITEM.ginger = function (c) {
    rr(c, -0.17, -0.2, 0.34, 0.2, 0.01); fillStroke(c, '#b5703a', INK, 0.006);
    c.beginPath(); c.moveTo(-0.21, -0.19); c.lineTo(0, -0.34); c.lineTo(0.21, -0.19); c.closePath(); fillStroke(c, '#a0602e', INK, 0.006);
    c.strokeStyle = '#fff'; c.lineWidth = 0.012; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-0.2, -0.19);
    for (let i = 0; i <= 8; i++) { const x = -0.2 + i * 0.05; c.quadraticCurveTo(x - 0.025, -0.16, x, -0.19); }
    c.stroke();
    c.beginPath(); c.moveTo(-0.15, -0.23); c.lineTo(0, -0.33); c.lineTo(0.15, -0.23); c.stroke();
    c.lineCap = 'butt';
    rr(c, -0.035, -0.12, 0.07, 0.12, 0.03); fillStroke(c, '#6d3b1a', '#fff', 0.006);
    rr(c, -0.14, -0.15, 0.06, 0.05, 0.006); fillStroke(c, '#ffe082', '#fff', 0.006);
    rr(c, 0.08, -0.15, 0.06, 0.05, 0.006); fillStroke(c, '#ffe082', '#fff', 0.006);
    const cols = ['#e53935', '#43a047', '#fdd835', '#1e88e5'];
    for (let i = 0; i < 7; i++) { c.fillStyle = cols[i % 4]; ell(c, -0.15 + i * 0.05, -0.02, 0.01, 0.01); c.fill(); }
  };

  const PRESENT_COLS = [['#c62e2e', '#f4d35e'], ['#2e7d4f', '#e53935'], ['#3f6fc2', '#ffffff'], ['#8e24aa', '#f4d35e']];
  ITEM.present = function (c, it) {
    const p = PRESENT_COLS[(it ? it.id : 0) % PRESENT_COLS.length];
    rr(c, -0.15, -0.24, 0.3, 0.24, 0.008); fillStroke(c, p[0], INK, 0.006);
    c.fillStyle = 'rgba(255,255,255,0.15)';
    for (let i = 0; i < 4; i++) c.fillRect(-0.13 + i * 0.08, -0.24, 0.03, 0.24);
    c.fillStyle = p[1]; c.fillRect(-0.02, -0.24, 0.04, 0.24);
    c.beginPath(); c.ellipse(-0.04, -0.27, 0.045, 0.025, -0.4, 0, Math.PI * 2); fillStroke(c, p[1], INK, 0.004);
    c.beginPath(); c.ellipse(0.04, -0.27, 0.045, 0.025, 0.4, 0, Math.PI * 2); fillStroke(c, p[1], INK, 0.004);
  };

  // ---------- scene pieces (all in metres, y down, caller sets the transform) ----------

  function grandma(c, mood, t) {
    // chair
    c.fillStyle = '#6b3e1f'; c.strokeStyle = INK; c.lineWidth = 0.01;
    rr(c, -0.28, -1.25, 0.06, 1.25, 0.02); c.fill(); c.stroke();
    rr(c, -0.28, -0.5, 0.42, 0.06, 0.02); c.fill(); c.stroke();
    rr(c, 0.1, -0.46, 0.04, 0.46, 0.01); c.fill(); c.stroke();
    c.save();
    if (mood === 'faint') { c.translate(-0.2, -0.5); c.rotate(-1.15); c.translate(0.2, 0.5); }
    // body
    c.beginPath(); c.moveTo(-0.22, -0.48); c.lineTo(-0.18, -0.95); c.quadraticCurveTo(-0.05, -1.02, 0.08, -0.95); c.lineTo(0.12, -0.48); c.closePath();
    fillStroke(c, '#7b3f8c', INK, 0.01);
    rr(c, -0.2, -0.56, 0.4, 0.1, 0.04); fillStroke(c, '#7b3f8c', INK, 0.01);
    c.fillStyle = '#f4f0e6'; c.fillRect(-0.06, -0.95, 0.06, 0.3);
    // arms
    c.strokeStyle = '#7b3f8c'; c.lineWidth = 0.06; c.lineCap = 'round';
    c.beginPath();
    if (mood === 'cheer') { c.moveTo(-0.02, -0.88); c.lineTo(0.08, -1.12); c.lineTo(0.06, -1.3); }
    else if (mood === 'shock') { c.moveTo(-0.02, -0.88); c.lineTo(0.12, -0.92); c.lineTo(0.1, -1.08); }
    else { c.moveTo(-0.02, -0.88); c.lineTo(0.06, -0.66); c.lineTo(0.2, -0.64); }
    c.stroke();
    c.lineCap = 'butt';
    c.fillStyle = '#f1c9a5';
    if (mood === 'cheer') { ell(c, 0.06, -1.33, 0.035, 0.035); c.fill(); }
    else if (mood === 'shock') { ell(c, 0.1, -1.1, 0.035, 0.035); c.fill(); }
    else { ell(c, 0.22, -0.64, 0.035, 0.035); c.fill(); }
    // head
    const bob = mood === 'cheer' ? Math.sin(t * 14) * 0.015 : 0;
    c.save(); c.translate(0.0, -1.12 + bob);
    ell(c, -0.08, -0.12, 0.07, 0.06); fillStroke(c, '#d9d9df', INK, 0.008);
    ell(c, 0, 0, 0.13, 0.14); fillStroke(c, '#f1c9a5', INK, 0.009);
    c.beginPath(); c.arc(0, -0.02, 0.135, Math.PI * 1.05, Math.PI * 1.95); c.lineTo(0.12, -0.04); c.quadraticCurveTo(0, -0.11, -0.12, -0.04); c.closePath();
    fillStroke(c, '#d9d9df', INK, 0.008);
    c.strokeStyle = INK; c.lineWidth = 0.008;
    ell(c, 0.04, 0.0, 0.035, 0.03); c.stroke(); ell(c, 0.1, 0.0, 0.03, 0.03); c.stroke();
    c.fillStyle = '#111';
    if (mood === 'faint') {
      c.lineWidth = 0.008;
      [0.04, 0.1].forEach(function (x) { c.beginPath(); c.moveTo(x - 0.012, -0.012); c.lineTo(x + 0.012, 0.012); c.moveTo(x + 0.012, -0.012); c.lineTo(x - 0.012, 0.012); c.stroke(); });
    } else if (mood === 'shock') { ell(c, 0.045, 0, 0.012, 0.012); c.fill(); ell(c, 0.103, 0, 0.012, 0.012); c.fill(); }
    else { ell(c, 0.048, 0.002, 0.008, 0.008); c.fill(); ell(c, 0.106, 0.002, 0.008, 0.008); c.fill(); }
    c.fillStyle = 'rgba(230,110,110,0.45)'; ell(c, 0.02, 0.06, 0.025, 0.016); c.fill();
    c.strokeStyle = INK; c.lineWidth = 0.008;
    if (mood === 'shock' || mood === 'faint') { c.fillStyle = '#5a1f1f'; ell(c, 0.07, 0.075, 0.025, 0.035); c.fill(); }
    else if (mood === 'worried') { c.beginPath(); c.moveTo(0.04, 0.08); c.quadraticCurveTo(0.07, 0.06, 0.1, 0.08); c.stroke(); }
    else { c.beginPath(); c.arc(0.07, 0.05, 0.035, 0.3, Math.PI - 0.3); c.stroke(); }
    c.restore();
    c.restore();
  }

  function dog(c, d, t) {
    const run = d.mode === 'run', eat = d.mode === 'eat';
    c.save();
    c.scale(d.dir, 1);
    const wag = Math.sin(t * (d.happy ? 22 : 8)) * (d.happy ? 0.5 : 0.25);
    c.save(); c.translate(-0.22, -0.16); c.rotate(-0.9 + wag);
    c.strokeStyle = '#8a5a2b'; c.lineWidth = 0.035; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-0.04, -0.08, 0, -0.14); c.stroke(); c.lineCap = 'butt';
    c.restore();
    const legA = run ? Math.sin(t * 25) * 0.06 : 0;
    c.fillStyle = '#7a4c22';
    if (d.mode === 'lie') { rr(c, -0.2, -0.05, 0.42, 0.05, 0.025); c.fill(); }
    else {
      [-0.16 + legA, -0.1 - legA, 0.1 + legA, 0.16 - legA].forEach(function (x) { rr(c, x - 0.02, -0.12, 0.04, 0.12, 0.015); c.fill(); });
    }
    const by = d.mode === 'lie' ? -0.1 : -0.17;
    ell(c, 0, by, 0.22, 0.09); fillStroke(c, '#a8723a', INK, 0.007);
    ell(c, -0.05, by - 0.02, 0.09, 0.045); c.fillStyle = '#c58d50'; c.fill();
    c.save(); c.translate(0.22, by - 0.08 + (eat ? 0.09 + Math.abs(Math.sin(t * 16)) * 0.02 : 0));
    ell(c, 0, 0, 0.09, 0.08); fillStroke(c, '#a8723a', INK, 0.007);
    rr(c, 0.05, -0.01, 0.09, 0.06, 0.03); fillStroke(c, '#c58d50', INK, 0.006);
    c.fillStyle = '#222'; ell(c, 0.135, 0.0, 0.018, 0.015); c.fill();
    c.fillStyle = '#111'; ell(c, 0.03, -0.025, 0.012, d.happy ? 0.006 : 0.012); c.fill();
    c.beginPath(); c.ellipse(-0.04, 0.0, 0.035, 0.08, 0.3, 0, Math.PI * 2); fillStroke(c, '#6b4019', INK, 0.005);
    if (d.happy || eat) { c.fillStyle = '#e46a7b'; rr(c, 0.07, 0.04, 0.03, 0.05, 0.015); c.fill(); }
    c.restore();
    c.restore();
  }

  function hand(c, open) {
    // sleeve trails off to the right and down
    c.fillStyle = '#c62e2e'; c.strokeStyle = INK; c.lineWidth = 0.008;
    c.beginPath(); c.moveTo(0.04, -0.05); c.lineTo(0.5, 0.25); c.lineTo(0.42, 0.37); c.lineTo(-0.0, 0.06); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0.02, -0.07); c.lineTo(0.09, -0.02); c.lineTo(0.03, 0.09); c.lineTo(-0.04, 0.04); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f1c9a5';
    if (open) {
      ell(c, -0.04, 0, 0.06, 0.055); c.fill(); c.stroke();
      for (let i = 0; i < 4; i++) { rr(c, -0.15, -0.045 + i * 0.026, 0.1, 0.022, 0.011); c.fill(); c.stroke(); }
    } else {
      ell(c, -0.03, 0, 0.065, 0.06); c.fill(); c.stroke();
      for (let i = 0; i < 4; i++) { ell(c, -0.085, -0.04 + i * 0.027, 0.024, 0.015); c.fill(); c.stroke(); }
      rr(c, -0.07, -0.07, 0.07, 0.024, 0.012); c.fill(); c.stroke();
    }
  }

  root.YY = root.YY || {};
  root.YY.art = { ITEM: ITEM, grandma: grandma, dog: dog, hand: hand, rr: rr, ell: ell, fillStroke: fillStroke, INK: INK };
})(typeof window !== 'undefined' ? window : globalThis);
