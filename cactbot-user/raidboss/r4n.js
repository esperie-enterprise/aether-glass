// Supplemental triggers for AAC Light-heavyweight M4 (Wicked Thunder Normal, ZoneId: 1231)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// Covers disabled Bewitching Flight grid lines, Thunderslam spreads, and Wicked Hypercannon 10-hit beam.
// All ability IDs verified directly from upstream r4n.ts and r4n.txt.

(() => {
  Options.Triggers.push({
    id: 'AacLightHeavyweightM4',
    zoneId: ZoneId.AacLightHeavyweightM4 ?? 1231,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R4N Bewitching Flight Lines',
        type: 'StartsUsing',
        netRegex: { id: ['8DE4', '8DE6'], source: ['Wicked Thunder', 'Wicked Replica'], capture: false },
        suppressSeconds: 6,
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Cleaves => Step Into Cleared Grid Lanes!' },
        },
      },
      {
        id: 'R4N Thunderslam',
        type: 'StartsUsing',
        netRegex: { id: '92C6', source: 'Wicked Thunder', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Thunderslam) — Avoid Overlapping Circles!' },
        },
      },
      {
        id: 'R4N Wicked Hypercannon',
        type: 'StartsUsing',
        netRegex: { id: ['92B1', '92B2'], source: 'Wicked Thunder', capture: false },
        suppressSeconds: 6,
        durationSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '10-Hit Stack Beam — Stack Together, Heavy Mit & Healing!' },
        },
      },
    ],
  });
})();
