// Supplemental triggers for Asphodelos: The Second Circle (Savage) (P2S, ZoneId: 1005)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p2s.txt.

(() => {
  Options.Triggers.push({
    id: 'AsphodelosTheSecondCircleSavage',
    zoneId: ZoneId.AsphodelosTheSecondCircleSavage ?? 1005,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P2S Sewage Eruption',
        type: 'StartsUsing',
        netRegex: { id: '6830', source: 'Hippokampos', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sewage Eruption — Bait & Dodge 3 Ground AoEs' },
        },
      },
      {
        id: 'P2S Sewage Deluge Enrage',
        type: 'StartsUsing',
        netRegex: { id: '6834', source: 'Hippokampos', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
