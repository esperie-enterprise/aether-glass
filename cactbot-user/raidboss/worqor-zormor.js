// Actionable gap-fill overlay for Worqor Zormor (ZoneId: 1193)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'Worqor Zormor',
    zoneId: ZoneId.WorqorZormor ?? 1193,
    mergeWithUpstream: true,
    triggers: [
      // ----------------------- Ryoqor Terteh -----------------------
      {
        id: 'WorqorZormor Ryoqor Snowscoop',
        type: 'StartsUsing',
        netRegex: { id: '8DB3', source: 'Ryoqor Terteh', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Rolling Snowballs — Find Safe Lane Between Paths',
          },
        },
      },

      // ------------------------- Kahderyor -------------------------
      {
        id: 'WorqorZormor Kahderyor Crystalline Crush',
        type: 'StartsUsing',
        netRegex: { id: '8D39', source: 'Kahderyor', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stack in Center Tower',
          },
        },
      },

      // ------------------------- Gurfurlur -------------------------
      {
        id: 'WorqorZormor Gurfurlur Stonework',
        type: 'StartsUsing',
        netRegex: { id: '8DCD', source: 'Gurfurlur', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Elemental Tile Dropping — Avoid Impact Zone',
          },
        },
      },
      {
        id: 'WorqorZormor Gurfurlur Allfire Followup',
        type: 'Ability',
        netRegex: { id: '8DCF', source: 'Gurfurlur', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Move Into First Fire Wave',
          },
        },
      },
      {
        id: 'WorqorZormor Gurfurlur Volcanic Drop',
        type: 'StartsUsing',
        netRegex: { id: '8DD2', source: 'Gurfurlur', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Out (Volcanic Drop)',
          },
        },
      },
    ],
  });
})();
