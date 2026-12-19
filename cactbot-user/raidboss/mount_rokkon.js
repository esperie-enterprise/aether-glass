// Actionable gap-fill overlay for Mount Rokkon (ZoneId: 1137)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline stay intact.
// All ability IDs verified directly from upstream mount_rokkon.ts and mount_rokkon.txt.

(() => {
  Options.Triggers.push({
    id: 'MountRokkon',
    zoneId: ZoneId.MountRokkon ?? 1137,
    mergeWithUpstream: true,
    triggers: [
      // ------------------- Yozakura the Fleeting -------------------
      {
        id: 'Rokkon Yozakura Bunshin',
        type: 'StartsUsing',
        netRegex: { id: '837E', source: 'Yozakura the Fleeting', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Clone Spawning — Watch Clone Position',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Mudrain',
        type: 'StartsUsing',
        netRegex: { id: '8389', source: 'Yozakura the Fleeting', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Mud Puddles — Stay Out of Mud',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Mud Pie',
        type: 'StartsUsing',
        netRegex: { id: '838D', source: 'Yozakura the Fleeting', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Wide Mud Line AoEs',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Windblossom Whirl',
        type: 'StartsUsing',
        netRegex: { id: '8390', source: 'Yozakura the Fleeting', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Under Boss (Donuts) + Dodge Lightning Circles',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Seasons of the Fleeting',
        type: 'StartsUsing',
        netRegex: { id: '8381', source: 'Yozakura the Fleeting', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: '4x Sequential Seasons — Dodge Line & Pinwheel Order',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Levinblossom Lance',
        type: 'StartsUsing',
        netRegex: { id: ['8397', '8398'], source: 'Yozakura the Fleeting' },
        alertText: (_data, matches, output) =>
          matches.id === '8397' ? output.ccw() : output.cw(),
        outputStrings: {
          ccw: {
            en: 'Rotate Counterclockwise (Blue Lance)',
          },
          cw: {
            en: 'Rotate Clockwise (Orange Lance)',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Donden-gaeshi',
        type: 'StartsUsing',
        netRegex: { id: '839C', source: 'Yozakura the Fleeting', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dogs Swapping — Track White Dog & Look Away',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Fireblossom Flare',
        type: 'StartsUsing',
        netRegex: { id: '83A0', source: 'Yozakura the Fleeting', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Baited Fire Circles',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Nubuki',
        type: 'StartsUsing',
        netRegex: { id: '83A1', source: 'Yozakura the Fleeting', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Spreading Root Vines',
          },
        },
      },
      {
        id: 'Rokkon Yozakura Witherwind',
        type: 'StartsUsing',
        netRegex: { id: '83A7', source: 'Yozakura the Fleeting', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Moving Tornadoes',
          },
        },
      },

      // --------------------- Moko the Restless ---------------------
      {
        id: 'Rokkon Moko Soldiers of Death',
        type: 'StartsUsing',
        netRegex: { id: '8593', source: 'Moko the Restless', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Archers Spawning — Find Safe Spot from Arrow Volleys',
          },
        },
      },
      {
        id: 'Rokkon Moko Spearmans Orders',
        type: 'StartsUsing',
        netRegex: { id: '8595', source: 'Moko the Restless', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Marching Spearmen Lanes',
          },
        },
      },
      {
        id: 'Rokkon Moko Boundless Scarlet',
        type: 'StartsUsing',
        netRegex: { id: '8599', source: 'Moko the Restless', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Fire Z-Lines => Move Into Safe Gap Before Explosions',
          },
        },
      },
      {
        id: 'Rokkon Moko Boundless Azure',
        type: 'StartsUsing',
        netRegex: { id: '859D', source: 'Moko the Restless', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Water Z-Lines => Move Away from Expanding Waves',
          },
        },
      },
      {
        id: 'Rokkon Moko Untempered Sword',
        type: 'StartsUsing',
        netRegex: { id: '85A8', source: 'Moko the Restless', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Swords Dropping — Dodge Circles & Sequential Line Cleaves',
          },
        },
      },
      {
        id: 'Rokkon Moko Moonless Night',
        type: 'StartsUsing',
        netRegex: { id: '85AB', source: 'Moko the Restless', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Oni Claws Spawning — Get Away from Large Claw Circles',
          },
        },
      },
      {
        id: 'Rokkon Moko Tengu-yobi',
        type: 'StartsUsing',
        netRegex: { id: '85A1', source: 'Moko the Restless', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Tengu Spawning — Dodge Knockback Lines',
          },
        },
      },
      {
        id: 'Rokkon Moko Yama-kagura',
        type: 'StartsUsing',
        netRegex: { id: '85A2', source: 'Ill-come Tengu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Tengu Knockback Lines (Or Use KB Immunity)',
          },
        },
      },
      {
        id: 'Rokkon Moko Ghastly Grasp',
        type: 'StartsUsing',
        netRegex: { id: '85A3', source: 'Moko the Restless', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ground Hand Circles',
          },
        },
      },
      {
        id: 'Rokkon Moko Spiritspark',
        type: 'StartsUsing',
        netRegex: { id: '85A5', source: 'Moko the Restless', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Avoid Floating Heads & Dodge 4x Ground Fire Circles',
          },
        },
      },

      // --------------------- Gorai the Uncaged ---------------------
      {
        id: 'Rokkon Gorai Pure Shock',
        type: 'StartsUsing',
        netRegex: { id: '84ED', source: 'Gorai the Uncaged', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Kill White Baboon Inside Wall Before Self-destruct',
          },
        },
      },
      {
        id: 'Rokkon Gorai Impure Purgation',
        type: 'StartsUsing',
        netRegex: { id: '84E7', source: 'Gorai the Uncaged', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Pinwheel Cones => Move Into First Hit',
          },
        },
      },
      {
        id: 'Rokkon Gorai Spike of Flame',
        type: 'StartsUsing',
        netRegex: { id: '84E4', source: 'Gorai the Uncaged', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Targeted Fire Circles',
          },
        },
      },
      {
        id: 'Rokkon Gorai String Snap',
        type: 'StartsUsing',
        netRegex: { id: '84EA', source: 'Gorai the Uncaged', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Expanding Rings — Start Out, Move Into 1st Ring',
          },
        },
      },
      {
        id: 'Rokkon Gorai Thundercall',
        type: 'StartsUsing',
        netRegex: { id: '84F2', source: 'Gorai the Uncaged', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Lightning Orbs Spawning — Watch Hammer-Shrunk Safe Orb',
          },
        },
      },
      {
        id: 'Rokkon Gorai Humble Hammer',
        type: 'StartsUsing',
        netRegex: { id: '84F6', source: 'Gorai the Uncaged', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Hammer Circles — Stand Near Shrunk Orb',
          },
        },
      },
      {
        id: 'Rokkon Gorai Worldly Pursuit',
        type: 'StartsUsing',
        netRegex: { id: '84FB', source: 'Gorai the Uncaged', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: '5x Cross Jumps — Stand Diagonal to Each Landing',
          },
        },
      },
      {
        id: 'Rokkon Gorai Rousing Reincarnation',
        type: 'StartsUsing',
        netRegex: { id: '84DF', source: 'Gorai the Uncaged', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Tower Sequence Coming — Soak Towers to Clear Debuff',
          },
        },
      },

      // -------------------------- Shishio --------------------------
      {
        id: 'Rokkon Shishio Stormcloud Summons',
        type: 'StartsUsing',
        netRegex: { id: '83D7', source: 'Shishio', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Count Smokeater Inhales (More Inhales = Larger Cloud AoEs)',
          },
        },
      },
      {
        id: 'Rokkon Shishio Rokujo',
        type: 'StartsUsing',
        netRegex: { id: ['83DD', '87A5', '87AC'], source: 'Shishio', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Line Cleave + Watch Chaining Cloud AoEs',
          },
        },
      },
      {
        id: 'Rokkon Shishio Thunder Fold',
        type: 'StartsUsing',
        netRegex: { id: ['83E1', '87AD', '87FA'], source: 'Shishio', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Cloud Circles => Avoid Cloud-to-Cloud Lines',
          },
        },
      },
      {
        id: 'Rokkon Shishio Haunting Cry',
        type: 'StartsUsing',
        netRegex: { id: '83E8', source: 'Shishio', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Rokkon Shishio Feral Thrall Rush',
        type: 'StartsUsing',
        netRegex: { id: '83EE', source: 'Feral Thrall', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Thrall Line Charges + Poison Circles',
          },
        },
      },
      {
        id: 'Rokkon Shishio Focused Tremor',
        type: 'StartsUsing',
        netRegex: { id: '83E9', source: 'Shishio', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Raidwide + Outer Quicksand Forming',
          },
        },
      },
      {
        id: 'Rokkon Shishio Yoki',
        type: 'StartsUsing',
        netRegex: { id: '83EA', source: 'Shishio', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ground Circles (Stay Out of Quicksand)',
          },
        },
      },
      {
        id: 'Rokkon Shishio Yoki-uzu',
        type: 'StartsUsing',
        netRegex: { id: '83EC', source: 'Shishio', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out Into Outer Quicksand (Huge Point-Blank AoE)',
          },
        },
      },
      {
        id: 'Rokkon Shishio Reisho',
        type: 'StartsUsing',
        netRegex: { id: '872B', source: 'Haunting Thrall', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ghost Circle AoEs',
          },
        },
      },

      // -------------------------- Enenra ---------------------------
      {
        id: 'Rokkon Enenra Out of the Smoke',
        type: 'StartsUsing',
        netRegex: { id: '804C', source: 'Enenra', capture: false },
        suppressSeconds: 5,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Follow Smoke Trail — Get Behind Boss (180° Cleave)',
          },
        },
      },
      {
        id: 'Rokkon Enenra Kiseru Clamor',
        type: 'StartsUsing',
        netRegex: { id: '8048', source: 'Enenra', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Expanding Earth Rings — Wait Out, Move Into Center Ring',
          },
        },
      },
      {
        id: 'Rokkon Enenra Smoke and Mirrors',
        type: 'StartsUsing',
        netRegex: { id: '8043', source: 'Enenra', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Clone Split — Watch Both Enenras',
          },
        },
      },
      {
        id: 'Rokkon Enenra Smoldering Damnation',
        type: 'StartsUsing',
        netRegex: { id: '804F', source: 'Enenra', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge 3x Growing Ground Fire Circles',
          },
        },
      },
    ],
  });
})();
