// Supplemental strategy triggers for Deltascape V2.0 (Savage) (O2S - Catastrophe, ZoneId: 696)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o2s.ts and o2s.txt.

(() => {
  Options.Triggers.push({
    id: 'DeltascapeV20Savage',
    zoneId: ZoneId.DeltascapeV20Savage ?? 696,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O2S Tremblor',
        type: 'Ability',
        netRegex: { id: '2373', source: 'Catastrophe', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'O2S Antilight',
        type: 'Ability',
        netRegex: { id: '2361', source: 'Catastrophe', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Antilight — Dodge Dark Spheres (Levitate if Ground Pattern)!' },
        },
      },
      {
        id: 'O2S Gravitational Distortion',
        type: 'Ability',
        netRegex: { id: '2369', source: 'Catastrophe', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gravitational Distortion — Yellow: Levitate, Purple: Ground!' },
        },
      },
      {
        id: 'O2S Gravitational Explosion',
        type: 'Ability',
        netRegex: { id: '2367', source: 'Catastrophe', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'O2S Erosion',
        type: 'Ability',
        netRegex: { id: '235B', source: 'Fleshy Member', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Erosion — Move Away from Tentacle Proximity Drop!' },
        },
      },
      {
        id: 'O2S Epicenter',
        type: 'Ability',
        netRegex: { id: '2357', source: 'Catastrophe', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Epicenter — Move Far Away from Glowing Edge Marker!' },
        },
      },
      {
        id: 'O2S Main Quake',
        type: 'Ability',
        netRegex: { id: '2359', source: 'Catastrophe', capture: false },
        suppressSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Main Quake — Levitate Now!' },
        },
      },
      {
        id: 'O2S Long Drop',
        type: 'Ability',
        netRegex: { id: '236B', source: 'Catastrophe', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Long Drop — Arena Knockback, Stand Close or Use Knockback Immunity!' },
        },
      },
      {
        id: 'O2S Gravitational Wave Enrage',
        type: 'StartsUsing',
        netRegex: { id: '25A2', source: 'Catastrophe', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gravitational Wave Enrage — Burn Catastrophe Now!' },
        },
      },
    ],
  });
})();
