// Actionable gap-fill overlay for The Fell Court of Troia (ZoneId: 1070)
// Uses mergeWithUpstream: true so ALL upstream triggers and timeline stay intact.
// All ability IDs verified directly from upstream the_fell_court_of_troia.ts and the_fell_court_of_troia.txt.

(() => {
  Options.Triggers.push({
    id: 'TheFellCourtOfTroia',
    zoneId: ZoneId.TheFellCourtOfTroia ?? 1070,
    mergeWithUpstream: true,
    triggers: [
      // ----------------------- Evil Dreamer ------------------------
      {
        id: 'Troia Evil Dreamer Endless Nightmare',
        type: 'StartsUsing',
        netRegex: { id: '73BE', source: 'Evil Dreamer', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Burn Boss Fast — Enrage Casting',
          },
        },
      },

      // ------------------------- Beatrice --------------------------
      {
        id: 'Troia Beatrice Voidshaker',
        type: 'StartsUsing',
        netRegex: { id: '747E', source: 'Beatrice', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Behind Boss (Wide Frontal Cone) => Spread After',
          },
        },
      },
      {
        id: 'Troia Beatrice Toric Void',
        type: 'StartsUsing',
        netRegex: { id: ['7485', '79E6'], source: 'Beatrice', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Inside Donut Ring (While Looking Away)',
          },
        },
      },

      // ----------------------- Scarmiglione ------------------------
      {
        id: 'Troia Scarmiglione Blighted Bedevilment',
        type: 'StartsUsing',
        netRegex: { id: '761B', source: 'Scarmiglione', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out of Center => Knockback Into Intact Wall',
          },
        },
      },
      {
        id: 'Troia Scarmiglione Creeping Decay',
        type: 'StartsUsing',
        netRegex: { id: '7620', source: 'Scarmiglione', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Add Phase — Kill All Adds Fast',
          },
        },
      },
      {
        id: 'Troia Scarmiglione Nox',
        type: 'Ability',
        netRegex: { id: '7621', source: 'Scarmiglione', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Expanding Dark Circles',
          },
        },
      },
      {
        id: 'Troia Scarmiglione Corruptors Pitch',
        type: 'StartsUsing',
        netRegex: { id: '7625', source: 'Scarmiglione', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Heavy Raidwide — Mitigate & Heal',
          },
        },
      },
    ],
  });
})();
