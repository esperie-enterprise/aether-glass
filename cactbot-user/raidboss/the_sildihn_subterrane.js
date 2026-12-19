// Actionable gap-fill overlay for The Sil'dihn Subterrane (ZoneId: 1069)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline stay intact.
// All ability IDs verified directly from upstream the_sildihn_subterrane.ts and the_sildihn_subterrane.txt.

(() => {
  Options.Triggers.push({
    id: 'TheSildihnSubterrane',
    zoneId: ZoneId.TheSildihnSubterrane ?? 1069,
    mergeWithUpstream: true,
    triggers: [
      // --------------------- Geryon the Steer ----------------------
      {
        id: 'Sildihn Geryon Colossal Slam',
        type: 'StartsUsing',
        netRegex: { id: '74D0', source: 'Geryon the Steer', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Wide Frontal Cone',
          },
        },
      },

      // -------------------------- Silkie ---------------------------
      {
        id: 'Sildihn Silkie Suds Stored',
        type: 'StartsUsing',
        netRegex: { id: ['7735', '7736'], source: 'Silkie' },
        infoText: (_data, matches, output) =>
          matches.id === '7735' ? output.bracing() : output.chilling(),
        outputStrings: {
          bracing: {
            en: 'Green Tail Stored — Donut (Under) Next',
          },
          chilling: {
            en: 'Blue Tail Stored — Cross (Intercards) Next',
          },
        },
      },
      {
        id: 'Sildihn Silkie Fresh Puff',
        type: 'StartsUsing',
        netRegex: { id: '773D', source: 'Silkie', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Puffs Spawning — Track Puff Positions & Colors',
          },
        },
      },
      {
        id: 'Sildihn Silkie Spot Remover',
        type: 'StartsUsing',
        netRegex: { id: '7742', source: 'Silkie', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Baited Puddles',
          },
        },
      },
      {
        id: 'Sildihn Silkie Eastern Ewers',
        type: 'StartsUsing',
        netRegex: { id: '7747', source: 'Silkie', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ewer Water Lines',
          },
        },
      },

      // -------------------- Gladiator of Sil'dih -------------------
      {
        id: 'Sildihn Gladiator Flash of Steel Variant',
        type: 'StartsUsing',
        netRegex: { id: ['764C', '764F'], source: 'Gladiator of Sil\'dih', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'Sildihn Gladiator Hateful Visage',
        type: 'StartsUsing',
        netRegex: { id: '7651', source: 'Gladiator of Sil\'dih', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Statues Spawning — Dodge Intersecting Wall Lasers',
          },
        },
      },
      {
        id: 'Sildihn Gladiator Wrath of Ruin',
        type: 'StartsUsing',
        netRegex: { id: '7645', source: 'Gladiator of Sil\'dih', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge 2x Waves of Crossing Orb Lasers',
          },
        },
      },
      {
        id: 'Sildihn Gladiator Sundered Remains',
        type: 'StartsUsing',
        netRegex: { id: '7648', source: 'Gladiator of Sil\'dih', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Sequential Ground Circles — Move Into First Hit',
          },
        },
      },

      // ------------------ Shadowcaster Zeless Gah ------------------
      {
        id: 'Sildihn Shadowcaster Infern Brand',
        type: 'StartsUsing',
        netRegex: { id: '7491', source: 'Shadowcaster Zeless Gah', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Watch Spawning Portals & Fireballs',
          },
        },
      },
      {
        id: 'Sildihn Shadowcaster Cryptic Portal',
        type: 'StartsUsing',
        netRegex: { id: ['7492', '7493'], source: 'Shadowcaster Zeless Gah' },
        durationSeconds: 6,
        alertText: (_data, matches, output) =>
          matches.id === '7492' ? output.teleport() : output.rotate(),
        outputStrings: {
          teleport: {
            en: 'Track Arrow Teleports — Move Away from Destination',
          },
          rotate: {
            en: 'Track Rotating Fireballs — Move to Safe Spot',
          },
        },
      },
      {
        id: 'Sildihn Shadowcaster Infern Ward',
        type: 'StartsUsing',
        netRegex: { id: '7496', source: 'Shadowcaster Zeless Gah', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Crossing Fire Lasers (Watch Arrow Order)',
          },
        },
      },
      {
        id: 'Sildihn Shadowcaster Pure Fire',
        type: 'StartsUsing',
        netRegex: { id: '74A0', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Baited Fire Circles',
          },
        },
      },
      {
        id: 'Sildihn Shadowcaster Cast Shadow',
        type: 'Ability',
        netRegex: { id: '749A', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Pie-Slice Cones => Move Into First Hit',
          },
        },
      },
      {
        id: 'Sildihn Shadowcaster Blazing Benifice',
        type: 'StartsUsing',
        netRegex: { id: '74A5', source: 'Arcane Font', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Portal Line Lasers',
          },
        },
      },

      // ----------------------- Thorne Knight -----------------------
      {
        id: 'Sildihn Thorne Knight Spring to Life',
        type: 'StartsUsing',
        netRegex: { id: ['70ED', '70EE'], source: 'Thorne Knight', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Match Arm Colors — Dodge Activated Puppet & Artillery Lanes',
          },
        },
      },
      {
        id: 'Sildihn Thorne Knight Slashburn',
        type: 'StartsUsing',
        netRegex: { id: ['70EF', '70F0', '70F1', '7102'], source: 'Thorne Knight', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Slashburn Halves (Check Reversed Marker)',
          },
        },
      },
      {
        id: 'Sildihn Thorne Knight Blaze of Glory',
        type: 'StartsUsing',
        netRegex: { id: '70F4', source: 'Thorne Knight', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Fireballs Spawning — Dodge Cardinal (+) Cross Explosions',
          },
        },
      },
      {
        id: 'Sildihn Thorne Knight Signal Flare',
        type: 'Ability',
        netRegex: { id: '70F5', source: 'Thorne Knight', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge 3x Cascading Circle AoEs',
          },
        },
      },
    ],
  });
})();
