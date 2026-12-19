// Supplemental triggers for AAC Heavyweight M3 (The Tyrant Normal, ZoneId: 1324)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream r11n.txt.

(() => {
  Options.Triggers.push({
    id: 'AacHeavyweightM3',
    zoneId: ZoneId.AacHeavyweightM3 ?? 1324,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R11N Fire and Fury',
        type: 'StartsUsing',
        netRegex: { id: 'B3F7', source: 'The Tyrant', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Sides / Flanks (Front & Back Giant Cones!)' },
        },
      },
      {
        id: 'R11N Majestic Meteorain',
        type: 'StartsUsing',
        netRegex: { id: 'B3EB', source: 'The Tyrant', capture: false },
        suppressSeconds: 5,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Portal Meteors — Dodge Wide Line AoEs From Edge Portals!' },
        },
      },
    ],
  });
})();
