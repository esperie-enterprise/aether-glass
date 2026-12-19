// Actionable gap-fill overlay for Vanaspati (ZoneId: 970)
// Uses mergeWithUpstream: true so ALL upstream triggers and timeline stay intact.
// All ability IDs verified directly from upstream vanaspati.ts and vanaspati.txt.

(() => {
  Options.Triggers.push({
    id: 'Vanaspati',
    zoneId: ZoneId.Vanaspati ?? 970,
    mergeWithUpstream: true,
    triggers: [
      // --------------------- Terminus Snatcher ---------------------
      {
        id: 'Vanaspati Terminus Snatcher Lost Hope',
        type: 'StartsUsing',
        netRegex: { id: '6237', source: 'Terminus Snatcher', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Temporary Misdirection — Watch Your Movement Arrow',
          },
        },
      },

      // --------------------- Terminus Wrecker ----------------------
      {
        id: 'Vanaspati Terminus Wrecker Unholy Water',
        type: 'StartsUsing',
        netRegex: { id: '6CCC', source: 'Terminus Wrecker', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Water Bubbles Spawning — Note Bubble Positions',
          },
        },
      },
      {
        id: 'Vanaspati Terminus Wrecker Aether Siphon',
        type: 'StartsUsing',
        netRegex: { id: ['6239', '623A'], source: 'Terminus Wrecker' },
        infoText: (_data, matches, output) =>
          matches.id === '6239' ? output.bubbleNext() : output.knockbackNext(),
        outputStrings: {
          bubbleNext: {
            en: 'Fire Absorbed — Get In Bubble Next',
          },
          knockbackNext: {
            en: 'Water Absorbed — Knockback Next (Avoid Bubbles)',
          },
        },
      },
      {
        id: 'Vanaspati Terminus Wrecker Poison Heart',
        type: 'Ability',
        netRegex: { id: '623F', source: 'Terminus Wrecker', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stack Together',
          },
        },
      },

      // ------------------------- Svarbhanu -------------------------
      {
        id: 'Vanaspati Svarbhanu Cosmic Kiss Knockback',
        type: 'StartsUsing',
        netRegex: { id: '6251', source: 'Svarbhanu', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Knockback from Center — Aim Into Safe Color or Use KB Immunity',
          },
        },
      },
      {
        id: 'Vanaspati Svarbhanu Crumbling Sky',
        type: 'Ability',
        netRegex: { id: '624E', source: 'Svarbhanu', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Meteors Dropping — Dodge Circles & Track Safe Color',
          },
        },
      },
    ],
  });
})();
