// Actionable strategy-augmented triggers & timeline for Amaurot (ZoneId: 838)
// Preserves all 5 existing triggers + adds Venomous Breath, Meteor Rain, Earthquake, The Burning Sky,
// Shrill Shriek, Burst DPS check, Therion Charge, Face/Therion Deathly Ray, and Misfortune.
// All ability/headmarker IDs verified from upstream amaurot.ts and amaurot.txt.

(() => {
  Options.Triggers.push({
    id: 'Amaurot',
    zoneId: ZoneId.Amaurot ?? 838,
    overrideTimelineFile: true,
    timelineFile: 'amaurot.txt',
    initData: () => ({
      meteor: 0,
    }),
    triggers: [
      // ---------------------- Boss 1: The First Beast ----------------------
      {
        id: 'Amaurot Venomous Breath',
        type: 'StartsUsing',
        netRegex: { id: '3CCE', source: 'The First Beast', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cone Cleave — Dodge Out of Front (Esuna Poison!)' },
        },
      },
      {
        id: 'Amaurot Meteor Rain',
        type: 'StartsUsing',
        netRegex: { id: '3CC4', source: 'The First Beast', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteors Coming — Drop on Outer Edges & Watch Falling Buildings' },
        },
      },
      {
        id: 'Amaurot Meteor',
        type: 'HeadMarker',
        netRegex: { id: '0039' },
        condition: Conditions.targetIsYou(),
        preRun: (data) => {
          data.meteor = (data.meteor ?? 0) + 1;
        },
        alertText: (data, _matches, output) => {
          if (data.meteor === 1)
            return output.dropMeteorWest();
          if (data.meteor === 2)
            return output.dropMeteorEast();
          return output.meteor();
        },
        outputStrings: {
          dropMeteorWest: { en: 'Drop Meteor on WEST Edge (Save Boulder for Cover!)' },
          dropMeteorEast: { en: 'Drop Meteor on EAST Edge (Save Boulder for Cover!)' },
          meteor: { en: 'Drop Meteor on Outer Edge (Save Boulder for Cover!)' },
        },
      },
      {
        id: 'Amaurot Spread',
        type: 'HeadMarker',
        netRegex: { id: '008B' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Avoid Overlapping Circles & Boulders!' },
        },
      },
      {
        id: 'Amaurot Earthquake',
        type: 'StartsUsing',
        netRegex: { id: '3CCD', source: 'The First Beast', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT Away From Boss (Point-Blank AoE!)' },
        },
      },
      {
        id: 'Amaurot The Burning Sky',
        type: 'StartsUsing',
        netRegex: { id: '3CC7', source: 'The First Beast', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out & Dodge Falling Debris' },
        },
      },
      {
        id: 'Amaurot Final Sky',
        type: 'StartsUsing',
        netRegex: { id: '3CCB', source: 'The First Beast', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'HIDE Behind Meteor Boulder (Line of Sight Boss!)' },
        },
      },

      // ------------------- Boss 2: Terminus Bellwether ---------------------
      {
        id: 'Amaurot Shrill Shriek',
        type: 'StartsUsing',
        netRegex: { id: '3CCF', source: 'Terminus Bellwether', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Heal Up & Burn Incoming Add Waves' },
        },
      },
      {
        id: 'Amaurot Burst',
        type: 'StartsUsing',
        netRegex: { id: '3CD0', source: 'Terminus Bellwether', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'DPS CHECK (Enrage) — Burn Bellwether Before Cast Finishes!' },
        },
      },

      // -------------------------- Boss 3: Therion --------------------------
      {
        id: 'Amaurot Shadow Wreck',
        type: 'StartsUsing',
        netRegex: { id: '3CE3', source: 'Therion', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Shadow Wreck) — Mitigate & Heal' },
        },
      },
      {
        id: 'Amaurot Apokalypsis',
        type: 'StartsUsing',
        netRegex: { id: '3CD7', source: 'Therion', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Laser — Move to INTACT Side Ledge (Avoid Cracked Glowing Sides!)' },
        },
      },
      {
        id: 'Amaurot Therion Charge',
        type: 'StartsUsing',
        netRegex: { id: '3CDA', source: 'Therion', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Charge — Run to Far Opposite End of Platform!' },
        },
      },
      {
        id: 'Amaurot Face Deathly Ray',
        type: 'StartsUsing',
        netRegex: { id: '3CDC', source: 'The Face of the Beast', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Side Face Lasers — Dodge Across Platform & Watch Edges!' },
        },
      },
      {
        id: 'Amaurot Therion Deathly Ray',
        type: 'StartsUsing',
        netRegex: { id: '3CDF', source: 'Therion', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Line Laser — Step Out of Boss Facing Line!' },
        },
      },
      {
        id: 'Amaurot Misfortune',
        type: 'StartsUsing',
        netRegex: { id: '3CE2', source: 'Therion', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circle AoEs!' },
        },
      },
    ],
  });
})();
