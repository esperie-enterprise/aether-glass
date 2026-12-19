// Supplemental triggers for Worqor Lar Dor (Valigarmanda Normal, ZoneId: 1195)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream valigarmanda.txt.

(() => {
  Options.Triggers.push({
    id: 'WorqorLarDor',
    zoneId: ZoneId.WorqorLarDor ?? 1195,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Valigarmanda Hail of Feathers',
        type: 'Ability',
        netRegex: { id: '8D4A', source: 'Valigarmanda', capture: false },
        suppressSeconds: 6,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Feather AoEs — Stay Clear of Dropped Feathers!' },
        },
      },
    ],
  });
})();
