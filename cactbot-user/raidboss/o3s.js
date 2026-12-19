// Supplemental strategy triggers for Deltascape V3.0 (Savage) (O3S - Halicarnassus, ZoneId: 697)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o3s.ts and o3s.txt.

(() => {
  Options.Triggers.push({
    id: 'DeltascapeV30Savage',
    zoneId: ZoneId.DeltascapeV30Savage ?? 697,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O3S Sword Dance',
        type: 'Ability',
        netRegex: { id: '2307', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sword Dance — Dodge Boss Sword Cleaves!' },
        },
      },
      {
        id: 'O3S Haste',
        type: 'Ability',
        netRegex: { id: ['22F4', '22F5'], source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Haste — Fast Spellblade Incoming!' },
        },
      },
      {
        id: 'O3S Spellblade Fire III',
        type: 'Ability',
        netRegex: { id: '22EC', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spellblade Fire III — Stop Moving & Actions!' },
        },
      },
      {
        id: 'O3S Spellblade Blizzard III',
        type: 'Ability',
        netRegex: { id: '22ED', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spellblade Blizzard III — Keep Moving!' },
        },
      },
      {
        id: 'O3S Spellblade Thunder III',
        type: 'Ability',
        netRegex: { id: '22EE', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spellblade Thunder III — Go to Flanks (Sides)!' },
        },
      },
      {
        id: 'O3S The Playing Field',
        type: 'Ability',
        netRegex: { id: ['2300', '2301'], source: 'Halicarnassus', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'The Playing Field — Stand on Your Role Tile!' },
        },
      },
      {
        id: 'O3S Mindjack',
        type: 'Ability',
        netRegex: { id: '22FA', source: 'Halicarnassus', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Mindjack — Check Forced March Arrow & Aim for Safe Tile!' },
        },
      },
      {
        id: 'O3S Uplift',
        type: 'Ability',
        netRegex: { id: '230D', source: 'Halicarnassus', capture: false },
        suppressSeconds: 6,
        response: Responses.aoe(),
      },
      {
        id: 'O3S Apanda Magic Hammer',
        type: 'Ability',
        netRegex: { id: '2314', source: 'Apanda', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magic Hammer — Dodge Apanda Circle AoE & Burn Add!' },
        },
      },
    ],
  });
})();
