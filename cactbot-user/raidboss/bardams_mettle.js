// Supplemental strategy triggers for Bardam's Mettle (ZoneId: 1143)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream bardams_mettle.ts and bardams_mettle.txt.

(() => {
  Options.Triggers.push({
    id: 'BardamsMettle',
    zoneId: ZoneId.BardamsMettle ?? 1143,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------- Garula --------------------------
      {
        id: 'Bardams Mettle Garula Heave',
        type: 'StartsUsing',
        netRegex: { id: '1EF7', source: 'Garula', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Front Cone (Heave)!' },
        },
      },
      {
        id: 'Bardams Mettle Garula Crumbling Crust',
        type: 'Ability',
        netRegex: { id: '1F13', source: 'Garula', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Rock Circles' },
        },
      },

      // ------------------------- Bardam --------------------------
      {
        id: 'Bardams Mettle Hunter Magnetism',
        type: 'StartsUsing',
        netRegex: { id: '1F08', source: 'Hunter Of Bardam', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Draw-In Pull — Move Out of AoE Right After!' },
        },
      },
      {
        id: 'Bardams Mettle Tremblor',
        type: 'StartsUsing',
        netRegex: { id: ['257C', '2585'], source: ['Bardam', 'Hunter Of Bardam'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Expanding Ring AoEs' },
        },
      },
      {
        id: 'Bardams Mettle Throwing Spear Charge',
        type: 'StartsUsing',
        netRegex: { id: '257F', source: 'Throwing Spear', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Spear Line Paths!' },
        },
      },
      {
        id: 'Bardams Mettle Bardams Ring',
        type: 'StartsUsing',
        netRegex: { id: '2581', source: 'Bardam', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stay Inside Safe Donut Rings => Spread!' },
        },
      },
      {
        id: 'Bardams Mettle Heavy Strike',
        type: 'StartsUsing',
        netRegex: { id: '2577', source: ['Hunter Of Bardam', 'Warrior Of Bardam'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Warrior/Hunter (270° Heavy Strike x3)!' },
        },
      },
      {
        id: 'Bardams Mettle Comet Impact',
        type: 'StartsUsing',
        netRegex: { id: '2580', source: 'Star Shard', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Star Shard Proximity Marker!' },
        },
      },

      // --------------------------- Yol ---------------------------
      {
        id: 'Bardams Mettle Yol Pinion',
        type: 'StartsUsing',
        netRegex: { id: ['1F11', '2593'], source: 'Yol Feather', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Feather Line AoEs!' },
        },
      },
    ],
  });
})();
