// Supplemental triggers for The Interphos (Queen Eternal Normal, ZoneId: 1202)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream queen-eternal.txt.

(() => {
  Options.Triggers.push({
    id: 'TheInterphos',
    zoneId: ZoneId.TheInterphos ?? 1202,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Queen Eternal Royal Domain',
        type: 'StartsUsing',
        netRegex: { id: '8EFB', source: 'Queen Eternal', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Royal Domain) — Mitigate & Heal' },
        },
      },
      {
        id: 'Queen Eternal Waltz of the Regalia',
        type: 'StartsUsing',
        netRegex: { id: '8F17', source: 'Queen Eternal', capture: false },
        suppressSeconds: 10,
        durationSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Keep Moving — Dodge Sequential Target Circles!' },
        },
      },
    ],
  });
})();
