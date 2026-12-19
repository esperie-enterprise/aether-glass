// Supplemental strategy triggers for Deltascape V4.0 (O4N, ZoneId: 694)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o4n.ts and o4n.txt.

(() => {
  Options.Triggers.push({
    id: 'DeltascapeV40',
    zoneId: ZoneId.DeltascapeV40 ?? 694,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O4N Deathly Vine Clearout',
        type: 'StartsUsing',
        netRegex: { id: '24CC', source: 'Deathly Vine', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Deathly Vine Frontal Cones!' },
        },
      },
      {
        id: 'O4N Meteor Enrage',
        type: 'StartsUsing',
        netRegex: { id: '24C7', source: 'Exdeath', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage Cast (Meteor) — Burn Exdeath Now!' },
        },
      },
    ],
  });
})();
