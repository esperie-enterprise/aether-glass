// Supplemental strategy triggers for The Minstrel's Ballad: Endsinger's Aria (Endsinger EX, ZoneId: 998)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream endsinger-ex.ts and endsinger-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladEndsingersAria',
    zoneId: ZoneId.TheMinstrelsBalladEndsingersAria ?? 998,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'EndsingerEx Fatalism Enrage Prep',
        type: 'StartsUsing',
        netRegex: { id: '7031', source: 'The Endsinger', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Fatalism — Enrage Sequence Starting, Burn Boss!' },
        },
      },
      {
        id: 'EndsingerEx Ultimate Fate Enrage',
        type: 'StartsUsing',
        netRegex: { id: '7032', source: 'The Endsinger', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ultimate Fate Enrage — Burn Endsinger Now!' },
        },
      },
    ],
  });
})();
