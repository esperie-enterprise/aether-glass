// Supplemental triggers for Asphodelos: The First Circle (Savage) (P1S, ZoneId: 1003)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p1s.txt.

(() => {
  Options.Triggers.push({
    id: 'AsphodelosTheFirstCircleSavage',
    zoneId: ZoneId.AsphodelosTheFirstCircleSavage ?? 1003,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P1S Intemperance',
        type: 'StartsUsing',
        netRegex: { id: '661E', source: 'Erichthonios', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Intemperance — Go to Starting Tile & Check Cubes' },
        },
      },
      {
        id: 'P1S Lethe Enrage',
        type: 'StartsUsing',
        netRegex: { id: '6618', source: 'Erichthonios', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
