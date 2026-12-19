// Supplemental triggers for Abyssos: The Fifth Circle (P5N, ZoneId: 1081)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p5n.txt.

(() => {
  Options.Triggers.push({
    id: 'AbyssosTheFifthCircle',
    zoneId: ZoneId.AbyssosTheFifthCircle ?? 1081,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P5N Venom Squall',
        type: 'StartsUsing',
        netRegex: { id: '76EC', source: 'Proto-Carbuncle', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread => Dodge Baited Puddles => Stack' },
        },
      },
    ],
  });
})();
