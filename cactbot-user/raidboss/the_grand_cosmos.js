// Actionable gap-fill overlay for The Grand Cosmos (ZoneId: 884)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream the_grand_cosmos.ts and the_grand_cosmos.txt.

(() => {
  Options.Triggers.push({
    id: 'TheGrandCosmos',
    zoneId: ZoneId.TheGrandCosmos ?? 884,
    mergeWithUpstream: true,
    triggers: [
      // --------------------- Boss 1: Seeker of Solitude ----------------------
      {
        id: 'Cosmos Dark Shock Overlay',
        type: 'StartsUsing',
        netRegex: { id: '476E', source: 'Seeker of Solitude', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Ground Circles' },
        },
      },

      // ------------------------ Boss 2: Leannan Sith -------------------------
      {
        id: 'Cosmos Direct Seeding Overlay',
        type: 'StartsUsing',
        netRegex: { id: '471D', source: 'Leannan Sith', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Seeds Off Dark Tiles Onto Clean Green Tiles!' },
        },
      },
      {
        id: 'Cosmos Ireful Wind Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4721', source: 'Enslaved Love', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Across Grid — Align Seeds & Self (or Arm\'s Length)' },
        },
      },
      {
        id: 'Cosmos Ode To Far Winds Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4722', source: 'Leannan Sith', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wind Circles & Spread' },
        },
      },
      {
        id: 'Cosmos Ode To Fallen Petals Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4950', source: 'Leannan Sith', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Under Boss (Donut AoE!)' },
        },
      },

      // --------------------------- Boss 3: Lugus -----------------------------
      {
        id: 'Cosmos Otherworldly Heat Overlay',
        type: 'StartsUsing',
        netRegex: { id: '475C', source: 'Lugus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross AoEs — Spread Away From Furniture & Party!' },
        },
      },
      {
        id: 'Cosmos Fires Ire Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4761', source: 'Lugus', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cone After Charge — Step Out of Boss Front!' },
        },
      },
      {
        id: 'Cosmos Plummet Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4767', source: 'Lugus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Chandelier Circles' },
        },
      },
    ],
  });
})();
