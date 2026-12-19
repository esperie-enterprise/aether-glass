// Supplemental triggers for Mount Ordeals (Rubicante Normal, ZoneId: 1095)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream rubicante.txt.

(() => {
  Options.Triggers.push({
    id: 'MountOrdeals',
    zoneId: ZoneId.MountOrdeals ?? 1095,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Rubicante Arch Inferno',
        type: 'StartsUsing',
        netRegex: { id: '7CC7', source: 'Rubicante', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotating Fire AoEs — Stay Out of Center & Follow Rotation!' },
        },
      },
      {
        id: 'Rubicante Conflagration',
        type: 'StartsUsing',
        netRegex: { id: '7CCB', source: 'Rubicante', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Laser (Conflagration) While Rotating!' },
        },
      },
      {
        id: 'Rubicante Radial Flagration',
        type: 'StartsUsing',
        netRegex: { id: '7CCC', source: 'Rubicante', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Around Boss (Protean Cones!)' },
        },
      },
    ],
  });
})();
