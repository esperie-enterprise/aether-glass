// Supplemental strategy triggers for Sigmascape V3.0 (Savage) (O7S - Guardian, ZoneId: 754)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o7s.ts and o7s.txt.

(() => {
  Options.Triggers.push({
    id: 'SigmascapeV30Savage',
    zoneId: ZoneId.SigmascapeV30Savage ?? 754,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O7S Atomic Ray',
        type: 'Ability',
        netRegex: { id: '278D', source: 'Guardian', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Atomic Ray — Drop Fire Orbs Safely & Move Out!' },
        },
      },
      {
        id: 'O7S Demon Simulation',
        type: 'Ability',
        netRegex: { id: '2B36', source: 'Guardian', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Demon Simulation — Prepare for Shockwave Knockback & Chakra Towers!' },
        },
      },
      {
        id: 'O7S Shockwave',
        type: 'Ability',
        netRegex: { id: '2783', source: 'Guardian', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shockwave — Center Knockback, Stand Close or Use Knockback Immunity!' },
        },
      },
      {
        id: 'O7S Missile Simulation',
        type: 'Ability',
        netRegex: { id: '2764', source: 'Guardian', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Missile Simulation — Watch & Dodge Crossing Arena Missiles!' },
        },
      },
      {
        id: 'O7S Chakra Burst',
        type: 'Ability',
        netRegex: { id: '2787', source: 'Guardian', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chakra Burst — Soak Glowing Chakra Towers!' },
        },
      },
      {
        id: 'O7S Ink',
        type: 'Ability',
        netRegex: { id: '277D', source: 'Guardian', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ink — Bait & Move Out of Dark Ink Puddles!' },
        },
      },
      {
        id: 'O7S Diffractive Plasma',
        type: 'Ability',
        netRegex: { id: '278B', source: 'Guardian', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'O7S Tentacle Simulation',
        type: 'Ability',
        netRegex: { id: '275E', source: 'Guardian', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tentacle Simulation — Bait & Dodge Ultros Tentacles!' },
        },
      },
      {
        id: 'O7S Main Cannon',
        type: 'Ability',
        netRegex: { id: '2790', source: 'Guardian', capture: false },
        suppressSeconds: 6,
        response: Responses.bigAoe(),
      },
      {
        id: 'O7S Diffractive Laser',
        type: 'Ability',
        netRegex: { id: '2780', source: 'Guardian', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diffractive Laser — Frontal Tank Cleave, Stay Behind Boss!' },
        },
      },
      {
        id: 'O7S Bomb Deployment',
        type: 'Ability',
        netRegex: { id: '2762', source: 'Guardian', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bomb Deployment — Handle Bomblet & Avoid Blast!' },
        },
      },
      {
        id: 'O7S Magnetism Repel',
        type: 'Ability',
        netRegex: { id: '2779', source: 'Fire Control System', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magnetism / Repel — Check Tether Polarity (+ / -)!' },
        },
      },
      {
        id: 'O7S Viral Weapon',
        type: 'Ability',
        netRegex: { id: '277C', source: 'Guardian', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Viral Weapon — Heavy Raidwide + Virus Roles Assigned!' },
        },
      },
      {
        id: 'O7S Enrage',
        type: 'StartsUsing',
        netRegex: { id: '2791', source: 'Guardian', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Guardian Now!' },
        },
      },
    ],
  });
})();
