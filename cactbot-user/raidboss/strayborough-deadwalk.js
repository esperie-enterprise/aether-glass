// Actionable gap-fill overlay for The Strayborough Deadwalk (ZoneId: 1204)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'The Strayborough Deadwalk',
    zoneId: ZoneId.TheStrayboroughDeadwalk ?? 1204,
    mergeWithUpstream: true,
    triggers: [
      // --------------- His Royal Headness Leonogg I ----------------
      {
        id: 'Strayborough Deadwalk Leonogg Team Spirit',
        type: 'StartsUsing',
        netRegex: { id: '8EAF', source: 'His Royal Headness Leonogg I', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dolls Spawning — Watch Charge Lanes',
          },
        },
      },
      {
        id: 'Strayborough Deadwalk Leonogg Scream',
        type: 'StartsUsing',
        netRegex: { id: '8EB2', source: 'His Royal Headness Leonogg I', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: '3x Pizza Slices — Start in 3rd, Move Into 1st',
          },
        },
      },

      // ---------------------- Jack-in-the-Pot ----------------------
      {
        id: 'Strayborough Deadwalk Jack Troubling Teacups',
        type: 'StartsUsing',
        netRegex: { id: '8F6C', source: 'Jack-in-the-Pot', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Watch Ghost-Tethered Teacups',
          },
        },
      },
      {
        id: 'Strayborough Deadwalk Jack Tea Awhirl',
        type: 'StartsUsing',
        netRegex: { id: '8F6D', source: 'Jack-in-the-Pot', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Track Spinning Haunted Cups — Move Away When Stopped',
          },
        },
      },
      {
        id: 'Strayborough Deadwalk Jack Tricksome Treat',
        type: 'StartsUsing',
        netRegex: { id: '8F70', source: 'Stray Phantagenitrix', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Away from Haunted Teacups',
          },
        },
      },
      {
        id: 'Strayborough Deadwalk Jack Toiling Teapots',
        type: 'StartsUsing',
        netRegex: { id: '8F72', source: 'Jack-in-the-Pot', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: '3x Poison Teapots — Wait in Last, Move Into Cleared First',
          },
        },
      },
      {
        id: 'Strayborough Deadwalk Jack Piping Pour',
        type: 'StartsUsing',
        netRegex: { id: '8F73', source: 'Spectral Samovar', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Expanding Poison Teapots',
          },
        },
      },

      // ------------------------- Träumerei -------------------------
      {
        id: 'Strayborough Deadwalk Träumerei Poltergeist',
        type: 'StartsUsing',
        netRegex: { id: '910C', source: 'Träumerei', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Cross Walls Dropping — Dodge Lines (Ghost Can Pass Through)',
          },
        },
      },
      {
        id: 'Strayborough Deadwalk Träumerei Memorial March',
        type: 'StartsUsing',
        netRegex: { id: ['90C9', '9110'], source: 'Träumerei' },
        infoText: (_data, matches, output) =>
          matches.id === '90C9' ? output.lines() : output.tethers(),
        outputStrings: {
          lines: {
            en: 'Line Ghosts Spawning — Prepare to Dodge Lanes',
          },
          tethers: {
            en: 'Tether Ghosts Spawning — Prepare to Become Ghost & Stretch',
          },
        },
      },
    ],
  });
})();
