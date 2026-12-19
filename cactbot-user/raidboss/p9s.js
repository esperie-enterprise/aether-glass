// Supplemental triggers for Anabaseios: The Ninth Circle (Savage) (P9S, ZoneId: 1148)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p9s.txt.

(() => {
  Options.Triggers.push({
    id: 'AnabaseiosTheNinthCircleSavage',
    zoneId: ZoneId.AnabaseiosTheNinthCircleSavage ?? 1148,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P9S Comet',
        type: 'StartsUsing',
        netRegex: { id: '8172', source: 'Kokytos', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Comet — Place Proximity Comets & Avoid Landing Spots' },
        },
      },
      {
        id: 'P9S Beastly Bile',
        type: 'StartsUsing',
        netRegex: { id: '8177', source: 'Kokytos', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Beastly Bile — Bait Furthest Poison Stack Away From Comets' },
        },
      },
      {
        id: 'P9S Thunderbolt',
        type: 'StartsUsing',
        netRegex: { id: '8179', source: 'Kokytos', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Thunderbolt — Bait Protean Cones Away From Comets!' },
        },
      },
      {
        id: 'P9S Ecliptic Meteor',
        type: 'StartsUsing',
        netRegex: { id: '8175', source: 'Kokytos', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ecliptic Meteor — Hide Behind Unmarked Comet!' },
        },
      },
      {
        id: 'P9S Disintegration Enrage',
        type: 'StartsUsing',
        netRegex: { id: '818A', source: 'Kokytos', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
