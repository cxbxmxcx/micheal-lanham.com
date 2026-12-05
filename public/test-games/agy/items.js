(function (global) {
  'use strict';

  const OneTrip = (global.OneTrip = global.OneTrip || {});

  // Slot types:
  // 'arm'   -> hangs from left or right forearm
  // 'head'  -> balances precariously on top of the hero's head (falls back to arm if head occupied)
  // 'mouth' -> clamped proudly in the hero's teeth (falls back to arm if mouth occupied)
  OneTrip.ITEMS = [
    {
      id: 'milk',
      name: 'Gallon of Milk',
      shortName: 'WHOLE MILK 1GAL',
      weight: 8.5,
      price: 4.99,
      slot: 'arm',
      quirk: 'HEAVY',
      quirkColor: '#2B7A9E',
      windFactor: 0.4,
      fragility: 0.9,
      slip: 0.15,
      dropStatus: 'SPILLED MILK',
      shout: 'MY MILK!!',
      desc: 'Classic wrist-stretcher'
    },
    {
      id: 'eggs',
      name: '12-Pack Eggs',
      shortName: '12CT GRADE-A EGGS',
      weight: 2.0,
      price: 6.49,
      slot: 'arm',
      quirk: 'FRAGILE',
      quirkColor: '#D97706',
      windFactor: 0.35,
      fragility: 1.45,
      slip: 0.2,
      dropStatus: 'OMELETTE',
      shout: 'NOT THE EGGS!!',
      desc: 'Cracks if you breathe wrong'
    },
    {
      id: 'baguette',
      name: '4-Ft Baguette',
      shortName: 'ARTISAN BAGUETTE',
      weight: 1.5,
      price: 4.50,
      slot: 'mouth',
      quirk: 'IN TEETH',
      quirkColor: '#B45309',
      windFactor: 1.35,
      fragility: 0.85,
      slip: 0.2,
      dropStatus: 'PIGEON FEAST',
      shout: 'MY CARBS!!',
      desc: 'Clamped in teeth, catches wind'
    },
    {
      id: 'soda',
      name: '12-Pack Soda',
      shortName: 'FIZZY COLA 12PK',
      weight: 10.0,
      price: 8.99,
      slot: 'arm',
      quirk: 'WEAK HANDLE',
      quirkColor: '#DC2626',
      windFactor: 0.55,
      fragility: 1.15,
      slip: 0.25,
      dropStatus: 'FIZZ ROCKET',
      shout: 'HANDLE RIPPED!!',
      desc: 'Cardboard handle hangs by a prayer'
    },
    {
      id: 'chicken',
      name: 'Rotisserie Chicken',
      shortName: 'HOT ROTISS. CHKN',
      weight: 4.5,
      price: 9.99,
      slot: 'arm',
      quirk: 'GREASY',
      quirkColor: '#C2410C',
      windFactor: 0.45,
      fragility: 1.05,
      slip: 0.65,
      dropStatus: 'DRIVEWAY FEAST',
      shout: 'MY CHICKEN!!',
      desc: 'Hot, greasy, aggressively slippery'
    },
    {
      id: 'watermelon',
      name: 'Giant Watermelon',
      shortName: 'JUMBO WATERMELON',
      weight: 15.0,
      price: 11.99,
      slot: 'head',
      quirk: 'ON HEAD',
      quirkColor: '#15803D',
      windFactor: 0.45,
      fragility: 1.1,
      slip: 0.45,
      dropStatus: 'SMASHED',
      shout: 'MY MELON!!',
      desc: 'Balanced directly on your skull'
    },
    {
      id: 'tp',
      name: '36-Roll Toilet Paper',
      shortName: 'MEGA TP 36-ROLL',
      weight: 4.0,
      price: 19.99,
      slot: 'arm',
      quirk: 'WIND SAIL',
      quirkColor: '#0284C7',
      windFactor: 2.3,
      fragility: 0.8,
      slip: 0.2,
      dropStatus: 'UNSPOOLED',
      shout: 'THE WIND!!',
      desc: 'Catches every breeze in the county'
    },
    {
      id: 'oranges',
      name: 'Bag of Oranges',
      shortName: 'NAVEL ORANGES 5LB',
      weight: 5.0,
      price: 5.99,
      slot: 'arm',
      quirk: 'ROLLY',
      quirkColor: '#EA580C',
      windFactor: 0.35,
      fragility: 1.0,
      slip: 0.25,
      dropStatus: 'ESCAPED',
      shout: 'COME BACK!!',
      desc: 'Bounces straight into the street'
    },
    {
      id: 'cactus',
      name: 'Potted Cactus',
      shortName: 'IMPULSE CACTUS',
      weight: 3.5,
      price: 12.99,
      slot: 'arm',
      quirk: 'POKY!',
      quirkColor: '#16A34A',
      windFactor: 0.4,
      fragility: 0.95,
      slip: 0.15,
      poky: true,
      dropStatus: 'SHATTERED',
      shout: 'YEOWCH!!',
      desc: 'Stabs your ribs when swaying'
    },
    {
      id: 'goldfish',
      name: 'Goldfish in a Bag',
      shortName: 'PET GOLDFISH "BO"',
      weight: 2.5,
      price: 14.99,
      slot: 'arm',
      quirk: 'SWINGY',
      quirkColor: '#0891B2',
      windFactor: 0.7,
      fragility: 1.15,
      slip: 0.4,
      pendulum: 1.8,
      dropStatus: 'PUDDLE BOI',
      shout: 'HOLD ON BO!!',
      desc: 'Chaotic sloshing pendulum'
    },
    {
      id: 'turkey',
      name: 'Frozen Turkey',
      shortName: '18LB FROZEN TURKEY',
      weight: 18.0,
      price: 29.99,
      slot: 'arm',
      quirk: '18 LBS!!',
      quirkColor: '#7C3AED',
      windFactor: 0.3,
      fragility: 0.85,
      slip: 0.35,
      dropStatus: 'CRATERED',
      shout: 'MY WRIST!!',
      desc: 'Cuts off circulation in 4 seconds'
    },
    {
      id: 'xmastree',
      name: 'Mini Xmas Tree',
      shortName: 'IMPULSE XMAS TREE',
      weight: 7.0,
      price: 24.99,
      slot: 'arm',
      quirk: 'TALL SAIL',
      quirkColor: '#047857',
      windFactor: 1.85,
      fragility: 0.95,
      slip: 0.25,
      dropStatus: 'DE-TINSELED',
      shout: 'MY ORNAMENTS!!',
      desc: 'Festive, top-heavy, zero regrets'
    }
  ];

  OneTrip.ITEMS_BY_ID = {};
  OneTrip.ITEMS.forEach(function (it) {
    OneTrip.ITEMS_BY_ID[it.id] = it;
  });

  OneTrip.GARY_QUOTES = [
    'WHOA! NEED A HAND?!',
    'SURE YOU GOT THAT?!',
    'LOOKS HEAVY, CHAMP!',
    'TWO TRIPS IS FINE!'
  ];

  OneTrip.REFUSE_QUOTES = [
    "NOPE! I'M GOOD!",
    'TOTALLY FINE, GARY!',
    'LIGHT WORK, GARY!',
    'NEVER TWO TRIPS!'
  ];

  OneTrip.getRankAndDiagnosis = function (stats) {
    // stats: { savedCount, totalCount, savedWeight, savedValue, garyRefused, garyHelped, wipedOut, unlocked }
    if (stats.wipedOut || stats.savedCount === 0) {
      return {
        stamp: 'CERTIFIED TWO-TRIPPER',
        stampColor: '#C82828',
        diagnosis: stats.garyHelped
          ? 'Yard Sale + Gary Saw Everything'
          : 'Complete Driveway Yard Sale',
        trips: '2 (SHAMEFUL)'
      };
    }

    if (stats.savedCount === OneTrip.ITEMS.length && stats.garyHelped === 0) {
      return {
        stamp: 'IMMORTAL GROCERY GOD',
        stampColor: '#B8860B',
        diagnosis: 'Hands Permanently Shaped Like Bag Loops',
        trips: '1 (LEGENDARY)'
      };
    }

    if (stats.savedWeight >= 62 && stats.garyHelped === 0) {
      return {
        stamp: 'ONE-TRIP PSYCHOPATH',
        stampColor: '#1E6B3A',
        diagnosis: 'Bilateral Purple Pinky Syndrome',
        trips: '1 (NO COWARDS)'
      };
    }

    if (stats.savedWeight >= 42) {
      return {
        stamp: stats.garyHelped > 0 ? 'ASSISTED WARRIOR' : 'ONE-TRIP WARRIOR',
        stampColor: stats.garyHelped > 0 ? '#B45309' : '#1E6B3A',
        diagnosis: stats.garyHelped > 0
          ? 'Emotionally Damaged by Gary Helping'
          : 'Forearm Circulation Pending Recovery',
        trips: stats.garyHelped > 0 ? '1.5 (GARY HELPED)' : '1 (PROUD)'
      };
    }

    if (stats.savedWeight >= 22) {
      return {
        stamp: 'WEEKEND HAULER',
        stampColor: '#2563EB',
        diagnosis: 'Mild Plastic Handle Indentation',
        trips: stats.garyHelped > 0 ? '1.5 (GARY HELPED)' : '1 (RESPECTABLE)'
      };
    }

    return {
      stamp: 'CAUTIOUS SNACKER',
      stampColor: '#6D28D9',
      diagnosis: 'Suspiciously Intact Finger Circulation',
      trips: '1 (PLAYED IT SAFE)'
    };
  };
})(window);
