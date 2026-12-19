// Actionable gap-fill overlay for The Aetherfont (ZoneId: 1126)
// Uses mergeWithUpstream: true so ALL upstream triggers and timeline stay intact.
// All ability IDs verified directly from upstream aetherfont.ts and aetherfont.txt.

(() => {
  Options.Triggers.push({
    id: 'TheAetherfont',
    zoneId: ZoneId.TheAetherfont ?? 1126,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------- Lyngbakr --------------------------
      {
        id: 'Aetherfont Lyngbakr Resonant Frequency',
        type: 'StartsUsing',
        netRegex: { id: '823B', source: 'Lyngbakr', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Small Crystal Explosions',
          },
        },
      },
      {
        id: 'Aetherfont Lyngbakr Explosive Frequency',
        type: 'StartsUsing',
        netRegex: { id: '823C', source: 'Lyngbakr', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Far Away from Large Crystals',
          },
        },
      },

      // --------------------------- Arkas ---------------------------
      {
        id: 'Aetherfont Arkas Lightning Leap',
        type: 'StartsUsing',
        netRegex: { id: ['824E', '824F'], source: 'Arkas', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Away from Leap Target => Dodge Branching Lightning Lines',
          },
        },
      },
      {
        id: 'Aetherfont Arkas Lightning Rampage',
        type: 'StartsUsing',
        netRegex: { id: '860E', source: 'Arkas', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: '4x Lightning Leaps — Dodge Circles & Branching Lines',
          },
        },
      },
      {
        id: 'Aetherfont Arkas Spinning Claw',
        type: 'StartsUsing',
        netRegex: { id: '8252', source: 'Arkas', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out => Dodge Radiating Lightning Lines',
          },
        },
      },
      {
        id: 'Aetherfont Arkas Electric Eruption',
        type: 'StartsUsing',
        netRegex: { id: '834F', source: 'Arkas', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Expanding Lightning Floor Circles',
          },
        },
      },

      // ------------------------ Octomammoth ------------------------
      {
        id: 'Aetherfont Octomammoth Octostroke',
        type: 'StartsUsing',
        netRegex: { id: '8243', source: 'Octomammoth', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stand on Safe Side of Platform (Away from Raised Tentacles)',
          },
        },
      },
      {
        id: 'Aetherfont Octomammoth Vivid Eyes',
        type: 'StartsUsing',
        netRegex: { id: '824B', source: 'Octomammoth', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Donut AoE — Hug Inner or Far Edge of Platform',
          },
        },
      },
      {
        id: 'Aetherfont Octomammoth Telekinesis',
        type: 'StartsUsing',
        netRegex: { id: '8245', source: 'Octomammoth', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Move to Untethered Platform (Falling Crystals)',
          },
        },
      },
    ],
  });
})();
