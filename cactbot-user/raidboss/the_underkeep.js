// Actionable gap-fill overlay for The Underkeep (ZoneId: 1266)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TheUnderkeep',
    zoneId: ZoneId.TheUnderkeep ?? 1266,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Gargant --------------------------
      {
        id: 'Underkeep Gargant Aerial Ambush',
        type: 'StartsUsing',
        netRegex: { id: 'A62E', source: 'Gargant', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Step Out of Boss Dash Lane',
          },
        },
      },
      {
        id: 'Underkeep Gargant Earthsong',
        type: 'StartsUsing',
        netRegex: { id: 'A630', source: 'Gargant', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Sand Spheres Spawning — Stand in 2nd Set, Move Into 1st',
          },
        },
      },
      {
        id: 'Underkeep Gargant Sphere Shatter',
        type: 'StartsUsing',
        netRegex: { id: ['A631', 'A87F'], source: 'Sand Sphere', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Move Into Cleared Sand Sphere Area',
          },
        },
      },

      // ------------------------ Soldier S0 -------------------------
      {
        id: 'Underkeep Soldier S0 Static Force',
        type: 'StartsUsing',
        netRegex: { id: 'A64E', source: 'Soldier S0', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Cones in Safe Quadrant',
          },
        },
      },
      {
        id: 'Underkeep Soldier S0 Electric Excess',
        type: 'StartsUsing',
        netRegex: { id: 'A64A', source: 'Soldier S0', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Out in Safe Half',
          },
        },
      },

      // ------------------------ Valia Pira -------------------------
      {
        id: 'Underkeep Valia Pira Bloodmarch',
        type: 'StartsUsing',
        netRegex: { id: 'A6F3', source: 'Valia Pira', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Pink Orb Teleporting — Follow Tether Arrow',
          },
        },
      },
    ],
  });
})();
