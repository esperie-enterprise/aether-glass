// Supplemental triggers for Abyssos: The Sixth Circle (Savage) (P6S, ZoneId: 1084)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p6s.txt.

(() => {
  Options.Triggers.push({
    id: 'AbyssosTheSixthCircleSavage',
    zoneId: ZoneId.AbyssosTheSixthCircleSavage ?? 1084,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P6S Dark Ashes',
        type: 'StartsUsing',
        netRegex: { id: '788D', source: 'Hegemone', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Ashes — Spread During Choros Ixou!' },
        },
      },
      {
        id: 'P6S Dark Sphere Spread',
        type: 'StartsUsing',
        netRegex: { id: '788F', source: 'Hegemone', capture: false },
        suppressSeconds: 5,
        response: Responses.spread('alert'),
      },
      {
        id: 'P6S Hemitheos\'s Dark IV Enrage',
        type: 'StartsUsing',
        netRegex: { id: '7893', source: 'Hegemone', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
