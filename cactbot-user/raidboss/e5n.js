// Actionable strategy-augmented triggers & timeline for Eden's Verse: Fulmination (E5N Ramuh, ZoneId: 902)
// Preserves all 9 existing triggers + adds Impact, Judgment Jolt, Stormcloud Summons, Deadly Discharge,
// Gallop, Thunderstorm, and Volt Strike.
// All ability/effect/headmarker IDs verified from upstream e5n.ts and e5n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensVerseFulmination',
    zoneId: ZoneId.EdensVerseFulmination ?? 902,
    overrideTimelineFile: true,
    timelineFile: 'e5n.txt',
    initData: () => ({
      surgeProtection: false,
    }),
    triggers: [
      {
        id: 'E5N Surge Protection Gain',
        type: 'GainsEffect',
        netRegex: { effectId: '8B4' },
        condition: Conditions.targetIsYou(),
        run: (data) => {
          data.surgeProtection = true;
        },
      },
      {
        id: 'E5N Surge Protection Lose',
        type: 'LosesEffect',
        netRegex: { effectId: '8B4' },
        condition: Conditions.targetIsYou(),
        run: (data) => {
          data.surgeProtection = false;
        },
      },
      {
        id: 'E5N Crippling Blow',
        type: 'StartsUsing',
        netRegex: { id: '4BA3', source: 'Ramuh' },
        response: Responses.tankBuster(),
      },
      {
        id: 'E5N Stratospear Summons',
        type: 'Ability',
        netRegex: { id: '4B8D', source: 'Ramuh', capture: false },
        delaySeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Find SHORTEST Spear — Move to Safe Side!' },
        },
      },
      {
        id: 'E5N Impact',
        type: 'StartsUsing',
        netRegex: { id: '4E3A', source: 'Ramuh', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spears Landing (Raidwide) — Prepare to Move Near Short Spear' },
        },
      },
      {
        id: 'E5N Judgment Jolt',
        type: 'StartsUsing',
        netRegex: { id: '4B8E', source: 'Ramuh', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand Near SHORT Spear (Avoid Tall Spear Blast!)' },
        },
      },
      {
        id: 'E5N Stormcloud Summons',
        type: 'StartsUsing',
        netRegex: { id: '4B9B', source: 'Ramuh', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stormclouds Spawning — Marked Players Drop Clouds on Outer Edge' },
        },
      },
      {
        id: 'E5N Stormcloud',
        type: 'HeadMarker',
        netRegex: { id: '006E' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stormcloud on YOU — Drop on Outer Edge Away From Party!' },
        },
      },
      {
        id: 'E5N Tribunal Summons',
        type: 'StartsUsing',
        netRegex: { id: '4B91', source: 'Ramuh', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clones Spawning — Watch Edges for Charge Lanes & Knockback!' },
        },
      },
      {
        id: 'E5N Deadly Discharge',
        type: 'StartsUsing',
        netRegex: { id: '4B92', source: 'Will Of Ramuh', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Line + Knockback — Stand Beside Center Line or Use Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'E5N Gallop',
        type: 'StartsUsing',
        netRegex: { id: '4B96', source: 'Will Of Ixion', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ixion Charges — Step Out of Charging Lanes!' },
        },
      },
      {
        id: 'E5N Fury\'s Bolt',
        type: 'StartsUsing',
        netRegex: { id: '4B90', source: 'Ramuh', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ramuh Empowered — Grab 1 Lightning Orb for Surge Protection!' },
        },
      },
      {
        id: 'E5N Judgment Volts',
        type: 'StartsUsing',
        netRegex: { id: ['4B98', '4B9A'], source: 'Ramuh', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Judgment Volts) — Mitigate & Heal' },
        },
      },
      {
        id: 'E5N Divine Judgment Volts',
        type: 'StartsUsing',
        netRegex: { id: '4B9A', source: 'Ramuh', capture: false },
        condition: (data) => !data.surgeProtection,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'GRAB A LIGHTNING ORB NOW (Surge Protection Needed!)' },
        },
      },
      {
        id: 'E5N Thunderstorm',
        type: 'StartsUsing',
        netRegex: { id: '4BA0', source: 'Ramuh', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread & Dodge Lightning Circles (Spawns Orbs!)' },
        },
      },
      {
        id: 'E5N Volt Strike',
        type: 'StartsUsing',
        netRegex: { id: '4CF2', source: 'Ramuh', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Dodge Lightning Circles!' },
        },
      },
    ],
  });
})();
