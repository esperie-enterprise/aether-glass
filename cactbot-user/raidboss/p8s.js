// Supplemental triggers for Abyssos: The Eighth Circle (Savage) (P8S, ZoneId: 1088)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p8s.txt.

(() => {
  Options.Triggers.push({
    id: 'AbyssosTheEighthCircleSavage',
    zoneId: ZoneId.AbyssosTheEighthCircleSavage ?? 1088,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P8S Fourfold Fires',
        type: 'StartsUsing',
        netRegex: { id: '78F2', source: 'Hephaistos', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fourfold Fires — Corner Proximity Flares, Get Middle!' },
        },
      },
      {
        id: 'P8S Genesis of Flame Enrage',
        type: 'StartsUsing',
        netRegex: { id: '794A', source: 'Hephaistos', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
      {
        id: 'P8S Ego Death Transition',
        type: 'StartsUsing',
        netRegex: { id: '79BA', source: 'Hephaistos', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ego Death — Phase Transition (Phoenix Revive)' },
        },
      },
      {
        id: 'P8S Ego Death Enrage',
        type: 'StartsUsing',
        netRegex: { id: '79E4', source: 'Hephaistos', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
