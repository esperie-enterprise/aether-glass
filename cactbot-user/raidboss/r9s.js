// Actionable gap-fill overlay for AAC Heavyweight M1 (Savage, ZoneId: 1321)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacHeavyweightM1Savage',
    zoneId: ZoneId.AacHeavyweightM1Savage ?? 1321,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R9S Overlay Dead Wake',
        type: 'StartsUsing',
        netRegex: { id: 'B367', source: 'Coffinmaker', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Coffinmaker Advancing — Watch Shrinking Arena & Burn Add',
          },
        },
      },
      {
        id: 'R9S Overlay Pulping Pulse',
        type: 'StartsUsing',
        netRegex: { id: 'B373', source: 'Vamp Fatale', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Pulping Pulse — Bait & Dodge Ground AoEs',
          },
        },
      },
      {
        id: 'R9S Overlay Hell in a Cell',
        type: 'StartsUsing',
        netRegex: { id: 'B395', source: 'Vamp Fatale', capture: false },
        suppressSeconds: 10,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Hell in a Cell — Soak Assigned Cages & Burn Fast',
          },
        },
      },
      {
        id: 'R9S Overlay Sanguine Scratch',
        type: 'StartsUsing',
        netRegex: { id: 'B3A5', source: 'Vamp Fatale', capture: false },
        suppressSeconds: 10,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Sanguine Scratch — Dodge Rotating Cleave Cones',
          },
        },
      },
      {
        id: 'R9S Overlay Breakdown Drop',
        type: 'StartsUsing',
        netRegex: { id: ['B3A8', 'B3AA'], source: 'Vampette Fatale', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Breakdown Drop — Dodge Bat Ground AoEs',
          },
        },
      },
      {
        id: 'R9S Overlay Finale Fatale Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'B36E', source: 'Vamp Fatale', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Finale Fatale) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
