// Supplemental triggers for Storm's Crown (Barbariccia Normal, ZoneId: 1071)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream barbariccia.txt.

(() => {
  Options.Triggers.push({
    id: 'StormsCrown',
    zoneId: ZoneId.StormsCrown ?? 1071,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Barbariccia Teasing Tangles',
        type: 'StartsUsing',
        netRegex: { id: ['75DE', '75DF'], source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tethered Circles — Dodge Inside Your Hair Circle!' },
        },
      },
      {
        id: 'Barbariccia Secret Breeze',
        type: 'StartsUsing',
        netRegex: { id: '75C4', source: 'Barbariccia', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cardinal Cones => Dodge Follow-Up Baited Cones!' },
        },
      },
      {
        id: 'Barbariccia Void Aero',
        type: 'StartsUsing',
        netRegex: { id: ['746A', '746B'], source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wind AoEs (Void Aero)!' },
        },
      },
      {
        id: 'Barbariccia Curling Iron',
        type: 'StartsUsing',
        netRegex: { id: '75B2', source: 'Barbariccia', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase Transition — Step Out of Hitbox & Prepare for Raidwide' },
        },
      },
      {
        id: 'Barbariccia Catabasis',
        type: 'StartsUsing',
        netRegex: { id: '75E3', source: 'Barbariccia', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'Barbariccia Winding Gale',
        type: 'StartsUsing',
        netRegex: { id: '75CA', source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Curved Spiral Wind AoEs!' },
        },
      },
      {
        id: 'Barbariccia Tornado Chain',
        type: 'StartsUsing',
        netRegex: { id: '758E', source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        response: Responses.getOutThenIn(),
      },
      {
        id: 'Barbariccia Dry Blows',
        type: 'StartsUsing',
        netRegex: { id: '7593', source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Rapid Ground Quake Circles!' },
        },
      },
    ],
  });
})();
