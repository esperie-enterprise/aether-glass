// Supplemental strategy triggers for Deltascape V4.0 (Savage) (O4S - Exdeath / Neo Exdeath, ZoneId: 698)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o4s.ts and o4s.txt.

(() => {
  Options.Triggers.push({
    id: 'DeltascapeV40Savage',
    zoneId: ZoneId.DeltascapeV40Savage ?? 698,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O4S Exdeath White Hole',
        type: 'Ability',
        netRegex: { id: '23FF', source: 'Exdeath', capture: false },
        suppressSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'White Hole — Healers Top Party to 100% HP Immediately!' },
        },
      },
      {
        id: 'O4S Exdeath The Decisive Battle',
        type: 'Ability',
        netRegex: { id: '2408', source: 'Exdeath', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Decisive Battle — Watch Edge Face for Collision Knockback!' },
        },
      },
      {
        id: 'O4S Exdeath Collision',
        type: 'Ability',
        netRegex: { id: '2409', source: 'Exdeath', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Collision — Knockback from Edge Face! Stand Close or Immune!' },
        },
      },
      {
        id: 'O4S Exdeath Zombie Breath',
        type: 'Ability',
        netRegex: { id: '240B', source: 'Exdeath', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Zombie Breath — Get Off Half-Room Front Cone!' },
        },
      },
      {
        id: 'O4S Exdeath Holy',
        type: 'Ability',
        netRegex: { id: '2403', source: 'Exdeath', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Holy — Stack Together to Share Damage!' },
        },
      },
      {
        id: 'O4S Exdeath Black Hole',
        type: 'Ability',
        netRegex: { id: '2406', source: 'Exdeath', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Black Hole — Kite Tethered Orbs & Avoid Roaming Black Holes!' },
        },
      },
      {
        id: 'O4S Meteor',
        type: 'Ability',
        netRegex: { id: ['2404', '2424'], source: ['Exdeath', 'Neo Exdeath'], capture: false },
        suppressSeconds: 6,
        response: Responses.bigAoe(),
      },
      {
        id: 'O4S Neo Aero III',
        type: 'Ability',
        netRegex: { id: '2419', source: 'Neo Exdeath', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aero III — Tank Buster + Knockback, Mitigate & Watch Edge!' },
        },
      },
      {
        id: 'O4S Neo Emptiness',
        type: 'Ability',
        netRegex: { id: '2420', source: 'Neo Exdeath', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Emptiness — Dodge Roaming Void Orbs!' },
        },
      },
      {
        id: 'O4S Neo Light And Darkness',
        type: 'Ability',
        netRegex: { id: '241F', source: 'Neo Exdeath', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light and Darkness — Flares Spread Edges, Stack Holy, Tanks Mitigate!' },
        },
      },
      {
        id: 'O4S Neo Charybdis',
        type: 'Ability',
        netRegex: { id: '2423', source: 'Neo Exdeath', capture: false },
        suppressSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Charybdis (1 HP) — Healers Top Party Immediately!' },
        },
      },
      {
        id: 'O4S Neo The Final Battle',
        type: 'Ability',
        netRegex: { id: '242A', source: 'Neo Exdeath', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'The Final Battle — Final Phase! Prepare for Grand Cross Omega!' },
        },
      },
      {
        id: 'O4S Neo Flying Frenzy Enrage',
        type: 'Ability',
        netRegex: { id: ['2427', '2429'], source: 'Neo Exdeath', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frenzied Enrage — Heavy Raidwide Spam, Burn Neo Exdeath!' },
        },
      },
    ],
  });
})();
