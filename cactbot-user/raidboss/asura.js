// Supplemental triggers for The Gilded Araya (Asura Normal, ZoneId: 1136)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream asura.txt.

(() => {
  Options.Triggers.push({
    id: 'TheGildedAraya',
    zoneId: ZoneId.TheGildedAraya ?? 1136,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Asura Asuri Chakra',
        type: 'StartsUsing',
        netRegex: { id: '8C9A', source: 'Asura', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Concentric Rings — Stand in Safe Ring Gap!' },
        },
      },
      {
        id: 'Asura Myriad Aspects',
        type: 'StartsUsing',
        netRegex: { id: '8CB3', source: 'Asura', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Alternating Cones — Step Into First Exploded Slice!' },
        },
      },
      {
        id: 'Asura Bladescatter',
        type: 'StartsUsing',
        netRegex: { id: '8C98', source: 'Asura', capture: false },
        suppressSeconds: 6,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bladescatter — Sidestep Sequential Sweeping Blade Lines!' },
        },
      },
      {
        id: 'Asura Ordered Chaos',
        type: 'StartsUsing',
        netRegex: { id: '8CA2', source: 'Asura', capture: false },
        response: Responses.spread(),
      },
    ],
  });
})();
