// Supplemental triggers for Abyssos: The Sixth Circle (P6N, ZoneId: 1083)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p6n.txt.

(() => {
  Options.Triggers.push({
    id: 'AbyssosTheSixthCircle',
    zoneId: ZoneId.AbyssosTheSixthCircle ?? 1083,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P6N Aetheric Polyominoid',
        type: 'StartsUsing',
        netRegex: { id: '7853', source: 'Hegemone', capture: false },
        suppressSeconds: 5,
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tile Pattern — Stand on Safe Tile (Avoid + and X Lines!)' },
        },
      },
    ],
  });
})();
