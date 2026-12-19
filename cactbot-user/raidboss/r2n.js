// Supplemental triggers for AAC Light-heavyweight M2 (Honey B. Lovely Normal, ZoneId: 1227)
// Uses mergeWithUpstream: true so 100% of upstream triggers and timeline are preserved.
// All ability IDs verified directly from upstream r2n.txt.

(() => {
  Options.Triggers.push({
    id: 'AacLightHeavyweightM2',
    zoneId: ZoneId.AacLightHeavyweightM2 ?? 1227,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R2N Honey B. Live',
        type: 'StartsUsing',
        netRegex: { id: '9A7E', source: 'Honey B. Lovely', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Heart Phase Starting (Avoid Taking 4 Hearts!)' },
        },
      },
      {
        id: 'R2N Love Me Tender',
        type: 'StartsUsing',
        netRegex: { id: '9174', source: 'Honey B. Lovely', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Floating Hearts & Expanding AoEs!' },
        },
      },
      {
        id: 'R2N Fracture',
        type: 'StartsUsing',
        netRegex: { id: '9178', source: 'Honey B. Lovely', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Heart Towers (Use Low-Heart Players!)' },
        },
      },
      {
        id: 'R2N Splash of Venom Store',
        type: 'StartsUsing',
        netRegex: { id: '9169', source: 'Honey B. Lovely', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stored: Spread Out After Next Cast' },
        },
      },
      {
        id: 'R2N Splash of Venom Resolve',
        type: 'StartsUsing',
        netRegex: { id: '916F', source: 'Honey B. Lovely', capture: false },
        suppressSeconds: 5,
        response: Responses.spread(),
      },
      {
        id: 'R2N Drop of Venom Store',
        type: 'StartsUsing',
        netRegex: { id: '916A', source: 'Honey B. Lovely', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stored: Stack Together After Next Cast' },
        },
      },
      {
        id: 'R2N Alarm Pheromones',
        type: 'StartsUsing',
        netRegex: { id: '917D', source: 'Honey B. Lovely', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Edge Bees — Dodge Sweeping Line Charges!' },
        },
      },
    ],
  });
})();
