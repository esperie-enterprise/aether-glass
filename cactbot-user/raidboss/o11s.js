// Supplemental strategy triggers for Alphascape V3.0 (Savage) (O11S - Omega, ZoneId: 804)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o11s.ts and o11s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlphascapeV30Savage',
    zoneId: ZoneId.AlphascapeV30Savage ?? 804,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O11S Atomic Ray',
        type: 'StartsUsing',
        netRegex: { id: ['326C', '326A'], source: 'Omega', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'O11S Flamethrower',
        type: 'Ability',
        netRegex: { id: ['325C', '36FE'], source: 'Omega', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flamethrower — Bait Clock Cones, Then Step Into First Cones!' },
        },
      },
      {
        id: 'O11S Peripheral Synthesis',
        type: 'StartsUsing',
        netRegex: { id: '324A', source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Peripheral Synthesis — Stack Same-Color Fists / Separate Opposite!' },
        },
      },
      {
        id: 'O11S Program Loop',
        type: 'StartsUsing',
        netRegex: { id: '3251', source: 'Omega', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Program Loop — Level Checker Intermission! Burn Add & Handle Towers/Magnets!' },
        },
      },
      {
        id: 'O11S Executable',
        type: 'Ability',
        netRegex: { id: '3626', source: 'Level Checker', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Executable — Watch Towers & Polarity Tethers!' },
        },
      },
      {
        id: 'O11S Ferrofluid Magnetism',
        type: 'Ability',
        netRegex: { id: ['3253', '3254', '3255'], source: 'Level Checker', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ferrofluid — Opposite Signs Close, Same Signs Far!' },
        },
      },
      {
        id: 'O11S Storage Violation',
        type: 'Ability',
        netRegex: { id: ['3256', '3258'], source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Storage Violation — Soak Glowing Towers!' },
        },
      },
      {
        id: 'O11S Level Checker Reset Reformat',
        type: 'Ability',
        netRegex: { id: ['3628', '3627'], source: 'Level Checker', capture: false },
        suppressSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Finish Level Checker Now Before Enrage!' },
        },
      },
      {
        id: 'O11S Delta Attack',
        type: 'StartsUsing',
        netRegex: { id: '325B', source: 'Omega', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Delta Attack — Stand Inside Blue Safe Shield & Mitigate!' },
        },
      },
      {
        id: 'O11S Ballistic Missile',
        type: 'Ability',
        netRegex: { id: ['325F', '3260'], source: 'Omega', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ballistic Missile — Dodge Puddles & Handle Markers!' },
        },
      },
      {
        id: 'O11S Blaster Tether',
        type: 'Ability',
        netRegex: { id: '3261', source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blaster — Off-Tank Grab Tether Away from Party & Mitigate!' },
        },
      },
      {
        id: 'O11S Electric Slide',
        type: 'Ability',
        netRegex: { id: '326B', source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Electric Slide — Stack + Knockback! Aim Safe or Use Immunity!' },
        },
      },
      {
        id: 'O11S Update Program',
        type: 'Ability',
        netRegex: { id: '36FC', source: 'Omega', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Update Program — Final Phase! Prepare for Pantokrator!' },
        },
      },
      {
        id: 'O11S Pantokrator',
        type: 'Ability',
        netRegex: { id: '3702', source: 'Omega', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pantokrator — Stack Behind Boss & Rotate Together Dodging Puddles!' },
        },
      },
      {
        id: 'O11S Condensed Wave Cannon Kyrios',
        type: 'Ability',
        netRegex: { id: '3704', source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Condensed Wave Cannon — Line Stack & Heavy Mitigation!' },
        },
      },
      {
        id: 'O11S Wave Cannon Kyrios',
        type: 'Ability',
        netRegex: { id: '3706', source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wave Cannon Kyrios — Spread in Clock Spots for Lasers!' },
        },
      },
      {
        id: 'O11S Long Needle Kyrios',
        type: 'Ability',
        netRegex: { id: '370C', source: 'Omega', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Long Needle Kyrios — Stack Together!' },
        },
      },
      {
        id: 'O11S Guided Missile Kyrios',
        type: 'Ability',
        netRegex: { id: '3709', source: 'Omega', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Guided Missile Kyrios — Bait Missiles Away from Party!' },
        },
      },
      {
        id: 'O11S Charybdis',
        type: 'Ability',
        netRegex: { id: '326E', source: 'Omega', capture: false },
        suppressSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Charybdis (1 HP) — Top Party Immediately & Burn Before Enrage!' },
        },
      },
    ],
  });
})();
