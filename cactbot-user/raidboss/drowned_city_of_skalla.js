// Supplemental strategy triggers for The Drowned City of Skalla (ZoneId: 1172)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream drowned_city_of_skalla.ts and drowned_city_of_skalla.txt.

(() => {
  Options.Triggers.push({
    id: 'TheDrownedCityOfSkalla',
    zoneId: ZoneId.TheDrownedCityOfSkalla ?? 1172,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------- Kelpie --------------------------
      {
        id: 'Skalla Kelpie Gallop',
        type: 'StartsUsing',
        netRegex: { id: '2653', source: 'Kelpie', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Boss Charge Path (Gallop)!' },
        },
      },

      // ----------------------- The Old One -----------------------
      {
        id: 'Skalla Old One Mystic Light',
        type: 'StartsUsing',
        netRegex: { id: '2657', source: 'The Old One', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Frontal Cone (Mystic Light)!' },
        },
      },
      {
        id: 'Skalla Old One Mystic Flame',
        type: 'StartsUsing',
        netRegex: { id: '2658', source: 'The Old One', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circle AoEs (Mystic Flame)' },
        },
      },
      {
        id: 'Skalla Old One Shifting Light',
        type: 'StartsUsing',
        netRegex: { id: '265A', source: 'The Old One', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spriggan Transform — Use Bomb Action on Subservient Adds!' },
        },
      },
      {
        id: 'Skalla Old One Order To Detonate',
        type: 'StartsUsing',
        netRegex: { id: '265B', source: 'The Old One', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Destroy All Subservient Adds Before They Explode!' },
        },
      },
    ],
  });
})();
