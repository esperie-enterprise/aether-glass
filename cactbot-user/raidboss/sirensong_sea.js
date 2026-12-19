// Supplemental strategy triggers for The Sirensong Sea (ZoneId: 1142)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream sirensong_sea.ts and sirensong_sea.txt.

(() => {
  Options.Triggers.push({
    id: 'TheSirensongSea',
    zoneId: ZoneId.TheSirensongSea ?? 1142,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Lugat --------------------------
      {
        id: 'Sirensong Lugat Amorphous Applause',
        type: 'StartsUsing',
        netRegex: { id: '1F56', source: 'Lugat', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Behind Boss (180° Cleave)' },
        },
      },
      {
        id: 'Sirensong Lugat Concussive Oscillation',
        type: 'StartsUsing',
        netRegex: { id: '1F5B', source: 'Lugat', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Boss Center AoE!' },
        },
      },

      // ---------------------- The Governor -----------------------
      {
        id: 'Sirensong Governor Shadow Split',
        type: 'StartsUsing',
        netRegex: { id: '1F61', source: 'The Governor', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Splitting — Watch Double Shadowflow Safe Wedge!' },
        },
      },

      // ------------------------- Lorelei -------------------------
      {
        id: 'Sirensong Lorelei Virgin Tears',
        type: 'Ability',
        netRegex: { id: '1F69', source: 'Lorelei', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blue Puddles Spawning — Avoid During Forced March!' },
        },
      },
      {
        id: 'Sirensong Lorelei Void Water III',
        type: 'StartsUsing',
        netRegex: { id: '1F68', source: 'Lorelei', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Water Circle AoE!' },
        },
      },
    ],
  });
})();
