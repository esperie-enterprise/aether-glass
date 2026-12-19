// Supplemental triggers for Everkeep (Zoraal Ja Normal, ZoneId: 1200)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream zoraal-ja.txt.

(() => {
  Options.Triggers.push({
    id: 'Everkeep',
    zoneId: ZoneId.Everkeep ?? 1200,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ZoraalJa Fire III',
        type: 'StartsUsing',
        netRegex: { id: '9378', source: 'Zoraal Ja', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Fire III) — Do Not Overlap Circles!' },
        },
      },
    ],
  });
})();
