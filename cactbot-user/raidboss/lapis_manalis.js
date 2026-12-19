// Actionable gap-fill overlay for Lapis Manalis (ZoneId: 1097)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline stay intact.
// All ability IDs verified directly from upstream lapis_manalis.ts and lapis_manalis.txt.

(() => {
  Options.Triggers.push({
    id: 'LapisManalis',
    zoneId: ZoneId.LapisManalis ?? 1097,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Albion ---------------------------
      {
        id: 'Lapis Manalis Albion Knock on Ice',
        type: 'StartsUsing',
        netRegex: { id: '7A7F', source: 'Albion', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Boulders Dropping — Dodge Impact & Keep One Intact',
          },
        },
      },

      // ----------------------- Galatea Magna -----------------------
      {
        id: 'Lapis Manalis Galatea Magna Scarecrow Chase',
        type: 'Ability',
        netRegex: { id: '7A9B', source: 'Galatea Magna', capture: false },
        suppressSeconds: 6,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Track Numbered Portals — Dodge Sequential Cross Cleaves',
          },
        },
      },

      // ------------------------- Cagnazzo --------------------------
      {
        id: 'Lapis Manalis Cagnazzo Antediluvian',
        type: 'Ability',
        netRegex: { id: '7990', source: 'Cagnazzo', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Water Puddles Spawning — Watch Knockback Landing',
          },
        },
      },
      {
        id: 'Lapis Manalis Cagnazzo Hydraulic Ram',
        type: 'Ability',
        netRegex: { id: '7FB4', source: 'Cagnazzo', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Cagnazzo Dash Lanes',
          },
        },
      },
      {
        id: 'Lapis Manalis Cagnazzo Cursed Tide',
        type: 'StartsUsing',
        netRegex: { id: '799A', source: 'Cagnazzo', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Add Phase — Kill All Water Adds Before Tsunami',
          },
        },
      },
      {
        id: 'Lapis Manalis Cagnazzo Hydrovent',
        type: 'Ability',
        netRegex: { id: '79A0', source: 'Cagnazzo', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Baited Water Circles',
          },
        },
      },
      {
        id: 'Lapis Manalis Cagnazzo Void Miasma',
        type: 'Ability',
        netRegex: { id: '7FB3', source: 'Cagnazzo', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Baited Cones & Dodge Radiating Slice AoEs',
          },
        },
      },
    ],
  });
})();
