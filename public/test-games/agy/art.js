(function (global) {
  'use strict';

  const OneTrip = (global.OneTrip = global.OneTrip || {});
  const INK = '#231B16';

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function lerpColor(a, b, t) {
    const k = Math.max(0, Math.min(1, t));
    const ar = parseInt(a.slice(1, 3), 16);
    const ag = parseInt(a.slice(3, 5), 16);
    const ab = parseInt(a.slice(5, 7), 16);
    const br = parseInt(b.slice(1, 3), 16);
    const bg = parseInt(b.slice(3, 5), 16);
    const bb = parseInt(b.slice(5, 7), 16);
    const r = Math.round(ar + (br - ar) * k);
    const g = Math.round(ag + (bg - ag) * k);
    const bl = Math.round(ab + (bb - ab) * k);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  function getHandColor(strain) {
    if (strain < 0.35) return lerpColor('#F5C5A3', '#E88DA6', strain / 0.35);
    if (strain < 0.72) return lerpColor('#E88DA6', '#A855C7', (strain - 0.35) / 0.37);
    return lerpColor('#A855C7', '#6B21A8', (strain - 0.72) / 0.28);
  }

  // Draw one of the 12 grocery items centered around (0, 0)
  function drawItem(ctx, id, opts) {
    opts = opts || {};
    const scale = opts.scale || 1;
    const grip = opts.grip !== undefined ? opts.grip : 1;
    const bagged = !!opts.bagged;
    const time = opts.time || 0;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;

    // Optional plastic grocery bag loop hanging upward from item
    if (bagged) {
      ctx.save();
      ctx.strokeStyle = grip < 0.38 ? '#DC2626' : '#E2E8F0';
      ctx.lineWidth = 5.5;
      ctx.beginPath();
      ctx.moveTo(-10, -14);
      ctx.quadraticCurveTo(-8, -32, 0, -34);
      ctx.quadraticCurveTo(8, -32, 10, -14);
      ctx.stroke();

      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, -14);
      ctx.quadraticCurveTo(-9, -35, 0, -36);
      ctx.quadraticCurveTo(9, -35, 12, -14);
      ctx.stroke();
      ctx.restore();
    }

    switch (id) {
      case 'milk': {
        // Classic plastic milk gallon jug
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.moveTo(-14, -14);
        ctx.lineTo(-7, -23);
        ctx.lineTo(7, -23);
        ctx.lineTo(15, -12);
        ctx.lineTo(15, 20);
        ctx.quadraticCurveTo(15, 24, 10, 24);
        ctx.lineTo(-12, 24);
        ctx.quadraticCurveTo(-16, 24, -16, 19);
        ctx.lineTo(-16, -9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Jug handle cutout
        ctx.fillStyle = '#D9E5EC';
        roundRect(ctx, 4, -12, 7, 13, 3);
        ctx.fill();
        ctx.stroke();

        // Red cap
        ctx.fillStyle = '#E03E36';
        roundRect(ctx, -6, -29, 12, 7, 2);
        ctx.fill();
        ctx.stroke();

        // Blue milk label
        ctx.fillStyle = '#38BDF8';
        roundRect(ctx, -13, 1, 20, 14, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MILK', -3, 11);
        break;
      }

      case 'eggs': {
        // Pulp egg carton
        ctx.fillStyle = '#D6C7B2';
        roundRect(ctx, -22, -4, 44, 20, 5);
        ctx.fill();
        ctx.stroke();

        // Eggs peeking out the top
        ctx.fillStyle = '#FFF7ED';
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath();
          ctx.ellipse(i * 12, -6, 6.2, 8.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        // Lid lip
        ctx.fillStyle = '#C4B299';
        roundRect(ctx, -23, 2, 46, 14, 4);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#5C4630';
        ctx.font = 'bold 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('12 EGGS', 0, 12);
        break;
      }

      case 'baguette': {
        ctx.save();
        ctx.rotate(-0.14);
        // Long golden French baguette
        ctx.fillStyle = '#E59A38';
        roundRect(ctx, -38, -8, 76, 16, 8);
        ctx.fill();
        ctx.stroke();

        // Highlight crust
        ctx.fillStyle = '#F6C26B';
        roundRect(ctx, -33, -5, 66, 5, 3);
        ctx.fill();

        // Diagonal bread slashes
        ctx.strokeStyle = '#9A5414';
        ctx.lineWidth = 2.2;
        for (let x = -24; x <= 24; x += 12) {
          ctx.beginPath();
          ctx.moveTo(x - 3, -5);
          ctx.lineTo(x + 4, 4);
          ctx.stroke();
        }
        // Center kraft paper sleeve
        ctx.fillStyle = '#FFF3D6';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        roundRect(ctx, -10, -9, 20, 18, 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'soda': {
        // Crimson 12-pack cardboard box
        ctx.fillStyle = '#DC2626';
        roundRect(ctx, -21, -15, 42, 32, 4);
        ctx.fill();
        ctx.stroke();

        // Diagonal sporty white stripe
        ctx.fillStyle = '#FEF2F2';
        ctx.beginPath();
        ctx.moveTo(-20, 5);
        ctx.lineTo(20, -9);
        ctx.lineTo(20, 0);
        ctx.lineTo(-20, 14);
        ctx.closePath();
        ctx.fill();

        // Cutout handle on top
        ctx.fillStyle = '#7F1D1D';
        roundRect(ctx, -9, -11, 18, 5, 2.5);
        ctx.fill();
        ctx.stroke();

        // Tearing cardboard cracks if grip low
        if (grip < 0.6) {
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-10, -11);
          ctx.lineTo(-14, -16);
          ctx.moveTo(10, -11);
          ctx.lineTo(13, -16);
          ctx.stroke();
        }

        ctx.fillStyle = INK;
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('FIZZ 12', 0, 10);
        break;
      }

      case 'chicken': {
        // Black supermarket base tray
        ctx.fillStyle = '#292524';
        ctx.beginPath();
        ctx.ellipse(0, 13, 24, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Golden roasted chicken body inside
        ctx.fillStyle = '#C96A1E';
        ctx.beginPath();
        ctx.ellipse(-2, 4, 15, 11, -0.08, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Crispy highlight
        ctx.fillStyle = '#EA9B42';
        ctx.beginPath();
        ctx.ellipse(-5, 0, 8, 4.5, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Drumstick bone sticking out
        ctx.fillStyle = '#FFFBEB';
        roundRect(ctx, 10, 0, 10, 5, 2);
        ctx.fill();
        ctx.stroke();

        // Clear glossy plastic dome
        ctx.fillStyle = 'rgba(224, 242, 254, 0.36)';
        ctx.beginPath();
        ctx.arc(0, 10, 22, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Dome specular shine
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 10, 17, Math.PI * 1.15, Math.PI * 1.48);
        ctx.stroke();
        break;
      }

      case 'watermelon': {
        // Plump green oval watermelon
        ctx.fillStyle = '#22A047';
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Dark green jagged stripes
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(0, 0, 24.5, 18.5, 0, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = '#14532D';
        ctx.lineWidth = 4.5;
        for (let sx = -15; sx <= 15; sx += 10) {
          ctx.beginPath();
          ctx.moveTo(sx, -22);
          ctx.lineTo(sx - 3, -9);
          ctx.lineTo(sx + 3, 2);
          ctx.lineTo(sx - 2, 13);
          ctx.lineTo(sx + 2, 22);
          ctx.stroke();
        }
        ctx.restore();

        // Re-stroke crisp outer outline
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 20, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Glossy top highlight
        ctx.fillStyle = 'rgba(255,255,255,0.42)';
        ctx.beginPath();
        ctx.ellipse(-8, -9, 9, 4, -0.25, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'tp': {
        // Giant puffy 36-pack toilet paper brick
        ctx.fillStyle = '#E0F2FE';
        roundRect(ctx, -24, -22, 48, 44, 7);
        ctx.fill();
        ctx.stroke();

        // 4 visible white rolls inside wrapper
        ctx.fillStyle = '#FFFFFF';
        const coords = [[-11, -9], [11, -9], [-11, 9], [11, 9]];
        coords.forEach(function (c) {
          ctx.beginPath();
          ctx.arc(c[0], c[1], 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#CBD5E1';
          ctx.beginPath();
          ctx.arc(c[0], c[1], 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
        });

        // Brand banner across center
        ctx.fillStyle = '#0284C7';
        roundRect(ctx, -22, -6, 44, 13, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('MEGA 36', 0, 3.5);
        break;
      }

      case 'oranges': {
        // Netted bag silhouette
        ctx.fillStyle = '#FB923C';
        ctx.beginPath();
        ctx.moveTo(-6, -20);
        ctx.quadraticCurveTo(-22, -6, -18, 15);
        ctx.quadraticCurveTo(0, 25, 18, 15);
        ctx.quadraticCurveTo(22, -6, 6, -20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Plump individual oranges inside
        const pos = [[-8, 8], [8, 8], [0, 12], [-7, -2], [7, -2], [0, -10]];
        pos.forEach(function (p) {
          ctx.fillStyle = '#F97316';
          ctx.beginPath();
          ctx.arc(p[0], p[1], 7.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FDBA74';
          ctx.beginPath();
          ctx.arc(p[0] - 2.2, p[1] - 2.2, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });

        // Red mesh crosshatch
        ctx.strokeStyle = 'rgba(220, 38, 38, 0.65)';
        ctx.lineWidth = 1.6;
        for (let i = -12; i <= 12; i += 8) {
          ctx.beginPath();
          ctx.moveTo(i - 6, -14);
          ctx.lineTo(i + 8, 18);
          ctx.moveTo(i + 6, -14);
          ctx.lineTo(i - 8, 18);
          ctx.stroke();
        }
        // Tie clip
        ctx.fillStyle = '#EF4444';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        roundRect(ctx, -7, -23, 14, 6, 2);
        ctx.fill();
        ctx.stroke();
        break;
      }

      case 'cactus': {
        // Terracotta pot
        ctx.fillStyle = '#C8643B';
        ctx.beginPath();
        ctx.moveTo(-14, 4);
        ctx.lineTo(14, 4);
        ctx.lineTo(10, 23);
        ctx.lineTo(-10, 23);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Pot rim
        ctx.fillStyle = '#DF7B52';
        roundRect(ctx, -16, 0, 32, 6, 2);
        ctx.fill();
        ctx.stroke();

        // Main green saguaro body
        ctx.fillStyle = '#22C55E';
        roundRect(ctx, -7, -24, 14, 26, 7);
        ctx.fill();
        ctx.stroke();

        // Left & right cute cactus arms
        ctx.beginPath();
        ctx.moveTo(-7, -8);
        ctx.quadraticCurveTo(-17, -8, -16, -16);
        ctx.quadraticCurveTo(-15, -20, -11, -18);
        ctx.quadraticCurveTo(-10, -13, -7, -13);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(7, -11);
        ctx.quadraticCurveTo(17, -11, 16, -19);
        ctx.quadraticCurveTo(15, -23, 11, -21);
        ctx.quadraticCurveTo(10, -15, 7, -15);
        ctx.fill();
        ctx.stroke();

        // Prickly spines
        ctx.strokeStyle = '#FEF9C3';
        ctx.lineWidth = 1.6;
        [[-8, -19], [8, -17], [-8, -4], [8, -5], [0, -14]].forEach(function (sp) {
          ctx.beginPath();
          ctx.moveTo(sp[0] - 2.5, sp[1] - 1.5);
          ctx.lineTo(sp[0] + 2.5, sp[1] + 1.5);
          ctx.stroke();
        });

        // Tiny pink flower on top!
        ctx.fillStyle = '#F472B6';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, -25, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.arc(0, -25, 1.8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'goldfish': {
        // Tied top plastic cone
        ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.beginPath();
        ctx.moveTo(-4, -22);
        ctx.lineTo(4, -22);
        ctx.lineTo(18, 2);
        ctx.quadraticCurveTo(21, 22, 0, 23);
        ctx.quadraticCurveTo(-21, 22, -18, 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Water inside bottom half
        ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
        ctx.beginPath();
        ctx.moveTo(-16, 4);
        ctx.quadraticCurveTo(0, 1 + Math.sin(time * 7) * 2, 16, 4);
        ctx.quadraticCurveTo(18, 20, 0, 21);
        ctx.quadraticCurveTo(-18, 20, -16, 4);
        ctx.closePath();
        ctx.fill();

        // Cute goldfish "Bo"
        const swimX = Math.sin(time * 5) * 2.5;
        ctx.save();
        ctx.translate(swimX, 11);
        ctx.fillStyle = '#FB923C';
        ctx.beginPath();
        ctx.ellipse(0, 0, 8, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Tail fin
        ctx.beginPath();
        ctx.moveTo(-7, 0);
        ctx.lineTo(-13, -5);
        ctx.lineTo(-13, 5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Wide panicked eye!
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(4, -1.2, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.arc(4.8, -1.2, 1.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Red rubber band at neck
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-6, -18);
        ctx.lineTo(6, -18);
        ctx.stroke();
        break;
      }

      case 'turkey': {
        // Massive frosty blue wrapped frozen holiday turkey!
        ctx.fillStyle = '#BAE6FD';
        ctx.beginPath();
        ctx.ellipse(0, 2, 25, 21, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner icy poultry shape
        ctx.fillStyle = '#E0F2FE';
        ctx.beginPath();
        ctx.ellipse(-2, 0, 17, 14, -0.1, 0, Math.PI * 2);
        ctx.fill();

        // Two frosty drumsticks poking out right
        ctx.fillStyle = '#F0F9FF';
        roundRect(ctx, 14, -10, 12, 8, 4);
        ctx.fill();
        ctx.stroke();
        roundRect(ctx, 14, 3, 12, 8, 4);
        ctx.fill();
        ctx.stroke();

        // Red net handle wrap
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(-14, -16);
        ctx.lineTo(14, 18);
        ctx.moveTo(14, -16);
        ctx.lineTo(-14, 18);
        ctx.stroke();

        // Price/weight sticker
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        roundRect(ctx, -16, -6, 30, 14, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7F1D1D';
        ctx.font = '900 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('18 LB!', -1, 4);
        break;
      }

      case 'xmastree': {
        // Red pot
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.moveTo(-11, 12);
        ctx.lineTo(11, 12);
        ctx.lineTo(8, 24);
        ctx.lineTo(-8, 24);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Layered pine boughs
        ctx.fillStyle = '#15803D';
        const tiers = [
          { y: 14, w: 22, h: 16 },
          { y: 2, w: 18, h: 16 },
          { y: -10, w: 13, h: 15 }
        ];
        tiers.forEach(function (t) {
          ctx.beginPath();
          ctx.moveTo(0, t.y - t.h);
          ctx.lineTo(t.w, t.y);
          ctx.lineTo(-t.w, t.y);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        });

        // Ornaments
        const orbs = [
          [-7, 8, '#EF4444'],
          [6, 10, '#FACC15'],
          [-5, -2, '#38BDF8'],
          [5, -3, '#F472B6'],
          [0, -11, '#FACC15']
        ];
        orbs.forEach(function (o) {
          ctx.fillStyle = o[2];
          ctx.beginPath();
          ctx.arc(o[0], o[1], 3.3, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });

        // Gold star topper
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? 7 : 3.2;
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const px = Math.cos(a) * rad;
          const py = -26 + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
    }

    ctx.restore();
  }

  // Generate crisp hand-drawn data URLs for trunk picker buttons
  const iconCache = {};
  function getItemIconURL(id) {
    if (iconCache[id]) return iconCache[id];
    const c = document.createElement('canvas');
    c.width = 96;
    c.height = 96;
    const g = c.getContext('2d');
    g.translate(48, 50);
    const scale = id === 'baguette' ? 1.0 : 1.32;
    drawItem(g, id, { scale: scale, time: 0.4 });
    iconCache[id] = c.toDataURL('image/png');
    return iconCache[id];
  }

  function drawCloud(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#FFFDF7';
    ctx.strokeStyle = 'rgba(35,27,22,0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-28, 6, 18, 0, Math.PI * 2);
    ctx.arc(-6, -4, 24, 0, Math.PI * 2);
    ctx.arc(20, 2, 20, 0, Math.PI * 2);
    ctx.arc(38, 10, 14, 0, Math.PI * 2);
    ctx.arc(-10, 14, 22, 0, Math.PI * 2);
    ctx.arc(14, 14, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawHatchbackCar(ctx, x, groundY, remainingCount, trunkBounce) {
    ctx.save();
    ctx.translate(x, groundY);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;

    // Ground shadow
    ctx.fillStyle = 'rgba(35, 27, 22, 0.22)';
    ctx.beginPath();
    ctx.ellipse(-70, 5, 165, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Open rear hatchback door angled upward!
    ctx.save();
    ctx.translate(22, -130);
    ctx.rotate(-0.88 + Math.sin(trunkBounce || 0) * 0.02);
    // Hydraulic strut
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(4, 10);
    ctx.lineTo(42, 48);
    ctx.stroke();
    // Hatch panel
    ctx.fillStyle = '#DC3B33';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    roundRect(ctx, -6, -12, 92, 18, 8);
    ctx.fill();
    ctx.stroke();
    // Rear hatch glass
    ctx.fillStyle = '#BAE6FD';
    roundRect(ctx, 18, -8, 52, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Dark open trunk interior cavity (on the right rear side facing the hero)
    ctx.fillStyle = '#2B2420';
    roundRect(ctx, -10, -104, 72, 62, 10);
    ctx.fill();
    ctx.stroke();

    // Remaining grocery bags peeking out of trunk
    if (remainingCount > 0) {
      const bags = Math.min(5, Math.ceil(remainingCount / 2.2));
      const bagCols = ['#FDE68A', '#BBF7D0', '#FED7AA', '#BFDBFE', '#FECACA'];
      for (let i = 0; i < bags; i++) {
        ctx.fillStyle = bagCols[i % bagCols.length];
        roundRect(ctx, 2 + i * 11, -92 + (i % 2) * 8, 20, 34, 4);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Main cherry-red hatchback body
    ctx.fillStyle = '#E0463B';
    ctx.beginPath();
    ctx.moveTo(-220, -40);
    ctx.lineTo(-215, -82);
    ctx.quadraticCurveTo(-185, -90, -155, -96);
    ctx.lineTo(-112, -138);
    ctx.lineTo(24, -138);
    ctx.lineTo(42, -96);
    ctx.lineTo(24, -96);
    ctx.lineTo(24, -44);
    ctx.lineTo(68, -44);
    ctx.quadraticCurveTo(75, -36, 70, -24);
    ctx.lineTo(-216, -24);
    ctx.quadraticCurveTo(-225, -30, -220, -40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glossy roof highlight
    ctx.fillStyle = '#FF7A70';
    roundRect(ctx, -106, -132, 120, 10, 5);
    ctx.fill();

    // Side windows
    ctx.fillStyle = '#CBEFFC';
    ctx.beginPath();
    ctx.moveTo(-140, -94);
    ctx.lineTo(-106, -128);
    ctx.lineTo(-42, -128);
    ctx.lineTo(-42, -94);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-32, -128);
    ctx.lineTo(14, -128);
    ctx.lineTo(26, -94);
    ctx.lineTo(-32, -94);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bumper sticker cleanly on side door panel (fully visible above wheels!)
    ctx.fillStyle = '#FEF08A';
    roundRect(ctx, -108, -76, 68, 17, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 8.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1 TRIP CLUB', -74, -64.5);

    // Tail light
    ctx.fillStyle = '#FB923C';
    roundRect(ctx, 48, -56, 18, 12, 4);
    ctx.fill();
    ctx.stroke();

    // Wheels
    [-145, 2].forEach(function (wx) {
      ctx.fillStyle = '#292524';
      ctx.beginPath();
      ctx.arc(wx, -24, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.arc(wx, -24, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#64748B';
      ctx.beginPath();
      ctx.arc(wx, -24, 5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();
  }

  function drawPorchAndHouse(ctx, goalX, groundY, doorOpenAmt, opts) {
    ctx.save();
    ctx.translate(goalX, groundY);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;

    // House main wall
    ctx.fillStyle = '#FFF5DC';
    roundRect(ctx, 20, -340, 340, 326, 6);
    ctx.fill();
    ctx.stroke();

    // Subtle horizontal clapboard siding lines
    ctx.strokeStyle = 'rgba(35, 27, 22, 0.12)';
    ctx.lineWidth = 1.6;
    for (let sy = -315; sy < -25; sy += 22) {
      ctx.beginPath();
      ctx.moveTo(22, sy);
      ctx.lineTo(356, sy);
      ctx.stroke();
    }

    // Porch roof overhang
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.fillStyle = '#B4533C';
    ctx.beginPath();
    ctx.moveTo(-42, -238);
    ctx.lineTo(35, -312);
    ctx.lineTo(370, -312);
    ctx.lineTo(370, -238);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wooden porch post
    ctx.fillStyle = '#FFFDF7';
    roundRect(ctx, -18, -238, 16, 212, 3);
    ctx.fill();
    ctx.stroke();

    // Wooden porch floor & steps
    ctx.fillStyle = '#C98E5B';
    roundRect(ctx, -38, -28, 390, 22, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B57A48';
    roundRect(ctx, -56, -12, 44, 14, 3);
    ctx.fill();
    ctx.stroke();

    // Welcome mat ("NO 2ND TRIPS")
    ctx.fillStyle = '#D99B52';
    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.lineTo(42, -12);
    ctx.lineTo(54, -2);
    ctx.lineTo(-34, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#5C3A18';
    ctx.font = '900 7.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1 TRIP ONLY', 9, -4.5);

    // Front Door frame
    ctx.fillStyle = '#FFFDF7';
    roundRect(ctx, 50, -206, 98, 178, 4);
    ctx.fill();
    ctx.stroke();

    // Warm sunlit hallway inside when door opens!
    if (doorOpenAmt > 0.01) {
      ctx.fillStyle = '#FEF3C7';
      roundRect(ctx, 58, -198, 82, 170, 2);
      ctx.fill();
    }

    // Chunky teal front door (swings inward as doorOpenAmt goes 0->1)
    ctx.save();
    ctx.translate(140, -198);
    ctx.scale(Math.max(0.18, 1 - doorOpenAmt * 0.82), 1);
    ctx.fillStyle = '#2E7D7B';
    roundRect(ctx, -82, 0, 82, 170, 3);
    ctx.fill();
    ctx.stroke();

    // Door decorative panels
    ctx.fillStyle = '#256765';
    roundRect(ctx, -70, 14, 58, 56, 4);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, -70, 84, 58, 68, 4);
    ctx.fill();
    ctx.stroke();

    // Brass doorknob & keyhole plate!
    ctx.fillStyle = '#FACC15';
    roundRect(ctx, -76, 86, 12, 26, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-70, 95, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-70, 105, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Cozy glowing porch lamp
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(36, -182, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // House number plaque
    ctx.fillStyle = '#FFFFFF';
    roundRect(ctx, 168, -180, 56, 26, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('1 TRIP', 196, -162);

    // Big cheerful goal arrow sign while approaching (hides cleanly during keyhole zoom!)
    if (!opts || opts.showGoalSign !== false) {
      ctx.fillStyle = '#FDE047';
      roundRect(ctx, -18, -280, 108, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('FRONT DOOR!', 36, -260);
    }

    ctx.restore();
  }

  function drawGary(ctx, gary, fenceY, time) {
    if (!gary || gary.pop <= 0.01) return;
    ctx.save();
    ctx.translate(gary.x, fenceY + (1 - gary.pop) * 95);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;

    // Friendly polo shoulders
    ctx.fillStyle = '#3B82F6';
    roundRect(ctx, -30, -12, 60, 55, 16);
    ctx.fill();
    ctx.stroke();

    // White collar
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(-12, -12);
    ctx.lineTo(0, 6);
    ctx.lineTo(12, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Enthusiastic waving arm!
    const wave = Math.sin(time * 14) * 0.35;
    ctx.save();
    ctx.translate(28, -2);
    ctx.rotate(-0.6 + wave);
    ctx.fillStyle = '#F4C29F';
    roundRect(ctx, -6, -42, 13, 44, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -45, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Head
    ctx.fillStyle = '#F4C29F';
    ctx.beginPath();
    ctx.arc(0, -38, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Friendly dad hair
    ctx.fillStyle = '#92400E';
    ctx.beginPath();
    ctx.arc(0, -45, 24, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.stroke();

    // Sunglasses pushed up on forehead!
    ctx.fillStyle = '#1E293B';
    roundRect(ctx, -18, -56, 15, 9, 3);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 3, -56, 15, 9, 3);
    ctx.fill();
    ctx.stroke();

    // Friendly eyes
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-8, -39, 3, 0, Math.PI * 2);
    ctx.arc(8, -39, 3, 0, Math.PI * 2);
    ctx.fill();

    // Glorious dad mustache!
    ctx.fillStyle = '#78350F';
    ctx.beginPath();
    ctx.ellipse(-6, -28, 8, 4, -0.15, 0, Math.PI * 2);
    ctx.ellipse(6, -28, 8, 4, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Big grin
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(0, -24, 9, 0.1, Math.PI - 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Speech bubble when active
    if (gary.quote && gary.pop > 0.45) {
      ctx.save();
      ctx.translate(0, -96);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      const bw = 200;
      const bh = 42;
      roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 14);
      ctx.fill();
      ctx.stroke();
      // Pointer tail
      ctx.beginPath();
      ctx.moveTo(-10, bh / 2 - 2);
      ctx.lineTo(0, bh / 2 + 12);
      ctx.lineTo(10, bh / 2 - 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-10, bh / 2 - 4, 20, 5);

      ctx.fillStyle = INK;
      ctx.font = '900 14px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(gary.quote, 0, 5);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawChihuahua(ctx, dog, groundY, time) {
    if (!dog || !dog.active) return;
    ctx.save();
    const hop = Math.abs(Math.sin(time * 22)) * 10;
    ctx.translate(dog.x, groundY - 4 - hop);
    ctx.scale(dog.dir, 1);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;

    // Shadow
    ctx.fillStyle = 'rgba(35,27,22,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 6 + hop, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blurring legs
    const legSwing = Math.sin(time * 28) * 6;
    ctx.fillStyle = '#D9A066';
    roundRect(ctx, -12 + legSwing, -4, 5, 13, 2);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, 6 - legSwing, -4, 5, 13, 2);
    ctx.fill();
    ctx.stroke();

    // Tiny torso
    ctx.fillStyle = '#E5B27A';
    ctx.beginPath();
    ctx.ellipse(0, -10, 16, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Wagging tail
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.quadraticCurveTo(-24, -24 + Math.sin(time * 32) * 5, -18, -28);
    ctx.stroke();

    // Red collar
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(8, -16);
    ctx.lineTo(13, -8);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;

    // Oversized chihuahua head
    ctx.fillStyle = '#E5B27A';
    ctx.beginPath();
    ctx.arc(14, -22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Giant triangular ears!
    ctx.fillStyle = '#D99B5E';
    ctx.beginPath();
    ctx.moveTo(6, -30);
    ctx.lineTo(-2, -48);
    ctx.lineTo(14, -33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(17, -31);
    ctx.lineTo(25, -49);
    ctx.lineTo(24, -28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Giant bug eye!
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(19, -24, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(20.5, -24, 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Yapping mouth
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.ellipse(25, -18, 4.5, 3 + Math.abs(Math.sin(time * 24)) * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Comic "ARF!" text
    if (Math.sin(time * 16) > 0.2) {
      ctx.save();
      ctx.translate(dog.x + dog.dir * 24, groundY - 62);
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.4;
      ctx.font = '900 15px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('ARF!', 0, 0);
      ctx.fillText('ARF!', 0, 0);
      ctx.restore();
    }
  }

  function drawSprinkler(ctx, spr, groundY, time) {
    if (!spr) return;
    ctx.save();
    ctx.translate(spr.x, groundY - 26);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;

    // Brass lawn sprinkler base on grass strip
    ctx.fillStyle = '#EAB308';
    roundRect(ctx, -18, -6, 36, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#64748B';
    roundRect(ctx, -8, -14, 16, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Sweeping shimmering water fan
    const sweep = Math.sin(time * 3.1);
    const active = Math.abs(sweep) < 0.72;
    if (active) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = 2.5;
      for (let i = -3; i <= 3; i++) {
        const ang = -Math.PI / 2 + sweep * 0.55 + i * 0.08;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.quadraticCurveTo(
          Math.cos(ang) * 48,
          -14 + Math.sin(ang) * 90,
          Math.cos(ang) * 95 + i * 10,
          28
        );
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawHero(ctx, hero, state) {
    const time = state.time;
    const tilt = hero.tilt;
    const strain = hero.strain; // 0..1 finger purple level
    const walkCycle = hero.walkPhase;
    const isMoving = hero.speed > 12;

    // Count items per arm for droop visuals
    const leftItems = hero.carried.filter(function (c) { return c.attach === 'left'; });
    const rightItems = hero.carried.filter(function (c) { return c.attach === 'right'; });
    const headItem = hero.carried.find(function (c) { return c.attach === 'head'; });
    const mouthItem = hero.carried.find(function (c) { return c.attach === 'mouth'; });

    const leftWeight = leftItems.reduce(function (s, c) { return s + c.item.weight; }, 0);
    const rightWeight = rightItems.reduce(function (s, c) { return s + c.item.weight; }, 0);

    ctx.save();
    ctx.translate(hero.x, hero.groundY);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;

    // Ground contact shadow
    ctx.fillStyle = 'rgba(35, 27, 22, 0.24)';
    ctx.beginPath();
    ctx.ellipse(tilt * 34, 4, 34 + Math.abs(tilt) * 18, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Waddling legs
    const strideL = isMoving ? Math.sin(walkCycle) * 16 : 0;
    const liftL = isMoving ? Math.max(0, -Math.cos(walkCycle)) * 10 : 0;
    const strideR = isMoving ? Math.sin(walkCycle + Math.PI) * 16 : 0;
    const liftR = isMoving ? Math.max(0, -Math.cos(walkCycle + Math.PI)) * 10 : 0;
    const bobY = isMoving ? Math.abs(Math.sin(walkCycle)) * 5 : Math.sin(time * 2.8) * 1.5;

    function drawLeg(hipX, footX, liftY) {
      // Calf
      ctx.strokeStyle = '#F5C5A3';
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(hipX, -42 - bobY);
      ctx.lineTo(footX, -10 - liftY);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(hipX - 5, -42 - bobY);
      ctx.lineTo(footX - 5, -10 - liftY);
      ctx.moveTo(hipX + 5, -42 - bobY);
      ctx.lineTo(footX + 5, -10 - liftY);
      ctx.stroke();

      // Red sneaker
      ctx.fillStyle = '#E03E36';
      ctx.beginPath();
      ctx.moveTo(footX - 10, -10 - liftY);
      ctx.lineTo(footX + 16, -10 - liftY);
      ctx.quadraticCurveTo(footX + 20, -2 - liftY, footX + 14, -liftY);
      ctx.lineTo(footX - 10, -liftY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // White sole
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, footX - 10, -4 - liftY, 26, 4.5, 2);
      ctx.fill();
      ctx.stroke();
    }

    drawLeg(-9, -10 + strideL, liftL);
    drawLeg(9, 10 + strideR, liftR);

    // Upper body pivot at hips!
    ctx.save();
    ctx.translate(0, -46 - bobY);
    ctx.rotate(tilt);

    // Khaki shorts
    ctx.fillStyle = '#D6B88D';
    roundRect(ctx, -20, -6, 40, 22, 7);
    ctx.fill();
    ctx.stroke();

    // Weekend striped shirt torso
    ctx.fillStyle = '#38A3A5';
    roundRect(ctx, -21, -64, 42, 62, 13);
    ctx.fill();
    ctx.stroke();

    // Horizontal sunny stripes on shirt
    ctx.fillStyle = '#FFF7D6';
    ctx.fillRect(-19, -48, 38, 7);
    ctx.fillRect(-19, -31, 38, 7);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    roundRect(ctx, -21, -64, 42, 62, 13);
    ctx.stroke();

    // Helper to draw rubbery drooping arm + purple hand + hanging grocery items
    function drawArmAndBags(side, items, weight) {
      const dir = side === 'left' ? -1 : 1;
      // Rubber arm noodle (reaches wider when carrying more bags so every item pops!)
      const spread = Math.min(26, items.length * 4.5);
      const droop = Math.min(30, weight * 0.8);
      const tremble = (weight > 12 ? Math.sin(time * 28 + dir) * Math.min(3.2, weight * 0.075) : 0);
      const shoulderX = dir * 20;
      const shoulderY = -52;
      const elbowX = dir * (44 + spread * 0.55);
      const elbowY = -36 + droop * 0.6 + tremble;
      const handX = dir * (64 + spread);
      const handY = -28 + droop + tremble;

      // Rubber arm noodle
      ctx.strokeStyle = INK;
      ctx.lineWidth = 16;
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.quadraticCurveTo(elbowX, elbowY, handX, handY);
      ctx.stroke();

      ctx.strokeStyle = '#F5C5A3';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(shoulderX, shoulderY);
      ctx.quadraticCurveTo(elbowX, elbowY, handX, handY);
      ctx.stroke();

      // Shirt sleeve cuff
      ctx.fillStyle = '#38A3A5';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(shoulderX + dir * 5, shoulderY + 3, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Circulation-deprived hand!
      const hCol = getHandColor(items.length > 0 ? strain : 0);
      ctx.fillStyle = hCol;
      ctx.beginPath();
      ctx.arc(handX, handY, 9.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // If in DOOR_LOCK mode and right arm, extend the trembling purple pinky with brass key!
      if (state.phase === 'DOOR_LOCK' && side === 'right') {
        ctx.save();
        ctx.translate(handX + 8, handY - 3);
        ctx.fillStyle = hCol;
        roundRect(ctx, 0, -4, 18, 7, 3.5);
        ctx.fill();
        ctx.stroke();
        // Shiny brass house key!
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(16, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        roundRect(ctx, 20, -2.5, 16, 5, 1.5);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Draw each carried grocery item suspended along forearm!
      items.forEach(function (entry, idx) {
        const t = items.length === 1 ? 0.88 : 0.42 + (idx / Math.max(1, items.length - 1)) * 0.56;
        // Point along quadratic curve
        const omt = 1 - t;
        const px = omt * omt * shoulderX + 2 * omt * t * elbowX + t * t * handX;
        const py = omt * omt * shoulderY + 2 * omt * t * elbowY + t * t * handY;

        ctx.save();
        ctx.translate(px, py + 4);
        // Counter-rotate half of hero tilt + real pendulum swing!
        ctx.rotate(-tilt * 0.65 + (entry.swing || 0));
        // Slight vertical stagger so packed bags are all clearly readable!
        const dropOffset = 34 + (idx % 2) * 16 + (entry.item.id === 'goldfish' ? 12 : 0);
        ctx.translate(0, dropOffset);
        drawItem(ctx, entry.item.id, {
          scale: 0.92,
          bagged: true,
          grip: entry.grip,
          time: time
        });
        ctx.restore();
      });
    }

    drawArmAndBags('left', leftItems, leftWeight);
    drawArmAndBags('right', rightItems, rightWeight);

    // HEAD!
    ctx.save();
    ctx.translate(0, -86);
    const headBob = Math.sin(time * 9) * (Math.abs(tilt) * 0.08);
    ctx.rotate(headBob);

    // Neck
    ctx.fillStyle = '#EAB592';
    roundRect(ctx, -7, 14, 14, 14, 4);
    ctx.fill();
    ctx.stroke();

    // Head circle (flushes slightly redder under extreme strain!)
    ctx.fillStyle = lerpColor('#F5C5A3', '#F59E8B', Math.min(1, strain * 0.7 + Math.abs(tilt) * 0.3));
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bouncy messy hair tuft (solid clean silhouette, zero gaps)
    ctx.fillStyle = '#4A2E1B';
    ctx.beginPath();
    ctx.arc(0, -4, 26.5, Math.PI * 1.06, Math.PI * 1.94);
    ctx.quadraticCurveTo(16, -22, 6, -24);
    ctx.quadraticCurveTo(-4, -21, -14, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Playful cowlick tuft on top
    ctx.beginPath();
    ctx.moveTo(-10, -25);
    ctx.quadraticCurveTo(-4, -40, 8, -32);
    ctx.quadraticCurveTo(2, -28, 12, -26);
    ctx.quadraticCurveTo(0, -21, -10, -25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Facial expressions!
    const expr = hero.expression || 'smug';
    const lookX = Math.max(-3, Math.min(3, tilt * 5 + 1.5));

    if (expr === 'wipeout') {
      // Dizzy X eyes
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      [-9, 9].forEach(function (ex) {
        ctx.beginPath();
        ctx.moveTo(ex - 4, -5);
        ctx.lineTo(ex + 4, 3);
        ctx.moveTo(ex + 4, -5);
        ctx.lineTo(ex - 4, 3);
        ctx.stroke();
      });
    } else {
      const eyeR = (expr === 'panic' || expr === 'cactus_ouch' || expr === 'gary_fake_smile') ? 6.5 : 5;
      [-9, 9].forEach(function (ex) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ex, -2, eyeR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = INK;
        const pupilR = (expr === 'panic' || expr === 'cactus_ouch') ? 1.8 : 2.6;
        ctx.beginPath();
        ctx.arc(ex + lookX, -2, pupilR, 0, Math.PI * 2);
        ctx.fill();
      });

      // Expressive eyebrows
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      if (expr === 'effort' || expr === 'panic') {
        ctx.beginPath();
        ctx.moveTo(-15, -10);
        ctx.lineTo(-4, -7);
        ctx.moveTo(15, -10);
        ctx.lineTo(4, -7);
        ctx.stroke();
      } else if (expr === 'smug' || expr === 'victory') {
        ctx.beginPath();
        ctx.moveTo(-14, -10);
        ctx.quadraticCurveTo(-9, -14, -4, -10);
        ctx.moveTo(4, -10);
        ctx.quadraticCurveTo(9, -14, 14, -10);
        ctx.stroke();
      }
    }

    // Mouth (or Baguette clamped in teeth!)
    if (mouthItem) {
      // Wide clenched teeth clamping the 4-ft baguette!
      ctx.save();
      ctx.translate(2, 11);
      ctx.rotate(Math.sin(time * 7) * 0.05 + (mouthItem.swing || 0) * 0.25);
      drawItem(ctx, mouthItem.item.id, { scale: 1.08, time: time });
      ctx.restore();
    } else if (expr === 'gary_fake_smile') {
      // Giant horrifyingly strained teeth grin!
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, -12, 6, 24, 11, 5);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-12, 11.5);
      ctx.lineTo(12, 11.5);
      ctx.stroke();
    } else if (expr === 'panic' || expr === 'cactus_ouch') {
      ctx.fillStyle = '#991B1B';
      ctx.beginPath();
      ctx.ellipse(1, 11, 7, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (expr === 'effort') {
      // Gritting teeth!
      ctx.fillStyle = '#FFFFFF';
      roundRect(ctx, -9, 7, 18, 7, 3);
      ctx.fill();
      ctx.stroke();
      for (let tx = -5; tx <= 5; tx += 5) {
        ctx.beginPath();
        ctx.moveTo(tx, 7);
        ctx.lineTo(tx, 14);
        ctx.stroke();
      }
    } else if (expr === 'wipeout') {
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.arc(3, 13, 6, 0, Math.PI);
      ctx.fill();
      ctx.stroke();
    } else {
      // Confident cocky smirk!
      ctx.beginPath();
      ctx.arc(2, 6, 9, 0.2, Math.PI * 0.78);
      ctx.stroke();
    }

    // Sweat drops when straining!
    if (strain > 0.25 || Math.abs(tilt) > 0.35) {
      ctx.fillStyle = '#38BDF8';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      const dropY = (time * 38) % 18;
      ctx.beginPath();
      ctx.moveTo(-25, -14 + dropY);
      ctx.quadraticCurveTo(-29, -6 + dropY, -25, -4 + dropY);
      ctx.quadraticCurveTo(-21, -6 + dropY, -25, -14 + dropY);
      ctx.fill();
      ctx.stroke();
    }

    // Head-balanced item (Watermelon perched precariously on skull!)
    if (headItem) {
      ctx.save();
      const slideX = tilt * 22 + (headItem.swing || 0) * 14;
      ctx.translate(slideX, -42);
      ctx.rotate(tilt * 0.55 + (headItem.swing || 0) * 0.5);
      drawItem(ctx, headItem.item.id, { scale: 1.0, grip: headItem.grip, time: time });
      ctx.restore();
    }

    ctx.restore(); // end head
    ctx.restore(); // end torso pivot

    // Comic shout bubble cleanly ABOVE the balance arc!
    if (hero.shoutText && hero.shoutTimer > 0) {
      ctx.save();
      const sy = -246 - (headItem ? 38 : 0);
      ctx.translate(tilt * 42, sy);
      ctx.fillStyle = hero.shoutBg || '#FEF08A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.font = '900 15px "Trebuchet MS", sans-serif';
      const tw = Math.max(96, ctx.measureText(hero.shoutText).width + 26);
      roundRect(ctx, -tw / 2, -20, tw, 34, 12);
      ctx.fill();
      ctx.stroke();
      // Tiny speech tail pointing down toward hero
      ctx.beginPath();
      ctx.moveTo(-7, 13);
      ctx.lineTo(0, 22);
      ctx.lineTo(7, 13);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hero.shoutBg || '#FEF08A';
      ctx.fillRect(-7, 11, 14, 4);

      ctx.fillStyle = INK;
      ctx.textAlign = 'center';
      ctx.fillText(hero.shoutText, 0, 2);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawBalanceArc(ctx, x, y, tilt, maxTilt) {
    ctx.save();
    ctx.translate(x, y);
    const r = 46;
    const startA = -Math.PI * 0.85;
    const endA = -Math.PI * 0.15;

    // Background track
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(35, 27, 22, 0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, r, startA, endA);
    ctx.stroke();

    // Colored zones: red -> yellow -> green -> yellow -> red
    const zones = [
      { a0: -0.85, a1: -0.68, col: '#EF4444' },
      { a0: -0.68, a1: -0.58, col: '#F59E0B' },
      { a0: -0.58, a1: -0.42, col: '#22C55E' },
      { a0: -0.42, a1: -0.32, col: '#F59E0B' },
      { a0: -0.32, a1: -0.15, col: '#EF4444' }
    ];
    ctx.lineWidth = 6.5;
    zones.forEach(function (z) {
      ctx.strokeStyle = z.col;
      ctx.beginPath();
      ctx.arc(0, 0, r, z.a0 * Math.PI, z.a1 * Math.PI);
      ctx.stroke();
    });

    // Pointer indicator
    const norm = Math.max(-1, Math.min(1, tilt / maxTilt));
    const ptrA = -Math.PI / 2 + norm * (Math.PI * 0.35);
    const px = Math.cos(ptrA) * r;
    const py = Math.sin(ptrA) * r;
    ctx.fillStyle = Math.abs(norm) > 0.65 ? '#EF4444' : '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(px, py, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  function drawDoorLockZoom(ctx, cx, cy, lockOffset, progress, lockedIn) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    // Zoom circle backdrop
    ctx.fillStyle = '#2E7D7B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Brass lock cylinder
    ctx.fillStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Keyhole slot
    ctx.fillStyle = lockedIn ? '#22C55E' : '#1E1B18';
    ctx.beginPath();
    ctx.arc(0, -6, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-5, -2);
    ctx.lineTo(5, -2);
    ctx.lineTo(8, 16);
    ctx.lineTo(-8, 16);
    ctx.closePath();
    ctx.fill();

    // Progress ring around outer edge
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(0, 0, 68, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.stroke();

    // Trembling key tip guided by balance!
    const kx = lockOffset * 58;
    const ky = Math.abs(lockOffset) * 18;
    ctx.save();
    ctx.translate(kx, ky);
    ctx.fillStyle = '#FEF08A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9333EA';
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Label banner
    ctx.fillStyle = lockedIn ? '#4ADE80' : '#FEF08A';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    roundRect(ctx, -86, -104, 172, 28, 9);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lockedIn ? 'HOLD STEADY... CLICK!' : 'AIM KEY WITH BALANCE!', 0, -85);

    ctx.restore();
  }

  function drawMessDecal(ctx, d) {
    ctx.save();
    ctx.translate(d.x, d.y);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;

    if (d.type === 'eggs') {
      // Two sunny-side-up fried eggs on driveway!
      [-12, 12].forEach(function (ox, idx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.ellipse(ox, idx * 4 - 2, 15, 8, 0.1 * idx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.ellipse(ox + 1, idx * 4 - 3, 6, 4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
    } else if (d.type === 'watermelon') {
      ctx.fillStyle = '#FB7185';
      ctx.beginPath();
      ctx.ellipse(0, 0, 28, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Rind wedge
      ctx.fillStyle = '#22A047';
      ctx.beginPath();
      ctx.arc(-8, -4, 14, 0.2, Math.PI - 0.2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#F43F5E';
      ctx.beginPath();
      ctx.arc(-8, -4, 10, 0.25, Math.PI - 0.25);
      ctx.fill();
    } else if (d.type === 'milk') {
      ctx.fillStyle = '#F8FAFC';
      ctx.beginPath();
      ctx.ellipse(0, 0, 32, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (d.type === 'tp') {
      // Unspooled white toilet paper ribbon!
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(-45, 2);
      ctx.quadraticCurveTo(-15, -8, 15, 2);
      ctx.quadraticCurveTo(35, 8, 52, -2);
      ctx.lineTo(52, 8);
      ctx.quadraticCurveTo(35, 16, 15, 10);
      ctx.quadraticCurveTo(-15, 2, -45, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (d.type === 'goldfish') {
      ctx.fillStyle = '#7DD3FC';
      ctx.beginPath();
      ctx.ellipse(0, 2, 24, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FB923C';
      ctx.beginPath();
      ctx.ellipse(0, -1, 7, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = d.color || '#D97706';
      ctx.beginPath();
      ctx.ellipse(0, 0, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Standalone high-res thermal receipt PNG exporter (zero network requests!)
  function renderReceiptPNG(data) {
    const W = 620;
    const rows = data.lines.length;
    const H = Math.max(660, 440 + rows * 32);
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const ctx = c.getContext('2d');

    // Warm desk surface backdrop
    ctx.fillStyle = '#E8DFCF';
    ctx.fillRect(0, 0, W, H);

    const padX = 44;
    const padY = 30;
    const rw = W - padX * 2;
    const rh = H - padY * 2;

    // Paper drop shadow
    ctx.fillStyle = 'rgba(35, 27, 22, 0.16)';
    ctx.fillRect(padX + 10, padY + 12, rw, rh);

    // Jagged receipt paper silhouette
    ctx.fillStyle = '#FFFDF5';
    ctx.beginPath();
    const teeth = 26;
    const step = rw / teeth;
    ctx.moveTo(padX, padY + 10);
    for (let i = 0; i < teeth; i++) {
      ctx.lineTo(padX + i * step + step * 0.5, padY);
      ctx.lineTo(padX + (i + 1) * step, padY + 10);
    }
    ctx.lineTo(padX + rw, padY + rh - 10);
    for (let i = teeth; i > 0; i--) {
      ctx.lineTo(padX + i * step - step * 0.5, padY + rh);
      ctx.lineTo(padX + (i - 1) * step, padY + rh - 10);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#D6CEBC';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Crisp thermal printer monospace typography
    ctx.fillStyle = '#231B16';
    let y = padY + 52;
    ctx.textAlign = 'center';
    ctx.font = '900 30px "Courier New", Consolas, monospace';
    ctx.fillText('PRIDE MART #001', W / 2, y);
    y += 26;
    ctx.font = 'bold 16px "Courier New", Consolas, monospace';
    ctx.fillText('ONE TRIP ONLY - NEVER TWO TRIPS', W / 2, y);
    y += 22;
    ctx.font = '14px "Courier New", Consolas, monospace';
    ctx.fillStyle = '#6B5E52';
    ctx.fillText(data.timestamp, W / 2, y);
    y += 24;

    ctx.fillStyle = '#231B16';
    ctx.font = 'bold 15px "Courier New", Consolas, monospace';
    ctx.fillText('-----------------------------------------', W / 2, y);
    y += 28;

    // Itemized lines
    ctx.font = 'bold 16px "Courier New", Consolas, monospace';
    data.lines.forEach(function (line) {
      ctx.textAlign = 'left';
      ctx.fillStyle = line.bad ? '#B91C1C' : '#231B16';
      ctx.fillText(line.left, padX + 28, y);
      ctx.textAlign = 'right';
      ctx.fillText(line.right, padX + rw - 28, y);
      y += 30;
    });

    y += 6;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#231B16';
    ctx.font = 'bold 15px "Courier New", Consolas, monospace';
    ctx.fillText('=========================================', W / 2, y);
    y += 30;

    const summary = [
      ['ITEMS SAVED:', data.savedCount + ' / ' + data.totalCount],
      ['WEIGHT HAULED:', data.savedWeight.toFixed(1) + ' LBS'],
      ['VALUE SAVED:', '$' + data.savedValue.toFixed(2)],
      ['TRIPS TAKEN:', data.rank.trips]
    ];
    ctx.font = '900 18px "Courier New", Consolas, monospace';
    summary.forEach(function (row) {
      ctx.textAlign = 'left';
      ctx.fillText(row[0], padX + 28, y);
      ctx.textAlign = 'right';
      ctx.fillText(row[1], padX + rw - 28, y);
      y += 28;
    });

    y += 12;
    ctx.textAlign = 'center';
    ctx.font = 'bold 14px "Courier New", Consolas, monospace';
    ctx.fillStyle = '#57534E';
    ctx.fillText('MEDICAL DIAGNOSIS:', W / 2, y);
    y += 22;
    ctx.fillStyle = '#231B16';
    ctx.font = 'bold 16px "Courier New", Consolas, monospace';
    ctx.fillText(data.rank.diagnosis.toUpperCase(), W / 2, y);
    y += 46;

    // Giant tilted ink stamp!
    ctx.save();
    ctx.translate(W / 2, y);
    ctx.rotate(-0.07);
    ctx.strokeStyle = data.rank.stampColor;
    ctx.fillStyle = data.rank.stampColor;
    ctx.lineWidth = 5;
    roundRect(ctx, -210, -28, 420, 56, 8);
    ctx.stroke();
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(data.rank.stamp, 0, 8);
    ctx.restore();

    y += 58;
    // Decorative thermal barcode
    const bx = W / 2 - 140;
    ctx.fillStyle = '#231B16';
    for (let i = 0; i < 48; i++) {
      const bw = ((i * 17 + data.savedCount * 7) % 4 === 0) ? 5 : 2;
      if ((i * 13 + 3) % 3 !== 0) {
        ctx.fillRect(bx + i * 5.8, y, bw, 34);
      }
    }
    y += 52;
    ctx.font = 'bold 13px "Courier New", Consolas, monospace';
    ctx.fillStyle = '#78716C';
    ctx.fillText('THANK YOU FOR REFUSING A 2ND TRIP', W / 2, y);

    return c.toDataURL('image/png');
  }

  OneTrip.Art = {
    INK: INK,
    roundRect: roundRect,
    drawItem: drawItem,
    getItemIconURL: getItemIconURL,
    drawCloud: drawCloud,
    drawHatchbackCar: drawHatchbackCar,
    drawPorchAndHouse: drawPorchAndHouse,
    drawGary: drawGary,
    drawChihuahua: drawChihuahua,
    drawSprinkler: drawSprinkler,
    drawHero: drawHero,
    drawBalanceArc: drawBalanceArc,
    drawDoorLockZoom: drawDoorLockZoom,
    drawMessDecal: drawMessDecal,
    renderReceiptPNG: renderReceiptPNG
  };
})(window);
