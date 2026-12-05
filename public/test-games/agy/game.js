(function (global) {
  'use strict';

  const OneTrip = (global.OneTrip = global.OneTrip || {});
  const Art = OneTrip.Art;
  const Audio = OneTrip.audio;

  // World constants
  const VH = 720;
  const GROUND_Y = 560;
  const FENCE_Y = 448;
  const CAR_X = 200;
  const START_X = 385;
  const GOAL_X = 2160;
  const MAX_TILT = 1.02;

  // DOM refs
  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const btnMute = document.getElementById('btn-mute');
  const muteIcon = document.getElementById('mute-icon');

  const screenTitle = document.getElementById('screen-title');
  const btnPlay = document.getElementById('btn-play');
  const bestBanner = document.getElementById('best-banner');

  const screenLoad = document.getElementById('screen-load');
  const loadCountEl = document.getElementById('load-count');
  const loadWeightEl = document.getElementById('load-weight');
  const loadValueEl = document.getElementById('load-value');
  const loadBalancePill = document.getElementById('load-balance-pill');
  const trunkGrid = document.getElementById('trunk-grid');
  const btnClear = document.getElementById('btn-clear');
  const btnTakeAll = document.getElementById('btn-take-all');
  const btnWalk = document.getElementById('btn-walk');

  const hudWalk = document.getElementById('hud-walk');
  const progressFill = document.getElementById('progress-fill');
  const progressDot = document.getElementById('progress-dot');
  const walkItemsEl = document.getElementById('walk-items');
  const walkWeightEl = document.getElementById('walk-weight');
  const walkValueEl = document.getElementById('walk-value');
  const hazardBanner = document.getElementById('hazard-banner');
  const garyPrompt = document.getElementById('gary-prompt');
  const btnRefuseGary = document.getElementById('btn-refuse-gary');
  const garyBtnText = document.getElementById('gary-btn-text');
  const garyTimerBar = document.getElementById('gary-timer-bar');
  const btnLeanLeft = document.getElementById('btn-lean-left');
  const btnLeanRight = document.getElementById('btn-lean-right');

  const screenReceipt = document.getElementById('screen-receipt');
  const receiptDateEl = document.getElementById('receipt-date');
  const receiptItemsEl = document.getElementById('receipt-items');
  const receiptTotalsEl = document.getElementById('receipt-totals');
  const receiptDiagEl = document.getElementById('receipt-diag');
  const receiptStampEl = document.getElementById('receipt-stamp');
  const receiptBarcodeEl = document.getElementById('receipt-barcode');
  const btnAgain = document.getElementById('btn-again');
  const btnCopy = document.getElementById('btn-copy');
  const btnSavePng = document.getElementById('btn-save-png');
  const copyToast = document.getElementById('copy-toast');

  // Persistent best haul (safe try/catch for restricted iframes/file://)
  function loadBest() {
    try {
      const raw = global.localStorage.getItem('onetrip_best_v1');
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveBest(weight, value, count) {
    try {
      const cur = loadBest();
      if (!cur || weight > cur.weight || (weight === cur.weight && value > cur.value)) {
        global.localStorage.setItem('onetrip_best_v1', JSON.stringify({
          weight: Number(weight.toFixed(1)),
          value: Number(value.toFixed(2)),
          count: count
        }));
      }
    } catch (e) {}
  }

  function refreshBestBanner() {
    const b = loadBest();
    if (b && b.weight > 0) {
      bestBanner.textContent = 'BEST ONE-TRIP HAUL: ' + b.weight.toFixed(1) + ' LBS (' + b.count + ' ITEMS • $' + b.value.toFixed(2) + ')';
      bestBanner.classList.remove('hidden');
    } else {
      bestBanner.classList.add('hidden');
    }
  }

  // Input state
  const input = {
    keyLeft: false,
    keyRight: false,
    btnLeft: false,
    btnRight: false,
    canvasDir: 0
  };

  function getSteer() {
    let s = 0;
    if (input.keyLeft || input.btnLeft) s -= 1;
    if (input.keyRight || input.btnRight) s += 1;
    if (s === 0 && input.canvasDir !== 0) s = input.canvasDir;
    return s;
  }

  // Decorative background objects (deterministic suburban charm)
  const clouds = [
    { x: 180, y: 95, s: 1.05, spd: 8 },
    { x: 640, y: 130, s: 0.85, spd: 6 },
    { x: 1120, y: 82, s: 1.2, spd: 9 },
    { x: 1680, y: 120, s: 0.95, spd: 7 },
    { x: 2240, y: 90, s: 1.1, spd: 8 }
  ];

  const bgHouses = [
    { x: 140, w: 170, h: 115, wall: '#FDE68A', roof: '#D97757' },
    { x: 560, w: 195, h: 130, wall: '#DBEAFE', roof: '#64748B' },
    { x: 1030, w: 165, h: 110, wall: '#FCE7F3', roof: '#9F6B6B' },
    { x: 1510, w: 185, h: 125, wall: '#DCFCE7', roof: '#7C624A' }
  ];

  const bgTrees = [370, 820, 1290, 1790, 2480];

  // Main state
  const state = {
    phase: 'TITLE', // TITLE | LOAD | WALK | DOOR_LOCK | VICTORY_ANIM | WIPEOUT_ANIM | RECEIPT
    time: 0,
    camX: 0,
    camOffsetY: 0,
    shake: 0,
    doorOpen: 0,
    lockProgress: 0,
    lockJiggleTimer: 0,
    phaseTimer: 0,
    trunkBounce: 0,
    takeAllQueue: [],
    takeAllTimer: 0,

    // Hero
    hero: {
      x: START_X,
      groundY: GROUND_Y,
      tilt: 0,
      tiltVel: 0,
      speed: 0,
      walkPhase: 0,
      lastStepSin: 0,
      strain: 0,
      expression: 'smug',
      exprTimer: 0,
      shoutText: '',
      shoutTimer: 0,
      shoutBg: '#FEF08A',
      carried: [], // { item, attach: 'left'|'right'|'head'|'mouth', grip, swing, swingVel }
      initialItems: [] // snapshot at walk start for receipt
    },

    // Hazards & Comedy Events
    wind: {
      active: false,
      dir: 1,
      strength: 0,
      timer: 0,
      triggered1: false,
      triggered2: false
    },
    chihuahua: {
      active: false,
      triggered: false,
      bumped: false,
      x: 0,
      dir: -1
    },
    sprinkler: {
      x: 1520,
      splashed: false
    },
    gary: {
      active: false,
      x: 0,
      pop: 0,
      quote: '',
      timer: 0,
      maxTimer: 3.1,
      triggered1: false,
      triggered2: false,
      refusedCount: 0,
      helpedCount: 0,
      helpedItems: [],
      leaving: false
    },
    cactusCooldown: 0,

    // Receipts & visual FX
    droppedLog: {}, // itemId -> { status, byGary }
    decals: [],
    flyingItems: [],
    particles: [],
    lastReceipt: null
  };

  // ==================== ITEM LOADING HELPERS ====================
  function getArmWeights() {
    let lw = 0;
    let rw = 0;
    let total = 0;
    let val = 0;
    state.hero.carried.forEach(function (c) {
      total += c.item.weight;
      val += c.item.price;
      if (c.attach === 'left') lw += c.item.weight;
      if (c.attach === 'right') rw += c.item.weight;
    });
    return { left: lw, right: rw, total: total, value: val };
  }

  function chooseAttachSlot(item) {
    const carried = state.hero.carried;
    if (item.slot === 'head' && !carried.some(function (c) { return c.attach === 'head'; })) {
      return 'head';
    }
    if (item.slot === 'mouth' && !carried.some(function (c) { return c.attach === 'mouth'; })) {
      return 'mouth';
    }
    const w = getArmWeights();
    // Place on lighter arm (break ties alternating nicely)
    if (Math.abs(w.left - w.right) < 0.01) {
      const lCount = carried.filter(function (c) { return c.attach === 'left'; }).length;
      const rCount = carried.filter(function (c) { return c.attach === 'right'; }).length;
      return lCount <= rCount ? 'left' : 'right';
    }
    return w.left <= w.right ? 'left' : 'right';
  }

  function isItemPicked(id) {
    return state.hero.carried.some(function (c) { return c.item.id === id; });
  }

  function addItemToHero(item) {
    if (isItemPicked(item.id)) return false;
    const attach = chooseAttachSlot(item);
    state.hero.carried.push({
      item: item,
      attach: attach,
      grip: 1.0,
      swing: (attach === 'left' ? -0.35 : 0.35),
      swingVel: 0
    });
    state.trunkBounce = 1.6;
    // Playful weight jolt!
    const nudge = attach === 'left' ? -1 : (attach === 'right' ? 1 : (Math.random() < 0.5 ? -0.4 : 0.4));
    state.hero.tiltVel += nudge * Math.min(1.6, 0.35 + item.weight * 0.06);
    Audio.playGrab(item.weight);

    if (attach === 'head') {
      heroShout('ON THE HEAD!', '#BBF7D0', 1.1);
    } else if (attach === 'mouth') {
      heroShout('IN THE TEETH!', '#FEF08A', 1.1);
    } else if (item.weight >= 15) {
      heroShout('OH BOY... HEAVY!', '#FED7AA', 1.1);
    }
    updateLoadUI();
    return true;
  }

  function removeItemFromHero(id) {
    const idx = state.hero.carried.findIndex(function (c) { return c.item.id === id; });
    if (idx === -1) return;
    state.hero.carried.splice(idx, 1);
    Audio.playRemove();
    updateLoadUI();
  }

  function toggleItem(id) {
    if (state.phase !== 'LOAD') return;
    Audio.ensure();
    if (isItemPicked(id)) {
      removeItemFromHero(id);
    } else {
      addItemToHero(OneTrip.ITEMS_BY_ID[id]);
    }
  }

  function heroShout(text, bg, duration) {
    state.hero.shoutText = text;
    state.hero.shoutBg = bg || '#FEF08A';
    state.hero.shoutTimer = duration || 1.4;
  }

  function setHeroExpr(expr, duration) {
    state.hero.expression = expr;
    state.hero.exprTimer = duration || 1.0;
  }

  // ==================== BUILD TRUNK PICKER UI ====================
  const cardEls = {};
  function buildTrunkGrid() {
    trunkGrid.innerHTML = '';
    OneTrip.ITEMS.forEach(function (item) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'item-card';
      btn.setAttribute('role', 'listitem');
      btn.dataset.id = item.id;

      const img = document.createElement('img');
      img.className = 'item-icon';
      img.alt = item.name;
      img.src = Art.getItemIconURL(item.id);

      const name = document.createElement('div');
      name.className = 'item-name';
      name.textContent = item.name;

      const meta = document.createElement('div');
      meta.className = 'item-meta';
      meta.textContent = item.weight.toFixed(1) + ' lb • $' + item.price.toFixed(2);

      const quirk = document.createElement('div');
      quirk.className = 'item-quirk';
      quirk.style.background = item.quirkColor;
      quirk.textContent = item.quirk;

      btn.appendChild(img);
      btn.appendChild(name);
      btn.appendChild(meta);
      btn.appendChild(quirk);

      btn.addEventListener('click', function () {
        toggleItem(item.id);
      });

      trunkGrid.appendChild(btn);
      cardEls[item.id] = btn;
    });
  }

  function updateLoadUI() {
    const w = getArmWeights();
    const count = state.hero.carried.length;
    loadCountEl.textContent = String(count);
    loadWeightEl.textContent = w.total.toFixed(1);
    loadValueEl.textContent = '$' + w.value.toFixed(2);

    const diff = w.right - w.left;
    loadBalancePill.classList.remove('stat-warn');
    if (count === 0) {
      loadBalancePill.textContent = 'EMPTY ARMS';
    } else if (Math.abs(diff) <= 4.5) {
      loadBalancePill.textContent = 'BALANCED';
    } else if (diff < 0) {
      loadBalancePill.textContent = 'HEAVY LEFT (' + Math.abs(diff).toFixed(0) + 'LB)';
      if (Math.abs(diff) > 10) loadBalancePill.classList.add('stat-warn');
    } else {
      loadBalancePill.textContent = 'HEAVY RIGHT (' + Math.abs(diff).toFixed(0) + 'LB)';
      if (Math.abs(diff) > 10) loadBalancePill.classList.add('stat-warn');
    }

    OneTrip.ITEMS.forEach(function (it) {
      const card = cardEls[it.id];
      if (!card) return;
      if (isItemPicked(it.id)) card.classList.add('picked');
      else card.classList.remove('picked');
    });

    btnWalk.disabled = count === 0;
    if (count >= 10) {
      btnWalk.textContent = 'PURE HUBRIS! GO! →';
    } else if (count >= 6) {
      btnWalk.textContent = 'I GOT THIS! →';
    } else {
      btnWalk.textContent = 'WALK TO DOOR →';
    }
  }

  // ==================== PHASE TRANSITIONS ====================
  function showOnlyOverlay(el) {
    [screenTitle, screenLoad, hudWalk, screenReceipt].forEach(function (o) {
      if (o === el) o.classList.remove('hidden');
      else o.classList.add('hidden');
    });
  }

  function resetRoundData() {
    state.hero.x = START_X;
    state.hero.tilt = 0;
    state.hero.tiltVel = 0;
    state.hero.speed = 0;
    state.hero.walkPhase = 0;
    state.hero.strain = 0;
    state.hero.expression = 'smug';
    state.hero.exprTimer = 0;
    state.hero.shoutText = '';
    state.hero.shoutTimer = 0;
    state.hero.carried = [];
    state.hero.initialItems = [];

    state.doorOpen = 0;
    state.lockProgress = 0;
    state.lockJiggleTimer = 0;
    state.shake = 0;
    state.takeAllQueue = [];
    state.takeAllTimer = 0;

    state.wind = { active: false, dir: 1, strength: 0, timer: 0, triggered1: false, triggered2: false };
    state.chihuahua = { active: false, triggered: false, bumped: false, x: 0, dir: -1 };
    state.sprinkler = { x: 1520, splashed: false };
    state.gary = {
      active: false, x: 0, pop: 0, quote: '', timer: 0, maxTimer: 3.1,
      triggered1: false, triggered2: false, refusedCount: 0, helpedCount: 0,
      helpedItems: [], leaving: false
    };
    state.cactusCooldown = 0;
    state.droppedLog = {};
    state.decals = [];
    state.flyingItems = [];
    state.particles = [];
    state.lastReceipt = null;

    hazardBanner.classList.add('hidden');
    garyPrompt.classList.add('hidden');
    copyToast.classList.add('hidden');
    Audio.stopMusic();
  }

  function enterLoadPhase() {
    Audio.ensure();
    resetRoundData();
    state.phase = 'LOAD';
    showOnlyOverlay(screenLoad);
    updateLoadUI();
    // Pre-hook 2 classic starter items? No, let's let player immediately enjoy clicking—
    // actually pre-loading 0 keeps "TAKE ALL 12" & manual picking crystal clear!
    heroShout('LOAD ME UP!', '#FEF08A', 1.6);
  }

  function startWalkPhase() {
    if (state.hero.carried.length === 0) return;
    Audio.ensure();
    state.takeAllQueue = [];
    state.phase = 'WALK';
    state.hero.initialItems = state.hero.carried.map(function (c) {
      return { item: c.item, attach: c.attach };
    });
    state.hero.tilt = (Math.random() < 0.5 ? -1 : 1) * 0.06;
    state.hero.tiltVel = 0;
    showOnlyOverlay(hudWalk);
    Audio.playStartWalk();
    Audio.startMusic();
    heroShout('ONE TRIP ONLY!!', '#BBF7D0', 1.5);
    updateWalkHUD();
  }

  function updateWalkHUD() {
    const prog = Math.max(0, Math.min(1, (state.hero.x - START_X) / (GOAL_X - 24 - START_X)));
    progressFill.style.width = (prog * 100).toFixed(1) + '%';
    progressDot.style.left = (prog * 100).toFixed(1) + '%';
    const w = getArmWeights();
    walkItemsEl.textContent = String(state.hero.carried.length);
    walkWeightEl.textContent = w.total.toFixed(1);
    walkValueEl.textContent = '$' + w.value.toFixed(2);
  }

  // ==================== PARTICLES & DROPPED ITEMS ====================
  function spawnParticles(x, y, count, color, speedMin, speedMax, sizeMin, sizeMax, gravity) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 90,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color: color,
        life: 0.65 + Math.random() * 0.65,
        maxLife: 1.3,
        grav: gravity !== undefined ? gravity : 520,
        rot: Math.random() * Math.PI * 2,
        rotSpd: (Math.random() - 0.5) * 10,
        rect: Math.random() < 0.45
      });
    }
  }

  function spawnConfetti(x, y, count) {
    const cols = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8', '#A855F7', '#FB923C'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 180 + Math.random() * 320;
      state.particles.push({
        x: x,
        y: y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 80,
        size: 6 + Math.random() * 5,
        color: cols[i % cols.length],
        life: 1.5 + Math.random() * 1.1,
        maxLife: 2.6,
        grav: 260,
        rot: Math.random() * Math.PI * 2,
        rotSpd: (Math.random() - 0.5) * 14,
        rect: true
      });
    }
  }

  function dropCarriedEntry(entry, idx, reason) {
    state.hero.carried.splice(idx, 1);
    const it = entry.item;
    const sideDir = entry.attach === 'left' ? -1 : (entry.attach === 'right' ? 1 : (state.hero.tilt < 0 ? -1 : 1));

    state.droppedLog[it.id] = {
      status: reason || it.dropStatus,
      byGary: false
    };

    const startX = state.hero.x + sideDir * 52 + state.hero.tilt * 40;
    const startY = entry.attach === 'head' ? GROUND_Y - 175 : GROUND_Y - 82;

    state.flyingItems.push({
      id: it.id,
      x: startX,
      y: startY,
      vx: sideDir * (110 + Math.random() * 75) + state.hero.speed * 0.35,
      vy: -130 - Math.random() * 90,
      rot: 0,
      rotSpd: sideDir * (7 + Math.random() * 5),
      splatted: false
    });

    // Dramatic whiplash recoil when losing weight from one side!
    if (entry.attach === 'left' || entry.attach === 'right') {
      state.hero.tiltVel -= sideDir * Math.min(1.55, 0.32 + it.weight * 0.085);
    }

    state.shake = Math.max(state.shake, 11);
    Audio.playDrop(it.id);
    heroShout(it.shout, '#FECACA', 1.45);
    setHeroExpr('panic', 1.1);
    updateWalkHUD();
  }

  function triggerYardSaleWipeout() {
    if (state.phase === 'WIPEOUT_ANIM' || state.phase === 'RECEIPT') return;
    state.phase = 'WIPEOUT_ANIM';
    state.phaseTimer = 1.65;
    Audio.stopMusic();
    Audio.playWipeout();
    garyPrompt.classList.add('hidden');
    hazardBanner.classList.add('hidden');

    // Explode EVERY remaining carried item like a cartoon pinata!
    while (state.hero.carried.length > 0) {
      const entry = state.hero.carried.pop();
      const it = entry.item;
      state.droppedLog[it.id] = { status: it.dropStatus, byGary: false };
      const dir = (Math.random() - 0.5) * 2;
      state.flyingItems.push({
        id: it.id,
        x: state.hero.x + dir * 30,
        y: GROUND_Y - 105,
        vx: dir * 240 + (state.hero.tilt > 0 ? 120 : -120),
        vy: -220 - Math.random() * 190,
        rot: 0,
        rotSpd: (Math.random() - 0.5) * 14,
        splatted: false
      });
    }

    state.shake = 22;
    setHeroExpr('wipeout', 3.0);
    heroShout('YARD SALE!!', '#FCA5A5', 2.0);
    updateWalkHUD();
  }

  function triggerVictory() {
    state.phase = 'VICTORY_ANIM';
    state.phaseTimer = 1.45;
    Audio.stopMusic();
    Audio.playDoorUnlock();
    garyPrompt.classList.add('hidden');
    hazardBanner.classList.add('hidden');
    setHeroExpr('victory', 3.0);
    heroShout('ONE TRIP!!', '#86EFAC', 1.8);
    spawnConfetti(GOAL_X + 60, GROUND_Y - 150, 75);
  }

  // ==================== NEIGHBOR GARY ====================
  function spawnGary(quote) {
    state.gary.active = true;
    state.gary.leaving = false;
    state.gary.x = state.hero.x + 195;
    state.gary.pop = 0;
    state.gary.quote = quote;
    state.gary.maxTimer = 3.1;
    state.gary.timer = state.gary.maxTimer;

    const rQuote = OneTrip.REFUSE_QUOTES[Math.floor(Math.random() * OneTrip.REFUSE_QUOTES.length)];
    garyBtnText.textContent = rQuote;
    garyTimerBar.style.width = '100%';
    garyPrompt.classList.remove('hidden');
    Audio.playGaryAppear();
  }

  function refuseGary() {
    if (!state.gary.active || state.gary.leaving) return;
    state.gary.leaving = true;
    state.gary.refusedCount++;
    state.gary.quote = 'ALRIGHTY THEN...';
    garyPrompt.classList.add('hidden');
    Audio.playGaryRefuse();
    setHeroExpr('gary_fake_smile', 1.4);
    heroShout('TOTALLY FINE, GARY!', '#FEF08A', 1.5);
    spawnConfetti(state.hero.x, GROUND_Y - 150, 18);
  }

  function garyForcesHelp() {
    if (!state.gary.active || state.gary.leaving) return;
    state.gary.leaving = true;
    state.gary.helpedCount++;
    state.gary.quote = 'GOT THIS FOR YA!';
    garyPrompt.classList.add('hidden');
    Audio.playGaryHelp();

    // Gary cheerfully takes your most expensive remaining arm item (HUMILIATING!)
    let bestIdx = -1;
    let bestPrice = -1;
    state.hero.carried.forEach(function (c, i) {
      if (c.item.price > bestPrice) {
        bestPrice = c.item.price;
        bestIdx = i;
      }
    });
    if (bestIdx !== -1) {
      const removed = state.hero.carried.splice(bestIdx, 1)[0];
      state.droppedLog[removed.item.id] = { status: 'GARY HELPED', byGary: true };
      state.gary.helpedItems.push(removed.item.shortName);
      const sideDir = removed.attach === 'left' ? -1 : 1;
      state.hero.tiltVel -= sideDir * 0.9;
    }

    setHeroExpr('panic', 1.3);
    heroShout('NO! MY PRIDE!!', '#FCA5A5', 1.6);
    updateWalkHUD();
  }

  // ==================== THERMAL RECEIPT ====================
  function showReceipt(wipedOut) {
    state.phase = 'RECEIPT';
    showOnlyOverlay(screenReceipt);
    Audio.playReceiptPrint();

    const savedIds = {};
    state.hero.carried.forEach(function (c) { savedIds[c.item.id] = true; });

    let savedCount = 0;
    let savedWeight = 0;
    let savedValue = 0;
    const lines = [];

    const slotTag = { left: 'L-ARM', right: 'R-ARM', head: 'HEAD ', mouth: 'TEETH' };

    state.hero.initialItems.forEach(function (entry) {
      const it = entry.item;
      const tag = '[' + (slotTag[entry.attach] || 'ARM  ') + '] ';
      if (!wipedOut && savedIds[it.id]) {
        savedCount++;
        savedWeight += it.weight;
        savedValue += it.price;
        lines.push({
          left: tag + it.shortName,
          right: 'SAVED $' + it.price.toFixed(2),
          bad: false,
          bonus: false
        });
      } else {
        const log = state.droppedLog[it.id] || { status: it.dropStatus };
        lines.push({
          left: tag + it.shortName,
          right: log.status,
          bad: true,
          bonus: false
        });
      }
    });

    if (state.gary.refusedCount > 0) {
      lines.push({
        left: '[PRIDE] GARY REFUSED x' + state.gary.refusedCount,
        right: 'RESPECT!',
        bad: false,
        bonus: true
      });
    }
    if (state.gary.helpedCount > 0) {
      lines.push({
        left: '[SHAME] ACCEPTED HELP x' + state.gary.helpedCount,
        right: '-50% PRIDE',
        bad: true,
        bonus: false
      });
    }

    const stats = {
      savedCount: savedCount,
      totalCount: state.hero.initialItems.length,
      savedWeight: savedWeight,
      savedValue: savedValue,
      garyRefused: state.gary.refusedCount,
      garyHelped: state.gary.helpedCount,
      wipedOut: !!wipedOut,
      unlocked: !wipedOut && savedCount > 0
    };

    const rank = OneTrip.getRankAndDiagnosis(stats);
    if (stats.unlocked) {
      saveBest(savedWeight, savedValue, savedCount);
      refreshBestBanner();
    }

    const now = new Date();
    const ts = now.toLocaleDateString() + '  ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const receiptData = {
      timestamp: ts,
      lines: lines,
      savedCount: savedCount,
      totalCount: state.hero.initialItems.length,
      savedWeight: savedWeight,
      savedValue: savedValue,
      rank: rank
    };
    state.lastReceipt = receiptData;

    // Populate DOM Thermal Receipt
    receiptDateEl.textContent = ts + '  •  REG #01';
    receiptItemsEl.innerHTML = '';
    lines.forEach(function (l) {
      const row = document.createElement('div');
      row.className = 'receipt-row' + (l.bad ? ' bad' : '') + (l.bonus ? ' bonus' : '');
      const spL = document.createElement('span');
      spL.textContent = l.left;
      const spR = document.createElement('span');
      spR.textContent = l.right;
      row.appendChild(spL);
      row.appendChild(spR);
      receiptItemsEl.appendChild(row);
    });

    receiptTotalsEl.innerHTML = '';
    [
      ['ITEMS SAVED:', savedCount + ' / ' + receiptData.totalCount],
      ['WEIGHT HAULED:', savedWeight.toFixed(1) + ' LBS'],
      ['VALUE SAVED:', '$' + savedValue.toFixed(2)],
      ['TRIPS TAKEN:', rank.trips]
    ].forEach(function (pair) {
      const row = document.createElement('div');
      row.className = 'receipt-row';
      const s1 = document.createElement('span');
      s1.textContent = pair[0];
      const s2 = document.createElement('span');
      s2.textContent = pair[1];
      row.appendChild(s1);
      row.appendChild(s2);
      receiptTotalsEl.appendChild(row);
    });

    receiptDiagEl.textContent = rank.diagnosis.toUpperCase();
    receiptStampEl.textContent = rank.stamp;
    receiptStampEl.style.color = rank.stampColor;
    receiptStampEl.style.borderColor = rank.stampColor;
    // Restart slam animation cleanly
    receiptStampEl.style.animation = 'none';
    void receiptStampEl.offsetWidth;
    receiptStampEl.style.animation = '';

    // Decorative barcode
    receiptBarcodeEl.innerHTML = '';
    for (let i = 0; i < 42; i++) {
      const bar = document.createElement('div');
      bar.className = 'bar-line';
      bar.style.width = ((i * 19 + savedCount * 5) % 4 === 0 ? 4 : 2) + 'px';
      bar.style.opacity = ((i * 7 + 1) % 5 === 0) ? '0' : '1';
      receiptBarcodeEl.appendChild(bar);
    }
  }

  function buildShareText(r) {
    const out = [
      '======= PRIDE MART #001 =======',
      'ONE TRIP ONLY — NEVER TWO TRIPS',
      '-------------------------------'
    ];
    r.lines.forEach(function (l) {
      const pad = Math.max(1, 31 - l.left.length - l.right.length);
      out.push(l.left + ' '.repeat(pad) + l.right);
    });
    out.push('===============================');
    out.push('ITEMS SAVED:   ' + r.savedCount + '/' + r.totalCount);
    out.push('WEIGHT HAULED: ' + r.savedWeight.toFixed(1) + ' LBS');
    out.push('VALUE SAVED:   $' + r.savedValue.toFixed(2));
    out.push('TRIPS TAKEN:   ' + r.rank.trips);
    out.push('DIAGNOSIS:     ' + r.rank.diagnosis);
    out.push('RANK:          [' + r.rank.stamp + ']');
    out.push('===============================');
    return out.join('\n');
  }

  // ==================== SIMULATION UPDATE ====================
  function update(dt) {
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 38);
    if (state.trunkBounce > 0) state.trunkBounce = Math.max(0, state.trunkBounce - dt * 6);
    if (state.hero.shoutTimer > 0) state.hero.shoutTimer = Math.max(0, state.hero.shoutTimer - dt);
    if (state.hero.exprTimer > 0) {
      state.hero.exprTimer = Math.max(0, state.hero.exprTimer - dt);
    }

    // Drift clouds gently
    clouds.forEach(function (cl) {
      cl.x += cl.spd * dt;
      if (cl.x > 2650) cl.x = -120;
    });

    // Rapid "TAKE ALL 12!!" cascade animation during LOAD
    if (state.phase === 'LOAD' && state.takeAllQueue.length > 0) {
      state.takeAllTimer -= dt;
      if (state.takeAllTimer <= 0) {
        const nextItem = state.takeAllQueue.shift();
        if (nextItem) addItemToHero(nextItem);
        state.takeAllTimer = 0.065;
      }
    }

    // Gentle sway preview during LOAD & TITLE
    if (state.phase === 'TITLE') {
      state.hero.tilt = Math.sin(state.time * 1.9) * 0.05;
      state.hero.expression = 'smug';
      state.camX += (0 - state.camX) * Math.min(1, dt * 5);
      state.camOffsetY += (0 - state.camOffsetY) * Math.min(1, dt * 5);
    } else if (state.phase === 'LOAD') {
      const w = getArmWeights();
      const targetTilt = Math.max(-0.26, Math.min(0.26, (w.right - w.left) * 0.012));
      const spring = (targetTilt - state.hero.tilt) * 14;
      state.hero.tiltVel = (state.hero.tiltVel + spring * dt) * Math.exp(-4.8 * dt);
      state.hero.tilt += state.hero.tiltVel * dt;
      state.hero.strain = Math.min(0.65, w.total / 95);
      state.hero.expression = w.total > 55 ? 'effort' : 'smug';

      // Frame car + hero cleanly ABOVE the bottom trunk drawer (responsive to aspect!)
      const vwNow = canvas.clientWidth || 1280;
      const vhNow = canvas.clientHeight || 720;
      const isPortrait = vhNow > vwNow * 1.1;
      const desiredOffsetY = isPortrait ? -420 : -150;
      state.camX += (20 - state.camX) * Math.min(1, dt * 6);
      state.camOffsetY += (desiredOffsetY - state.camOffsetY) * Math.min(1, dt * 6);
    } else if (state.phase === 'WALK') {
      updateWalk(dt);
    } else if (state.phase === 'DOOR_LOCK') {
      updateDoorLock(dt);
    } else if (state.phase === 'VICTORY_ANIM') {
      state.doorOpen = Math.min(1, state.doorOpen + dt * 3.5);
      state.hero.x += 120 * dt;
      state.hero.walkPhase += dt * 14;
      state.hero.tilt *= Math.exp(-6 * dt);
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) showReceipt(false);
    } else if (state.phase === 'WIPEOUT_ANIM') {
      const fallDir = state.hero.tilt >= 0 ? 1 : -1;
      state.hero.tilt += (fallDir * 1.48 - state.hero.tilt) * Math.min(1, dt * 9);
      state.phaseTimer -= dt;
      if (state.phaseTimer <= 0) showReceipt(true);
    }

    // Update swinging bag pendulums on hero
    state.hero.carried.forEach(function (c, i) {
      const mult = c.item.pendulum || 1.0;
      const target = -state.hero.tilt * 0.45 + (state.wind.active ? state.wind.dir * state.wind.strength * 0.25 * c.item.windFactor : 0);
      const accel = (target - c.swing) * (18 / mult) - state.hero.tiltVel * 1.25 * mult;
      c.swingVel = (c.swingVel + accel * dt) * Math.exp(-2.8 * dt);
      c.swing += c.swingVel * dt;
      c.swing = Math.max(-1.05, Math.min(1.05, c.swing));
    });

    // Update flying dropped items
    for (let i = state.flyingItems.length - 1; i >= 0; i--) {
      const f = state.flyingItems[i];
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vy += 880 * dt;
      f.rot += f.rotSpd * dt;

      if (f.y >= GROUND_Y - 12 && !f.splatted) {
        f.splatted = true;
        f.y = GROUND_Y - 12;
        if (f.id === 'eggs') {
          state.decals.push({ x: f.x, y: GROUND_Y + 4, type: 'eggs' });
          spawnParticles(f.x, GROUND_Y - 6, 14, '#FACC15', 60, 190, 4, 8);
          spawnParticles(f.x, GROUND_Y - 6, 10, '#FFF7ED', 50, 170, 4, 7);
          state.flyingItems.splice(i, 1);
        } else if (f.id === 'watermelon') {
          state.decals.push({ x: f.x, y: GROUND_Y + 4, type: 'watermelon' });
          spawnParticles(f.x, GROUND_Y - 8, 22, '#F43F5E', 90, 260, 5, 11);
          spawnParticles(f.x, GROUND_Y - 8, 12, '#22A047', 80, 210, 5, 9);
          state.flyingItems.splice(i, 1);
        } else if (f.id === 'milk') {
          state.decals.push({ x: f.x, y: GROUND_Y + 4, type: 'milk' });
          spawnParticles(f.x, GROUND_Y - 6, 20, '#FFFFFF', 70, 220, 4, 9);
          state.flyingItems.splice(i, 1);
        } else if (f.id === 'soda') {
          spawnParticles(f.x, GROUND_Y - 10, 26, '#FEF2F2', 120, 320, 4, 9, 240);
          spawnParticles(f.x, GROUND_Y - 10, 12, '#DC2626', 90, 240, 5, 9);
          f.vx = (f.vx >= 0 ? 1 : -1) * 320;
          f.vy = -210;
        } else if (f.id === 'oranges') {
          spawnParticles(f.x, GROUND_Y - 10, 14, '#F97316', 110, 270, 7, 11);
          state.flyingItems.splice(i, 1);
        } else if (f.id === 'tp') {
          state.decals.push({ x: f.x, y: GROUND_Y + 4, type: 'tp' });
          spawnParticles(f.x, GROUND_Y - 8, 12, '#FFFFFF', 50, 140, 6, 10);
          state.flyingItems.splice(i, 1);
        } else if (f.id === 'goldfish') {
          state.decals.push({ x: f.x, y: GROUND_Y + 4, type: 'goldfish' });
          spawnParticles(f.x, GROUND_Y - 8, 18, '#38BDF8', 70, 200, 4, 8);
          state.flyingItems.splice(i, 1);
        } else {
          state.decals.push({ x: f.x, y: GROUND_Y + 5, type: 'generic', color: '#D97706' });
          spawnParticles(f.x, GROUND_Y - 6, 12, '#D97706', 60, 170, 4, 7);
          f.vx *= 0.45;
          f.vy = -120;
        }
      } else if (f.y > GROUND_Y + 120 || f.x < -200 || f.x > GOAL_X + 600) {
        state.flyingItems.splice(i, 1);
      }
    }

    // Update particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.grav * dt;
      p.rot += p.rotSpd * dt;
      if (p.y > GROUND_Y + 8) {
        p.y = GROUND_Y + 8;
        p.vy *= -0.35;
        p.vx *= 0.72;
      }
    }
  }

  function updateWalk(dt) {
    const hero = state.hero;
    const w = getArmWeights();
    const prog = Math.max(0, Math.min(1, (hero.x - START_X) / (GOAL_X - 24 - START_X)));
    const hasHead = hero.carried.some(function (c) { return c.attach === 'head'; });
    const hasCactus = hero.carried.find(function (c) { return c.item.poky; });
    const totalWindFactor = hero.carried.reduce(function (s, c) { return s + c.item.windFactor; }, 0);

    // Strain / purple fingers rise continuously based on weight
    hero.strain = Math.min(1, hero.strain + dt * (0.025 + w.total * 0.00075));

    // ---- Hazard Triggers ----
    // 1. Wind Gust #1 (~22%)
    if (!state.wind.triggered1 && prog > 0.20 && hero.carried.length >= 2) {
      state.wind.triggered1 = true;
      state.wind.active = true;
      state.wind.dir = Math.random() < 0.5 ? -1 : 1;
      state.wind.timer = 2.4;
      Audio.playWind();
      hazardBanner.textContent = state.wind.dir > 0 ? 'WIND GUST →→' : '←← WIND GUST';
      hazardBanner.classList.remove('hidden');
    }

    // 2. Barkley the Chihuahua (~37%)
    if (!state.chihuahua.triggered && prog > 0.35) {
      state.chihuahua.triggered = true;
      state.chihuahua.active = true;
      state.chihuahua.bumped = false;
      state.chihuahua.x = hero.x + 360;
      state.chihuahua.dir = -1;
      Audio.playBark();
    }

    // 3. Neighbor Gary #1 (~52%)
    if (!state.gary.triggered1 && prog > 0.50 && hero.carried.length >= 2) {
      state.gary.triggered1 = true;
      spawnGary(OneTrip.GARY_QUOTES[0]);
    }

    // 4. Lawn Sprinkler (~67% — at x = 1520)
    const distSpr = Math.abs(hero.x - state.sprinkler.x);
    if (distSpr < 45 && !state.sprinkler.splashed) {
      state.sprinkler.splashed = true;
      Audio.playSprinkler();
      heroShout('WHOA! COLD!!', '#BAE6FD', 1.2);
      hero.tiltVel += (hero.tilt >= 0 ? 1 : -1) * 0.72;
      spawnParticles(hero.x, GROUND_Y - 60, 18, '#38BDF8', 70, 190, 3, 7);
    }

    // 5. Late Wind Gust or Gary #2 (~80%)
    if (!state.wind.triggered2 && prog > 0.79 && hero.carried.length >= 5) {
      state.wind.triggered2 = true;
      state.wind.active = true;
      state.wind.dir = hero.tilt >= 0 ? 1 : -1;
      state.wind.timer = 2.1;
      Audio.playWind();
      hazardBanner.textContent = state.wind.dir > 0 ? 'BIG GUST!! →→' : '←← BIG GUST!!';
      hazardBanner.classList.remove('hidden');
    }

    if (!state.gary.triggered2 && prog > 0.82 && hero.carried.length >= 8 && !state.gary.active) {
      state.gary.triggered2 = true;
      spawnGary(OneTrip.GARY_QUOTES[1]);
    }

    // Update Wind Gust
    if (state.wind.active) {
      state.wind.timer -= dt;
      state.wind.strength = Math.min(1, state.wind.timer * 1.4);
      // Spawn blowing leaves across viewport
      if (Math.random() < dt * 16) {
        state.particles.push({
          x: hero.x - state.wind.dir * 420 + (Math.random() - 0.5) * 180,
          y: 120 + Math.random() * 380,
          vx: state.wind.dir * (380 + Math.random() * 240),
          vy: 25 + Math.random() * 45,
          size: 7 + Math.random() * 5,
          color: Math.random() < 0.5 ? '#EA580C' : '#65A30D',
          life: 1.4,
          maxLife: 1.4,
          grav: 18,
          rot: Math.random() * Math.PI,
          rotSpd: 9,
          rect: true
        });
      }
      if (state.wind.timer <= 0) {
        state.wind.active = false;
        state.wind.strength = 0;
        hazardBanner.classList.add('hidden');
      }
    }

    // Update Chihuahua
    if (state.chihuahua.active) {
      state.chihuahua.x += state.chihuahua.dir * 270 * dt;
      if (!state.chihuahua.bumped && Math.abs(state.chihuahua.x - hero.x) < 28) {
        state.chihuahua.bumped = true;
        Audio.playBark();
        const joltDir = hero.tilt >= 0 ? 1 : -1;
        hero.tiltVel += joltDir * 1.25;
        state.shake = Math.max(state.shake, 7);
        heroShout('NOT NOW, BARKLEY!', '#FEF08A', 1.3);
        setHeroExpr('panic', 0.8);
      }
      if (state.chihuahua.x < hero.x - 420) {
        state.chihuahua.active = false;
      }
    }

    // Update Neighbor Gary
    if (state.gary.active) {
      if (!state.gary.leaving) {
        state.gary.pop = Math.min(1, state.gary.pop + dt * 4.5);
        state.gary.timer -= dt;
        const ratio = Math.max(0, state.gary.timer / state.gary.maxTimer);
        garyTimerBar.style.width = (ratio * 100).toFixed(1) + '%';
        if (state.gary.timer <= 0) {
          garyForcesHelp();
        }
      } else {
        state.gary.pop = Math.max(0, state.gary.pop - dt * 2.2);
        if (state.gary.pop <= 0.01) {
          state.gary.active = false;
        }
      }
    }

    // ---- Core Balance Physics ----
    const steer = getSteer();
    const pendulum = Math.sin(hero.tilt) * (1.32 + w.total * 0.019 + (hasHead ? 0.42 : 0));
    const asym = (w.right - w.left) * 0.025;
    const waddleWobble = Math.sin(hero.walkPhase * 1.0) * (0.18 + w.total * 0.0065);
    const windTorque = state.wind.active
      ? state.wind.dir * state.wind.strength * (0.48 + totalWindFactor * 0.22)
      : 0;
    const controlTorque = steer * (5.25 + Math.min(1.4, w.total * 0.016));

    // Slight organic sway perturbation so even perfectly balanced loads stay lively
    const microSway = Math.sin(state.time * 2.7) * 0.16 + Math.cos(state.time * 4.3) * 0.1;

    hero.tiltVel += (pendulum + asym + waddleWobble + windTorque + microSway + controlTorque) * dt;
    hero.tiltVel *= Math.exp(-3.45 * dt);
    hero.tilt += hero.tiltVel * dt;

    // Cactus rib-poke hazard!
    if (state.cactusCooldown > 0) state.cactusCooldown -= dt;
    if (hasCactus && state.cactusCooldown <= 0) {
      const cDir = hasCactus.attach === 'left' ? -1 : 1;
      if (hero.tilt * cDir > 0.44) {
        state.cactusCooldown = 3.2;
        Audio.playCactusPrick();
        setHeroExpr('cactus_ouch', 0.9);
        heroShout('YEOWCH! CACTUS!!', '#FED7AA', 1.2);
        hero.tiltVel -= cDir * 1.15;
        state.shake = Math.max(state.shake, 6);
      }
    }

    // Dynamic expressions & music tension
    const danger = Math.min(1, Math.abs(hero.tilt) / MAX_TILT);
    Audio.setTension(danger);
    if (hero.exprTimer <= 0) {
      if (danger > 0.62) hero.expression = 'panic';
      else if (danger > 0.3 || w.total > 35) hero.expression = 'effort';
      else hero.expression = 'smug';
    }

    // Auto-waddle speed: crisp when balanced, slows when leaning wildly!
    const stabilityBonus = Math.max(0.24, 1 - danger * 0.85);
    const weightSlow = Math.max(0.72, 1 - w.total * 0.003);
    hero.speed = 132 * stabilityBonus * weightSlow;
    hero.x += hero.speed * dt;
    hero.walkPhase += dt * (4.5 + hero.speed * 0.055);

    // Footstep SFX on step contact
    const stepSin = Math.sin(hero.walkPhase);
    if ((hero.lastStepSin < 0 && stepSin >= 0) || (hero.lastStepSin > 0 && stepSin <= 0)) {
      Audio.playStep(w.total / 85);
      // Tiny sneaker dust puff
      spawnParticles(hero.x - 6, GROUND_Y + 2, 2, '#D6CEBC', 15, 45, 3, 5, 60);
    }
    hero.lastStepSin = stepSin;

    // Per-item grip drain when tilting sharply into the danger zone
    if (Math.abs(hero.tilt) > 0.54 && hero.carried.length > 0) {
      const leanSide = hero.tilt < 0 ? 'left' : 'right';
      const excess = Math.abs(hero.tilt) - 0.50;
      for (let i = hero.carried.length - 1; i >= 0; i--) {
        const entry = hero.carried[i];
        const vulnerable = entry.attach === leanSide || entry.attach === 'head' || entry.attach === 'mouth';
        if (vulnerable) {
          const drain = excess * entry.item.fragility * (1 + entry.item.slip) * 0.92 * dt;
          entry.grip -= drain;
          if (entry.grip <= 0) {
            dropCarriedEntry(entry, i);
            break; // max 1 item per frame for comedic pacing!
          }
        }
      }
    }

    // Check Yard Sale Wipeout OR Lost Everything
    if (Math.abs(hero.tilt) >= MAX_TILT || hero.carried.length === 0) {
      triggerYardSaleWipeout();
      return;
    }

    // Reached the Front Porch -> PINKY KEYHOLE CLIMAX!
    if (hero.x >= GOAL_X - 24) {
      hero.x = GOAL_X - 24;
      hero.speed = 0;
      state.phase = 'DOOR_LOCK';
      state.lockProgress = 0;
      state.wind.active = false;
      hazardBanner.classList.add('hidden');
      garyPrompt.classList.add('hidden');
      heroShout('PINKY KEY!', '#FEF08A', 1.4);
    }

    // Smooth camera tracking
    const isPortWalk = (canvas.clientHeight || 720) > (canvas.clientWidth || 1280) * 1.1;
    const walkOffsetY = isPortWalk ? -90 : 0;
    state.camX += ((hero.x - 360) - state.camX) * Math.min(1, dt * 6);
    state.camOffsetY += (walkOffsetY - state.camOffsetY) * Math.min(1, dt * 6);
    updateWalkHUD();
  }

  function updateDoorLock(dt) {
    const hero = state.hero;
    const w = getArmWeights();
    const steer = getSteer();

    // Gentle porch swaying while trying to jab the pinky key into the lock!
    const sway = Math.sin(hero.tilt) * (1.25 + w.total * 0.015)
      + Math.sin(state.time * 3.8) * 0.52
      + (w.right - w.left) * 0.018;
    const ctrl = steer * 5.6;

    hero.tiltVel += (sway + ctrl) * dt;
    hero.tiltVel *= Math.exp(-3.9 * dt);
    hero.tilt += hero.tiltVel * dt;

    if (Math.abs(hero.tilt) >= MAX_TILT) {
      triggerYardSaleWipeout();
      return;
    }

    const lockedIn = Math.abs(hero.tilt) < 0.24;
    if (lockedIn) {
      state.lockProgress = Math.min(1, state.lockProgress + dt / 1.35);
      state.lockJiggleTimer -= dt;
      if (state.lockJiggleTimer <= 0) {
        Audio.playKeyJiggle();
        state.lockJiggleTimer = 0.24;
      }
      hero.expression = 'effort';
    } else {
      state.lockProgress = Math.max(0, state.lockProgress - dt * 0.28);
      hero.expression = 'panic';
    }

    Audio.setTension(Math.min(1, Math.abs(hero.tilt) / MAX_TILT));
    state.camX += ((GOAL_X - 420) - state.camX) * Math.min(1, dt * 5);
    state.camOffsetY += (0 - state.camOffsetY) * Math.min(1, dt * 5);

    if (state.lockProgress >= 1) {
      triggerVictory();
    }
  }

  // ==================== RENDERING ====================
  function render() {
    const dpr = Math.min(2, global.devicePixelRatio || 1);
    const vw = canvas.clientWidth;
    const vh = canvas.clientHeight;
    if (canvas.width !== Math.round(vw * dpr) || canvas.height !== Math.round(vh * dpr)) {
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    // Responsive world framing (handles 1920x1080 desktop AND 390x844 mobile seamlessly!)
    const scale = Math.min(vh / VH, vw / 520);
    const worldVisW = vw / scale;
    const worldVisH = vh / scale;

    // Sky gradient (full viewport)
    const sky = ctx.createLinearGradient(0, 0, 0, vh * 0.72);
    sky.addColorStop(0, '#6BC2E6');
    sky.addColorStop(0.65, '#C4ECFA');
    sky.addColorStop(1, '#FFF1CC');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, vw, vh);

    // Warm sun glow
    const sunX = vw * 0.84;
    const sunY = vh * 0.16;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 130);
    sunGrad.addColorStop(0, '#FFFBEB');
    sunGrad.addColorStop(0.35, '#FEF08A');
    sunGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 130, 0, Math.PI * 2);
    ctx.fill();

    // Camera transform into world space
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;

    // Compute camera X anchored nicely to viewport width
    let targetCamLeft = state.camX;
    if (state.phase === 'TITLE') {
      targetCamLeft = CAR_X - Math.min(260, worldVisW * 0.24);
    } else if (state.phase === 'LOAD') {
      targetCamLeft = (CAR_X + START_X) * 0.5 - worldVisW * 0.48;
    } else {
      targetCamLeft = state.hero.x - worldVisW * 0.36;
    }
    targetCamLeft = Math.max(-160, Math.min(GOAL_X + 340 - worldVisW, targetCamLeft));

    const worldBottomAlignY = worldVisH - VH + state.camOffsetY;

    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(-targetCamLeft + shakeX, worldBottomAlignY + shakeY);

    // ---- 1. Parallax Clouds ----
    clouds.forEach(function (cl) {
      Art.drawCloud(ctx, cl.x + targetCamLeft * 0.35, cl.y, cl.s);
    });

    // ---- 2. Distant Suburban Rolling Hills ----
    ctx.fillStyle = '#9BC8A8';
    ctx.beginPath();
    ctx.moveTo(-400, FENCE_Y + 40);
    for (let hx = -400; hx <= 2900; hx += 220) {
      ctx.quadraticCurveTo(hx + 110, FENCE_Y - 75 + ((hx / 220) % 2) * 30, hx + 220, FENCE_Y + 10);
    }
    ctx.lineTo(2900, VH + 200);
    ctx.lineTo(-400, VH + 200);
    ctx.closePath();
    ctx.fill();

    // ---- 3. Distant Neighborhood Houses & Trees (gentle parallax) ----
    ctx.save();
    ctx.translate(targetCamLeft * 0.28, 0);
    bgHouses.forEach(function (h) {
      ctx.fillStyle = h.wall;
      ctx.strokeStyle = 'rgba(35,27,22,0.45)';
      ctx.lineWidth = 2.5;
      Art.roundRect(ctx, h.x, FENCE_Y - h.h, h.w, h.h + 15, 4);
      ctx.fill();
      ctx.stroke();

      // Cute chimney
      ctx.fillStyle = '#9A6353';
      ctx.fillRect(h.x + h.w - 44, FENCE_Y - h.h - 46, 18, 36);
      ctx.strokeRect(h.x + h.w - 44, FENCE_Y - h.h - 46, 18, 36);

      // Slanted roof
      ctx.fillStyle = h.roof;
      ctx.beginPath();
      ctx.moveTo(h.x - 14, FENCE_Y - h.h + 2);
      ctx.lineTo(h.x + h.w * 0.5, FENCE_Y - h.h - 48);
      ctx.lineTo(h.x + h.w + 14, FENCE_Y - h.h + 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cute windows & front door
      ctx.fillStyle = '#E0F2FE';
      Art.roundRect(ctx, h.x + 22, FENCE_Y - h.h + 24, 30, 30, 3);
      ctx.fill();
      ctx.stroke();
      Art.roundRect(ctx, h.x + h.w - 52, FENCE_Y - h.h + 24, 30, 30, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = h.roof;
      Art.roundRect(ctx, h.x + h.w * 0.5 - 15, FENCE_Y - 46, 30, 48, 3);
      ctx.fill();
      ctx.stroke();
    });

    bgTrees.forEach(function (tx) {
      ctx.fillStyle = '#8B5E3C';
      ctx.strokeStyle = 'rgba(35,27,22,0.5)';
      ctx.lineWidth = 2.5;
      ctx.fillRect(tx - 10, FENCE_Y - 90, 20, 95);
      ctx.strokeRect(tx - 10, FENCE_Y - 90, 20, 95);

      const sway = Math.sin(state.time * 1.8 + tx) * (state.wind.active ? 9 : 2);
      // Separate crisp circles (zero arc-chord notch!) + sunlit highlight
      const puffs = [
        [tx - 28 + sway, FENCE_Y - 100, 34, '#469244'],
        [tx + 28 + sway, FENCE_Y - 100, 34, '#469244'],
        [tx + sway, FENCE_Y - 122, 46, '#56A654'],
        [tx - 10 + sway, FENCE_Y - 134, 24, '#73C069']
      ];
      puffs.forEach(function (pf) {
        ctx.fillStyle = pf[3];
        ctx.beginPath();
        ctx.arc(pf[0], pf[1], pf[2], 0, Math.PI * 2);
        ctx.fill();
      });
    });
    ctx.restore();

    // ---- 4. Neighbor Gary (peeks cheerfully ABOVE the hedge & picket fence!) ----
    Art.drawGary(ctx, state.gary, FENCE_Y - 34, state.time);

    // ---- 5. Lush Hedge & White Picket Fence ----
    ctx.fillStyle = '#3F8E42';
    ctx.strokeStyle = Art.INK;
    ctx.lineWidth = 2.8;
    for (let bx = -200; bx <= GOAL_X + 20; bx += 78) {
      ctx.beginPath();
      ctx.arc(bx, FENCE_Y + 4, 44, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }

    // Fence horizontal rails
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(-240, FENCE_Y + 12, GOAL_X + 280, 9);
    ctx.strokeRect(-240, FENCE_Y + 12, GOAL_X + 280, 9);
    ctx.fillRect(-240, FENCE_Y + 42, GOAL_X + 280, 9);
    ctx.strokeRect(-240, FENCE_Y + 42, GOAL_X + 280, 9);

    // Pickets
    for (let px = -220; px <= GOAL_X + 20; px += 34) {
      ctx.fillStyle = '#FFFDF5';
      ctx.beginPath();
      ctx.moveTo(px, FENCE_Y + 62);
      ctx.lineTo(px, FENCE_Y - 2);
      ctx.lineTo(px + 9, FENCE_Y - 14);
      ctx.lineTo(px + 18, FENCE_Y - 2);
      ctx.lineTo(px + 18, FENCE_Y + 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // ---- 6. Sunlit Front Lawn + Tiny Daisies ----
    ctx.fillStyle = '#73BF58';
    ctx.fillRect(-350, FENCE_Y + 58, 3200, 140);
    ctx.fillStyle = '#5CA843';
    ctx.fillRect(-350, FENCE_Y + 58, 3200, 12);
    for (let dx = -120; dx <= GOAL_X - 80; dx += 185) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(dx, FENCE_Y + 76, 4.5, 0, Math.PI * 2);
      ctx.arc(dx + 14, FENCE_Y + 80, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(dx, FENCE_Y + 76, 2, 0, Math.PI * 2);
      ctx.arc(dx + 14, FENCE_Y + 80, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // ---- 7. Warm Concrete Driveway & Walkway (deep fill so camera shift never shows seams!) ----
    ctx.fillStyle = '#DDD5C7';
    ctx.fillRect(-350, GROUND_Y - 26, 3200, 960);
    ctx.fillStyle = '#C9C0B0';
    ctx.fillRect(-350, GROUND_Y - 28, 3200, 9);
    ctx.strokeStyle = Art.INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-350, GROUND_Y - 26);
    ctx.lineTo(2850, GROUND_Y - 26);
    ctx.stroke();

    // Concrete slab expansion joints & distance markers
    ctx.strokeStyle = 'rgba(35, 27, 22, 0.22)';
    ctx.lineWidth = 2.4;
    for (let sx = 0; sx <= GOAL_X + 200; sx += 160) {
      ctx.beginPath();
      ctx.moveTo(sx, GROUND_Y - 24);
      ctx.lineTo(sx - 68, GROUND_Y + 280);
      ctx.stroke();
    }

    // Distance painted subtly on walkway
    ctx.fillStyle = 'rgba(35, 27, 22, 0.26)';
    ctx.font = '900 18px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    [
      { x: 690, lbl: '20m TO DOOR' },
      { x: 1050, lbl: '15m' },
      { x: 1410, lbl: '10m' },
      { x: 1770, lbl: '5m — ALMOST!' }
    ].forEach(function (m) {
      ctx.fillText(m.lbl, m.x, GROUND_Y + 46);
    });

    // ---- 8. Lawn Sprinkler ----
    Art.drawSprinkler(ctx, state.sprinkler, GROUND_Y, state.time);

    // ---- 9. Driveway Mess Decals (fried eggs, smashed melon, TP!) ----
    state.decals.forEach(function (d) {
      Art.drawMessDecal(ctx, d);
    });

    // ---- 10. Red Hatchback Car & Cozy Front Porch ----
    const remainingTrunk = OneTrip.ITEMS.length - state.hero.carried.length;
    Art.drawHatchbackCar(ctx, CAR_X, GROUND_Y + 6, remainingTrunk, state.trunkBounce);
    Art.drawPorchAndHouse(ctx, GOAL_X, GROUND_Y + 2, state.doorOpen, {
      showGoalSign: state.phase !== 'DOOR_LOCK'
    });

    // ---- 11. Our Hero! ----
    Art.drawHero(ctx, state.hero, state);

    // ---- 12. Barkley the Chihuahua ----
    Art.drawChihuahua(ctx, state.chihuahua, GROUND_Y + 10, state.time);

    // ---- 13. Flying Dropped Items ----
    state.flyingItems.forEach(function (f) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.rot);
      Art.drawItem(ctx, f.id, { scale: 0.92, time: state.time });
      ctx.restore();
    });

    // ---- 14. Particles (leaves, splatter, sweat, confetti!) ----
    state.particles.forEach(function (p) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.45)));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.rect) {
        ctx.fillRect(-p.size * 0.5, -p.size * 0.35, p.size, p.size * 0.7);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    // ---- 15. Balance Arc Indicator during WALK (cleanly below shout bubble!) ----
    if (state.phase === 'WALK') {
      const hasHead = state.hero.carried.some(function (c) { return c.attach === 'head'; });
      Art.drawBalanceArc(
        ctx,
        state.hero.x,
        GROUND_Y - (hasHead ? 196 : 162),
        state.hero.tilt,
        MAX_TILT
      );
    }

    // ---- 16. Door Pinky-Keyhole Zoom during DOOR_LOCK ----
    if (state.phase === 'DOOR_LOCK') {
      Art.drawDoorLockZoom(
        ctx,
        GOAL_X + 168,
        GROUND_Y - 210,
        state.hero.tilt / MAX_TILT,
        state.lockProgress,
        Math.abs(state.hero.tilt) < 0.24
      );
    }

    // ---- 17. Wind Streaks Overlay ----
    if (state.wind.active) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const wy = 110 + i * 62;
        const wx = targetCamLeft + (((state.time * 780 * state.wind.dir + i * 240) % (worldVisW + 300) + (worldVisW + 300)) % (worldVisW + 300)) - 150;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + state.wind.dir * 95, wy);
        ctx.stroke();
      }
    }

    ctx.restore(); // end world transform
    ctx.restore(); // end dpr scale
  }

  // ==================== INPUT & BUTTON WIRING ====================
  btnMute.addEventListener('click', function () {
    Audio.ensure();
    const m = Audio.setMuted(!Audio.isMuted());
    muteIcon.textContent = m ? 'SFX OFF' : 'SFX ON';
  });

  btnPlay.addEventListener('click', function () {
    enterLoadPhase();
  });

  btnClear.addEventListener('click', function () {
    if (state.phase !== 'LOAD') return;
    state.takeAllQueue = [];
    state.hero.carried = [];
    Audio.playRemove();
    updateLoadUI();
  });

  btnTakeAll.addEventListener('click', function () {
    if (state.phase !== 'LOAD') return;
    Audio.ensure();
    state.takeAllQueue = OneTrip.ITEMS.filter(function (it) { return !isItemPicked(it.id); });
    state.takeAllTimer = 0;
    heroShout('NEVER TWO TRIPS!!', '#FCA5A5', 1.6);
  });

  btnWalk.addEventListener('click', function () {
    if (state.phase === 'LOAD') startWalkPhase();
  });

  btnRefuseGary.addEventListener('click', function (e) {
    e.stopPropagation();
    refuseGary();
  });

  btnAgain.addEventListener('click', function () {
    enterLoadPhase();
  });

  btnCopy.addEventListener('click', function () {
    if (!state.lastReceipt) return;
    const text = buildShareText(state.lastReceipt);
    function showCopied() {
      copyToast.classList.remove('hidden');
      global.setTimeout(function () { copyToast.classList.add('hidden'); }, 2200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showCopied).catch(function () {
        fallbackCopy(text);
        showCopied();
      });
    } else {
      fallbackCopy(text);
      showCopied();
    }
  });

  function fallbackCopy(str) {
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  btnSavePng.addEventListener('click', function () {
    if (!state.lastReceipt) return;
    const url = Art.renderReceiptPNG(state.lastReceipt);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'one-trip-only-receipt.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  });

  // Dedicated Left / Right touch & mouse buttons
  function bindLeanBtn(el, prop) {
    const down = function (e) {
      e.preventDefault();
      e.stopPropagation();
      Audio.ensure();
      input[prop] = true;
      el.classList.add('active');
    };
    const up = function (e) {
      e.preventDefault();
      input[prop] = false;
      el.classList.remove('active');
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', up);
    el.addEventListener('pointercancel', up);
  }
  bindLeanBtn(btnLeanLeft, 'btnLeft');
  bindLeanBtn(btnLeanRight, 'btnRight');

  // Direct canvas pointer left/right steering (super natural on phone & mouse!)
  let activePointerId = null;
  function updateCanvasSteer(clientX) {
    const mid = canvas.clientWidth * 0.5;
    input.canvasDir = clientX < mid ? -1 : 1;
    btnLeanLeft.classList.toggle('active', input.canvasDir < 0);
    btnLeanRight.classList.toggle('active', input.canvasDir > 0);
  }

  canvas.addEventListener('pointerdown', function (e) {
    if (state.phase !== 'WALK' && state.phase !== 'DOOR_LOCK') return;
    Audio.ensure();
    activePointerId = e.pointerId;
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
    updateCanvasSteer(e.clientX);
  });

  canvas.addEventListener('pointermove', function (e) {
    if (activePointerId !== e.pointerId) return;
    if (state.phase !== 'WALK' && state.phase !== 'DOOR_LOCK') return;
    updateCanvasSteer(e.clientX);
  });

  function clearCanvasSteer(e) {
    if (activePointerId !== null && e.pointerId !== activePointerId) return;
    activePointerId = null;
    input.canvasDir = 0;
    btnLeanLeft.classList.remove('active');
    btnLeanRight.classList.remove('active');
  }
  canvas.addEventListener('pointerup', clearCanvasSteer);
  canvas.addEventListener('pointercancel', clearCanvasSteer);

  // Keyboard controls
  global.addEventListener('keydown', function (e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      input.keyLeft = true;
      btnLeanLeft.classList.add('active');
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      input.keyRight = true;
      btnLeanRight.classList.add('active');
    } else if (e.code === 'Space' || e.code === 'Enter') {
      if (state.phase === 'TITLE') {
        e.preventDefault();
        enterLoadPhase();
      } else if (state.phase === 'WALK' && state.gary.active && !state.gary.leaving) {
        e.preventDefault();
        refuseGary();
      } else if (state.phase === 'RECEIPT') {
        e.preventDefault();
        enterLoadPhase();
      } else if (state.phase === 'LOAD' && e.code === 'Enter' && state.hero.carried.length > 0) {
        e.preventDefault();
        startWalkPhase();
      }
    }
  });

  global.addEventListener('keyup', function (e) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      input.keyLeft = false;
      btnLeanLeft.classList.remove('active');
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      input.keyRight = false;
      btnLeanRight.classList.remove('active');
    }
  });

  // ==================== MAIN LOOP ====================
  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    global.requestAnimationFrame(frame);
  }

  // Read-only telemetry accessor
  OneTrip.getTelemetry = function () {
    return {
      phase: state.phase,
      x: state.hero.x,
      progress: Math.max(0, Math.min(1, (state.hero.x - START_X) / (GOAL_X - 24 - START_X))),
      tilt: state.hero.tilt,
      tiltVel: state.hero.tiltVel,
      carriedCount: state.hero.carried.length,
      garyActive: state.gary.active && !state.gary.leaving,
      windActive: state.wind.active,
      chihuahuaActive: state.chihuahua.active,
      lockProgress: state.lockProgress
    };
  };

  // Boot!
  buildTrunkGrid();
  refreshBestBanner();
  global.requestAnimationFrame(frame);
})(window);
