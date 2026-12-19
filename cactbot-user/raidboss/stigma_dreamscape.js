// Actionable gap-fill overlay for The Stigma Dreamscape (ZoneId: 986)
// Uses mergeWithUpstream: true so ALL upstream triggers and timeline stay intact.
// All ability IDs verified directly from upstream stigma_dreamscape.ts and stigma_dreamscape.txt.

(() => {
  Options.Triggers.push({
    id: 'TheStigmaDreamscape',
    zoneId: ZoneId.TheStigmaDreamscape ?? 986,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------ Arch-Lambda ------------------------
      {
        id: 'Dreamscape Arch-Lambda Wave Cannon',
        type: 'StartsUsing',
        netRegex: { id: '63AF', source: 'Arch-Lambda', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Behind Boss (Massive Frontal Laser)',
          },
        },
      },
      {
        id: 'Dreamscape Arch-Lambda Auto-mobile Sniper Cannon',
        type: 'StartsUsing',
        netRegex: { id: '63B0', source: 'Arch-Lambda', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread for Sequential 1-4 Line Lasers',
          },
        },
      },

      // ------------------------- Stigma-4 --------------------------
      {
        id: 'Dreamscape Stigma-4 AI Takeover',
        type: 'StartsUsing',
        netRegex: { id: '6429', source: 'Stigma-4', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Watch Tethered Add Spawning',
          },
        },
      },
      {
        id: 'Dreamscape Stigma-4 Multi-AI Takeover',
        type: 'StartsUsing',
        netRegex: { id: '6C4B', source: 'Stigma-4', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dual Adds Spawning — Dodge Dragon/Omega + Side Punches',
          },
        },
      },
      {
        id: 'Dreamscape Stigma-4 Mindhack',
        type: 'StartsUsing',
        netRegex: { id: '6430', source: 'Stigma-4', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Forced March Coming — Aim Into Safe Spot',
          },
        },
      },
    ],
  });
})();
