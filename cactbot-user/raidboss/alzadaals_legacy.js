// Actionable gap-fill overlay for Alzadaal's Legacy (ZoneId: 1050)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline stay intact.
// All ability IDs verified directly from upstream alzadaals_legacy.ts and alzadaals_legacy.txt.

(() => {
  Options.Triggers.push({
    id: 'AlzadaalsLegacy',
    zoneId: ZoneId.AlzadaalsLegacy ?? 1050,
    mergeWithUpstream: true,
    triggers: [
      // ---------------------- Armored Chariot ----------------------
      {
        id: 'Alzadaal Armored Chariot Assail',
        type: 'Ability',
        netRegex: { id: ['6F28', '6F29'], source: 'Armored Chariot' },
        suppressSeconds: 5,
        infoText: (_data, matches, output) =>
          matches.id === '6F29' ? output.twoWaves() : output.oneWave(),
        outputStrings: {
          oneWave: {
            en: 'Stand Behind Boss Shield Side (1 Wave)',
          },
          twoWaves: {
            en: 'Stand Behind Boss Shield Side (2 Waves — Watch Rotation)',
          },
        },
      },

      // ------------------------- Kapikulu --------------------------
      {
        id: 'Alzadaal Kapikulu Wild Weave',
        type: 'StartsUsing',
        netRegex: { id: '6F69', source: 'Kapikulu', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Cloth Pillars Dropping — Note Green & Yellow Positions',
          },
        },
      },
      {
        id: 'Alzadaal Kapikulu Basting Blade',
        type: 'StartsUsing',
        netRegex: { id: '6F68', source: 'Kapikulu', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Wide Line Cleave',
          },
        },
      },
    ],
  });
})();
