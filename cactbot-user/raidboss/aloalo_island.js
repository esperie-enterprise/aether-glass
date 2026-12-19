// Actionable gap-fill overlay for Aloalo Island (ZoneId: 1176)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline stay intact.
// All ability IDs verified directly from upstream aloalo_island.ts and aloalo_island.txt.

(() => {
  Options.Triggers.push({
    id: 'AloaloIsland',
    zoneId: ZoneId.AloaloIsland ?? 1176,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Quaqua ---------------------------
      {
        id: 'Aloalo Quaqua Howl',
        type: 'StartsUsing',
        netRegex: { id: '8B96', source: 'Quaqua', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Familiar Spawning — Watch Fire Lines or Exaflares',
          },
        },
      },
      {
        id: 'Aloalo Quaqua Scalding Waves',
        type: 'StartsUsing',
        netRegex: { id: '8B97', source: 'Anala Familiar', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Bouncing Fire Lines',
          },
        },
      },
      {
        id: 'Aloalo Quaqua Cloud to Ground',
        type: 'StartsUsing',
        netRegex: { id: '8B9B', source: 'Drake Familiar', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Moving Exaflares',
          },
        },
      },
      {
        id: 'Aloalo Quaqua Flowing Lance',
        type: 'StartsUsing',
        netRegex: { id: '8BA1', source: 'Quaqua', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Rotating Water Spear Crosses',
          },
        },
      },
      {
        id: 'Aloalo Quaqua Arcane Pursuit',
        type: 'StartsUsing',
        netRegex: { id: '8BA4', source: 'Quaqua', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Purple Orbs Spawning — Lead Tethered Orb Into Light to Cleanse',
          },
        },
      },

      // ------------------------- Ketuduke --------------------------
      {
        id: 'Aloalo Ketuduke Spring Crystals',
        type: 'StartsUsing',
        netRegex: { id: '8A79', source: 'Ketuduke', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Crystals Spawning — Watch Orb Circles & Diamond Lines',
          },
        },
      },
      {
        id: 'Aloalo Ketuduke Saturate',
        type: 'StartsUsing',
        netRegex: { id: ['8A7C', '8A7D', '8A7E', '8A7F'], source: 'Spring Crystal' },
        suppressSeconds: 5,
        alertText: (_data, matches, output) =>
          (matches.id === '8A7C' || matches.id === '8A7D') ? output.orbs() : output.lines(),
        outputStrings: {
          orbs: {
            en: 'Away from Round Crystal Orbs',
          },
          lines: {
            en: 'Dodge Diamond Crystal Line Lasers',
          },
        },
      },
      {
        id: 'Aloalo Ketuduke Bubble Net',
        type: 'StartsUsing',
        netRegex: { id: ['8A80', '8A93'], source: 'Ketuduke' },
        infoText: (_data, matches, output) =>
          matches.id === '8A80' ? output.crystals() : output.adds(),
        outputStrings: {
          crystals: {
            en: 'Bubble Net — Track Bubbled Crystal Positions',
          },
          adds: {
            en: 'Raidwide + Bubble Net — Watch Bubbled Adds',
          },
        },
      },
      {
        id: 'Aloalo Ketuduke Strewn Bubbles',
        type: 'StartsUsing',
        netRegex: { id: '8A86', source: 'Ketuduke', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Moving Bubble Arches',
          },
        },
      },
      {
        id: 'Aloalo Ketuduke Blowing Bubbles',
        type: 'StartsUsing',
        netRegex: { id: '8A88', source: 'Ketuduke', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Floating Bubbles (Traps You)',
          },
        },
      },
      {
        id: 'Aloalo Ketuduke Hydrobomb',
        type: 'StartsUsing',
        netRegex: { id: '8AA1', source: 'Ketuduke', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Keep Moving — Dodge 3x Baited Water Puddles',
          },
        },
      },
      {
        id: 'Aloalo Ketuduke Hydrosurge',
        type: 'StartsUsing',
        netRegex: { id: '8A8B', source: 'Ketuduke', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Water Divider Forming — Stay Off Center Line',
          },
        },
      },

      // --------------------------- Lala ----------------------------
      {
        id: 'Aloalo Lala Arcane Plot',
        type: 'StartsUsing',
        netRegex: { id: ['8875', '8876'], source: 'Lala' },
        alertText: (_data, matches, output) =>
          matches.id === '8875' ? output.squares() : output.row(),
        outputStrings: {
          squares: {
            en: 'Blue Squares Spreading — Stand on Isolated Safe Tile',
          },
          row: {
            en: 'Blue Squares Spreading — Find Safe Row (Prep Forced March)',
          },
        },
      },
      {
        id: 'Aloalo Lala Volcanic Coordinates',
        type: 'StartsUsing',
        netRegex: { id: '8D2C', source: 'Lala', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge 2x Baited Volcanic Circles',
          },
        },
      },

      // -------------------------- Statice --------------------------
      {
        id: 'Aloalo Statice Surprise Balloon',
        type: 'StartsUsing',
        netRegex: { id: '892E', source: 'Statice', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Balloons & Needles — Dodge Needle Lines & Prep Knockback',
          },
        },
      },
      {
        id: 'Aloalo Statice 4-tonze Weight',
        type: 'StartsUsing',
        netRegex: { id: '8931', source: 'Statice', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Outer Weight Circles on Knockback',
          },
        },
      },
      {
        id: 'Aloalo Statice Pinwheel',
        type: 'StartsUsing',
        netRegex: { id: '8933', source: 'Statice', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Rotating Fire Bars — Follow Safe Pie Slices',
          },
        },
      },
      {
        id: 'Aloalo Statice Dartboard',
        type: 'StartsUsing',
        netRegex: { id: '8938', source: 'Statice', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dartboard — Stand on Green Slice (Avoid Matched Hazard Color)',
          },
        },
      },
      {
        id: 'Aloalo Statice Thunderstorm',
        type: 'StartsUsing',
        netRegex: { id: '8939', source: 'Statice', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge 3x Lightning Circles on Dartboard',
          },
        },
      },
      {
        id: 'Aloalo Statice Whoopee Cushion',
        type: 'StartsUsing',
        netRegex: { id: '8945', source: 'Statice', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Cushions Spawning — Prep to Stand on Cushion',
          },
        },
      },
      {
        id: 'Aloalo Statice Present Box',
        type: 'StartsUsing',
        netRegex: { id: '893E', source: 'Statice', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Present Box — Dodge Missiles & Staff Donuts/Lines',
          },
        },
      },
      {
        id: 'Aloalo Statice Faerie Ring',
        type: 'StartsUsing',
        netRegex: { id: '893F', source: 'Surprising Staff', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Inside Staff Donut Ring (Avoid Line)',
          },
        },
      },
      {
        id: 'Aloalo Statice Jack-in-the-box',
        type: 'StartsUsing',
        netRegex: { id: '8936', source: 'Statice', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stand Near Calm Non-Twitching Chest (Avoid Fake Explosions)',
          },
        },
      },

      // ------------------------- Loquloqui -------------------------
      {
        id: 'Aloalo Loquloqui Summoning Rite',
        type: 'StartsUsing',
        netRegex: { id: '87BF', source: 'Loquloqui', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Adds Spawning — Dodge Bird Lines & Lizard Circles',
          },
        },
      },
      {
        id: 'Aloalo Loquloqui O Sky Be Mine',
        type: 'StartsUsing',
        netRegex: { id: '87C9', source: 'Loquloqui', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Boss Growing — Prep for Out (Sanctuary) + 5x Knockbacks',
          },
        },
      },
      {
        id: 'Aloalo Loquloqui Islebloom Light',
        type: 'StartsUsing',
        netRegex: { id: '87CD', source: 'Loquloqui', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ground Circles Between Knockbacks',
          },
        },
      },
    ],
  });
})();
