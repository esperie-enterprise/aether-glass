// Actionable gap-fill overlay for Worqor Lar Dor (Extreme, ZoneId: 1196)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'WorqorLarDorExtreme',
    zoneId: ZoneId.WorqorLarDorExtreme ?? 1196,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Valigarmanda Ex Overlay Thunderous Breath',
        type: 'StartsUsing',
        netRegex: { id: '8FE2', source: 'Valigarmanda', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stand on Levitating Tile — Dodge Floating Spheres',
          },
        },
      },
      {
        id: 'Valigarmanda Ex Overlay Ice Talon',
        type: 'StartsUsing',
        netRegex: { id: '8FFA', source: 'Valigarmanda', capture: false },
        suppressSeconds: 5,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.other();
        },
        outputStrings: {
          tank: {
            en: 'Dual Tankbusters — Mitigate & Spread Apart',
          },
          other: {
            en: 'Dual Tankbusters — Stay Clear of Tanks',
          },
        },
      },
    ],
  });
})();
