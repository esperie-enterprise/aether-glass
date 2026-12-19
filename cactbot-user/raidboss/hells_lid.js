// Actionable strategy-augmented triggers & timeline for Hells' Lid (ZoneId: 742)
// Preserves all 7 upstream triggers + 3 timelineTriggers and adds 10-Tonze Slash, Disrobe, The Patient Blade, Whisper in the Wind, Late Harvest, Reaper's Gale, Hell of Water, Shell Shower, and Divine Cataract.
// All ability and headmarker IDs verified from upstream hells_lid.ts & hells_lid.txt.

(() => {
  Options.Triggers.push({
    id: 'HellsLid',
    zoneId: ZoneId.HellsLid ?? 742,
    overrideTimelineFile: true,
    timelineFile: 'hells_lid.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Hells Lid Stone Cudgel',
        regex: /Stone Cudgel/,
        beforeSeconds: 4,
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Away from Dropped Club/Shield!' },
        },
      },
      {
        id: 'Hells Lid Whittret',
        regex: /Whipping Whittret/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster (Whipping Whittret) — Mitigate!' },
        },
      },
      {
        id: 'Hells Lid Caduceus',
        regex: /Caduceus/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster (Caduceus) — Mitigate!' },
        },
      },
      {
        id: 'Hells Lid Late Harvest',
        regex: /Late Harvest/,
        beforeSeconds: 4,
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Dashing — Dodge Line Paths (Late Harvest)!' },
        },
      },
      {
        id: 'Hells Lid Reapers Gale',
        regex: /Reaper's Gale/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity AoE — Move Away from Boss Edge!' },
        },
      },
      {
        id: 'Hells Lid Divine Cataract',
        regex: /Divine Cataract/,
        beforeSeconds: 5,
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Divine Cataract) — Mitigate & Heal!' },
        },
      },
    ],
    triggers: [
      // -------------------------- Otake-Maru --------------------------
      {
        id: 'Hells Lid Swing',
        type: 'StartsUsing',
        netRegex: { id: '27BE', source: 'Otake-Maru', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT Away from Boss (100-Tonze Swing)!' },
        },
      },
      {
        id: 'Hells Lid 10-Tonze Slash',
        type: 'StartsUsing',
        netRegex: { id: '27BF', source: 'Otake-Maru', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Front Cone (10-Tonze Slash)!' },
        },
      },
      {
        id: 'Hells Lid Targeted Leap',
        type: 'HeadMarker',
        netRegex: { id: '0001' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.targetText();
          return output.otherText();
        },
        outputStrings: {
          targetText: { en: 'Boss Chasing YOU — Kite Around Outer Edge!' },
          otherText: { en: 'Stay Away from Boss & Lava Pools!' },
        },
      },
      {
        id: 'Hells Lid Disrobe',
        type: 'Ability',
        netRegex: { id: '27C1', source: 'Otake-Maru', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Weapons Dropped — Dodge Weapon Circles & Volcanic Debris!' },
        },
      },

      // -------------------------- Kamaitachi --------------------------
      {
        id: 'Hells Lid Circling Winds',
        type: 'StartsUsing',
        netRegex: { id: '27C8', source: 'Kamaitachi', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Under Boss (Donut AoE)!' },
        },
      },
      {
        id: 'Hells Lid Rolling Winds',
        type: 'StartsUsing',
        netRegex: { id: '27C9', source: 'Kamaitachi', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go to Sides / Flanks (Line Cleave)!' },
        },
      },
      {
        id: 'Hells Lid The Patient Blade',
        type: 'StartsUsing',
        netRegex: { id: '27C7', source: 'Kamaitachi', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get BEHIND Boss (180° Front Cleave)!' },
        },
      },
      {
        id: 'Hells Lid Whisper In The Wind',
        type: 'StartsUsing',
        netRegex: { id: '27CA', source: 'Kamaitachi', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tornadoes Spawning — Dodge Whirlwinds & Boss Dashes!' },
        },
      },

      // ---------------------------- Genbu -----------------------------
      {
        id: 'Hells Lid Hell Of Water',
        type: 'StartsUsing',
        netRegex: { id: '27D0', source: 'Genbu', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Intercardinals — Dodge Cross AoE (Hell of Water)!' },
        },
      },
      {
        id: 'Hells Lid Sinister Tide',
        type: 'StartsUsing',
        netRegex: { id: '27D4', source: 'Genbu', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Follow Water Orb Tile Path — Stand on Safe Tile!' },
        },
      },
      {
        id: 'Hells Lid Hell Of Waste',
        type: 'HeadMarker',
        netRegex: { id: '002B' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Drop Water AoE Away from Party!' },
        },
      },
      {
        id: 'Hells Lid Hell Of Waves',
        type: 'StartsUsing',
        netRegex: { id: ['27D3', '277E'], source: 'Genbu', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback + Raidwide (Hell of Waves) — Use Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'Hells Lid Shell Shower',
        type: 'Ability',
        netRegex: { id: '2850', source: 'Genbu', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Genbu\'s Shell Fast — Dodge AoEs & Heal!' },
        },
      },
    ],
  });
})();
