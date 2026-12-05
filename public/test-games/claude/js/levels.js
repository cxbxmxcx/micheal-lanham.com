/* Yule Yank: item definitions and levels.
   Units are metres. w/h are the physics box (base width, height). */
(function (root) {
  'use strict';

  // topple: what happens when it tips over on the table
  //   'break' shatters, 'spill' lies down and leaks, 'fire' lies down and lights the table, 'lie' just lies there
  const DEFS = {
    milk:     { name: 'Glass of milk', w: 0.075, h: 0.15, fragile: true, topple: 'spill', liquid: '#f3f5ff',
                cost: { broken: [6, "Santa's milk (on the rug)"], spilled: [4, 'Spilled milk (we cried)'] } },
    cookies:  { name: 'Cookies', w: 0.26, h: 0.055, fragile: true, food: true, noTip: true,
                cost: { broken: [14, "Santa's cookies (dog ate them)"], floor: [14, "Santa's cookies (dog ate them)"] } },
    plate:    { name: 'Dinner plate', w: 0.27, h: 0.05, fragile: true, food: true, noTip: true,
                cost: { broken: [38, 'Dinner plate + dinner'] } },
    wine:     { name: 'Wine glass', w: 0.07, h: 0.21, fragile: true, muC: 0.4, topple: 'break', liquid: '#8d1131',
                cost: { broken: [28, 'Wine glass (the good set)'] } },
    bottle:   { name: 'Wine bottle', w: 0.085, h: 0.33, fragile: true, topple: 'spill', liquid: '#8d1131',
                cost: { broken: [65, "Bottle of '98 red"], spilled: [65, "'98 red, now in the tablecloth"] } },
    candle:   { name: 'Candle', w: 0.09, h: 0.30, fragile: false, topple: 'fire', muC: 0.38,
                cost: { fire: [250, 'Small table fire'], floor: [60, 'Candle on the rug (singed)'] } },
    turkey:   { name: 'Turkey', w: 0.5, h: 0.24, fragile: false, food: true, noTip: true, muC: 0.42,
                cost: { floor: [120, "Turkey (it's the dog's now)"], broken: [120, "Turkey (it's the dog's now)"] } },
    gravy:    { name: 'Gravy boat', w: 0.2, h: 0.1, fragile: true, topple: 'spill', liquid: '#6e3f16',
                cost: { broken: [240, "Grandma's gravy boat (1962)"], spilled: [60, 'Gravy, everywhere'] } },
    potatoes: { name: 'Mashed potatoes', w: 0.22, h: 0.11, fragile: true, food: true, noTip: true,
                cost: { broken: [30, 'Mashed potatoes, carpet edition'] } },
    pie:      { name: 'Pumpkin pie', w: 0.28, h: 0.07, fragile: false, food: true, noTip: true,
                cost: { floor: [25, 'Pumpkin pie (face-down)'] } },
    tower:    { name: 'China tower', w: 0.2, h: 0.56, fragile: true, topple: 'break', muC: 0.55,
                cost: { broken: [1950, "Great-Grandma's china (irreplaceable)"] } },
    teapot:   { name: 'Teapot', w: 0.2, h: 0.19, fragile: true, topple: 'break', liquid: '#9c5a22',
                cost: { broken: [400, 'The Royal teapot'] } },
    teacup:   { name: 'Teacup', w: 0.11, h: 0.075, fragile: true, noTip: true, liquid: '#9c5a22',
                cost: { broken: [150, 'Teacup (the saucer lived)'] } },
    globe:    { name: 'Snow globe', w: 0.13, h: 0.16, fragile: true, topple: 'break', liquid: '#cfeaff',
                cost: { broken: [60, "Snow globe (it's snowing on the rug)"] } },
    fishbowl: { name: 'Fishbowl', w: 0.24, h: 0.22, fragile: true, topple: 'break', liquid: '#86cdfc',
                cost: { broken: [80, 'Fishbowl (Gerald is fine. Probably.)'] } },
    cat:      { name: 'Cat', w: 0.42, h: 0.17, fragile: false, character: 'cat', noTip: true, muC: 0.85, wake: 0.1,
                cost: { woke: [90, 'Cat therapy (he woke up)'], floor: [300, 'The cat (has left the family)'] } },
    grandpa:  { name: 'Grandpa', w: 1.5, h: 0.3, fragile: false, character: 'grandpa', noTip: true, muC: 0.62, wake: 0.09,
                cost: { woke: [40, "Grandpa's nap"], floor: [9800, "Grandpa's hip"] } },
    tree:     { name: 'Christmas tree', w: 0.42, h: 1.35, fragile: false, topple: 'crash', muC: 0.5,
                cost: { toppled: [340, 'Tree + 31 ornaments'], floor: [340, 'Tree + 31 ornaments'] } },
    ginger:   { name: 'Gingerbread house', w: 0.4, h: 0.34, fragile: true, food: true, topple: 'break',
                cost: { broken: [90, 'Gingerbread house (3 days of work)'] } },
    present:  { name: 'Present', w: 0.3, h: 0.24, fragile: false, topple: 'lie',
                cost: { floor: [50, 'Present (it rattles now)'] } }
  };

  const LEVELS = [
    { title: 'Milk & Cookies', sub: "Santa's snack. Don't blow it.", len: 1.6,
      items: [{ k: 'milk', x: 0.5 }, { k: 'cookies', x: 1.05 }] },
    { title: 'Candlelit Dinner', sub: "It's a first date. Impress them.", len: 2.2,
      items: [{ k: 'plate', x: 0.3 }, { k: 'wine', x: 0.6 }, { k: 'candle', x: 1.1 }, { k: 'wine', x: 1.52 }, { k: 'plate', x: 1.78 }] },
    { title: 'The Turkey', sub: 'Grandma basted it for nine hours.', len: 2.6,
      items: [{ k: 'potatoes', x: 0.28 }, { k: 'wine', x: 0.6 }, { k: 'turkey', x: 1.12 }, { k: 'gravy', x: 1.66 }, { k: 'candle', x: 1.98 }, { k: 'pie', x: 2.24 }] },
    { title: "Grandma's China", sub: "They don't make it any more. Literally.", len: 2.4,
      items: [{ k: 'teacup', x: 0.28 }, { k: 'teapot', x: 0.65 }, { k: 'tower', x: 1.15 }, { k: 'globe', x: 1.62 }, { k: 'teacup', x: 2.05 }] },
    { title: 'Do Not Wake the Cat', sub: 'He has claws. And a grudge.', len: 2.6,
      items: [{ k: 'candle', x: 0.3 }, { k: 'fishbowl', x: 0.72 }, { k: 'cat', x: 1.4 }, { k: 'milk', x: 1.95 }, { k: 'cookies', x: 2.3 }] },
    { title: "Grandpa's Nap", sub: "He's been asleep since the soup.", len: 3.0,
      items: [{ k: 'wine', x: 0.22 }, { k: 'grandpa', x: 1.25 }, { k: 'gravy', x: 2.3 }, { k: 'wine', x: 2.72 }] },
    { title: 'The Tree Goes on the Table', sub: "Mom said it'd look nice there.", len: 2.8,
      items: [{ k: 'present', x: 0.3 }, { k: 'ginger', x: 0.82 }, { k: 'tree', x: 1.45 }, { k: 'globe', x: 2.08 }, { k: 'present', x: 2.48 }] },
    { title: 'The Whole Feast', sub: 'Everyone is watching. No pressure.', len: 4.4,
      items: [{ k: 'candle', x: 0.22 }, { k: 'potatoes', x: 0.52 }, { k: 'wine', x: 0.82 }, { k: 'turkey', x: 1.28 }, { k: 'tower', x: 1.82 },
              { k: 'gravy', x: 2.18 }, { k: 'cat', x: 2.7 }, { k: 'bottle', x: 3.1 }, { k: 'wine', x: 3.35 }, { k: 'fishbowl', x: 3.7 }, { k: 'pie', x: 4.1 }] }
  ];

  // Encore levels after the last one: seeded, longer tables, more stuff.
  function encore(n) {
    let seed = 1234 + n * 7919;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const pool = ['wine', 'bottle', 'candle', 'gravy', 'teapot', 'teacup', 'globe', 'fishbowl', 'milk', 'plate', 'pie', 'tower', 'present', 'ginger', 'potatoes', 'turkey', 'cat'];
    const len = Math.min(5.5, 3.2 + n * 0.3);
    const items = [];
    let x = 0.2;
    while (x < len - 0.15) {
      const k = pool[Math.floor(rnd() * pool.length)];
      const d = DEFS[k];
      x += d.w / 2;
      if (x > len - 0.12) break;
      items.push({ k, x: +x.toFixed(3) });
      x += d.w / 2 + 0.06 + rnd() * 0.2;
    }
    const names = ['The Leftovers', 'Second Helpings', "Boxing Day", 'The In-Laws Arrive', 'New Year Buffet', 'Infinite Feast'];
    return { title: 'Encore ' + n + ': ' + names[(n - 1) % names.length], sub: 'You asked for this.', len, items, encore: n };
  }

  root.YY = root.YY || {};
  root.YY.DEFS = DEFS;
  root.YY.LEVELS = LEVELS;
  root.YY.encore = encore;
})(typeof window !== 'undefined' ? window : globalThis);
