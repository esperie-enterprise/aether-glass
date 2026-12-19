// Supplemental strategy triggers for The Temple of the Fist (ZoneId: 663)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream temple_of_the_fist.ts and temple_of_the_fist.txt.

(() => {
  Options.Triggers.push({
    id: 'TheTempleOfTheFist',
    zoneId: ZoneId.TheTempleOfTheFist ?? 663,
    mergeWithUpstream: true,
    triggers: [
      // ---------------- Coeurl Sruti & Smriti --------------------
      {
        id: 'Temple Sruti Radial Blaster',
        type: 'StartsUsing',
        netRegex: { id: '1FD3', source: 'Coeurl Sruti', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Sruti Circle AoE (Radial Blaster)!' },
        },
      },
      {
        id: 'Temple Smriti Wide Blaster',
        type: 'StartsUsing',
        netRegex: { id: '1FD4', source: 'Coeurl Smriti', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Smriti (Wide Frontal Cone)!' },
        },
      },
      {
        id: 'Temple Coeurl Basic Instinct',
        type: 'Ability',
        netRegex: { id: '1FD5', source: ['Coeurl Sruti', 'Coeurl Smriti'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Surviving Coeurl Enraged — Heavy Damage, Burn Fast!' },
        },
      },
      {
        id: 'Temple Coeurl Heat Lightning',
        type: 'StartsUsing',
        netRegex: { id: '1FD7', source: ['Coeurl Sruti', 'Coeurl Smriti'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Lightning Circles (Heat Lightning)!' },
        },
      },

      // ------------------------- Arbuda --------------------------
      {
        id: 'Temple Arbuda Tapas',
        type: 'StartsUsing',
        netRegex: { id: '1FE3', source: 'Arbuda', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Ground Circles (Tapas)' },
        },
      },

      // --------------------- Ivon Coeurlfist ---------------------
      {
        id: 'Temple Ivon Hurricane Kick',
        type: 'StartsUsing',
        netRegex: { id: '1FE5', source: 'Ivon Coeurlfist', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (270° Hurricane Kick)!' },
        },
      },
      {
        id: 'Temple Ivon Silent Roar',
        type: 'StartsUsing',
        netRegex: { id: '1FEB', source: 'Ivon Coeurlfist', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Boss Front Line (Silent Roar)!' },
        },
      },
      {
        id: 'Temple Ivon Furious Fists',
        type: 'Ability',
        netRegex: { id: '1FEF', source: 'Ivon Coeurlfist', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Collect Golden Chakra Orbs Before Impact Raidwide!' },
        },
      },
    ],
  });
})();
