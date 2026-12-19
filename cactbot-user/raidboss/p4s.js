// Supplemental triggers for Asphodelos: The Fourth Circle (Savage) (P4S, ZoneId: 1009)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p4s.txt.

(() => {
  Options.Triggers.push({
    id: 'AsphodelosTheFourthCircleSavage',
    zoneId: ZoneId.AsphodelosTheFourthCircleSavage ?? 1009,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P4S Decollation Enrage',
        type: 'StartsUsing',
        netRegex: { id: '6A0B', source: 'Hesperos', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
      {
        id: 'P4S Ultimate Impulse Enrage',
        type: 'StartsUsing',
        netRegex: { id: '6A37', source: 'Hesperos', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
