// Actionable gap-fill overlay for Smileton (ZoneId: 976)
// Uses mergeWithUpstream: true so ALL upstream triggers and timeline stay intact.
// All ability IDs verified directly from upstream smileton.ts and smileton.txt.

(() => {
  Options.Triggers.push({
    id: 'Smileton',
    zoneId: ZoneId.Smileton ?? 976,
    mergeWithUpstream: true,
    triggers: [
      // --------------------------- Face ----------------------------
      {
        id: 'Smileton Face Upside Down',
        type: 'StartsUsing',
        netRegex: { id: '6739', source: 'Face', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Wall Faces Flipping — Re-check Red/Blue Lanes',
          },
        },
      },
      {
        id: 'Smileton Face Temper Temper',
        type: 'StartsUsing',
        netRegex: { id: '6740', source: 'Face', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Fiery Floor AoEs',
          },
        },
      },

      // ------------------------ Frameworker ------------------------
      {
        id: 'Smileton Frameworker Print Workers',
        type: 'StartsUsing',
        netRegex: { id: '6DBC', source: 'Frameworker', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Clones Spawning — Watch Leap Landing Arrows',
          },
        },
      },
      {
        id: 'Smileton Frameworker Leap Forward',
        type: 'StartsUsing',
        netRegex: { id: ['6746', '6747'], source: ['Frameworker', 'Printed Worker'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Behind Leap Arrow (Huge Frontal Cleave)',
          },
        },
      },
      {
        id: 'Smileton Frameworker Omnidimensional Onslaught',
        type: 'StartsUsing',
        netRegex: { id: '6748', source: 'Frameworker', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Cones => Move Into First Hit',
          },
        },
      },

      // ---------------------- The Big Cheese -----------------------
      {
        id: 'Smileton The Big Cheese Explosives Distribution',
        type: 'StartsUsing',
        netRegex: { id: '674E', source: 'The Big Cheese', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Watch Conveyor Bombs — Dodge Fast Row First, Then Slow',
          },
        },
      },
      {
        id: 'Smileton The Big Cheese Dispense Explosives',
        type: 'StartsUsing',
        netRegex: { id: '6C30', source: 'The Big Cheese', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Floor Mines Dropping — Note Mine Locations',
          },
        },
      },
      {
        id: 'Smileton The Big Cheese Explosive Power',
        type: 'StartsUsing',
        netRegex: { id: '6C31', source: 'The Big Cheese', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Away from Floor Mines',
          },
        },
      },
    ],
  });
})();
