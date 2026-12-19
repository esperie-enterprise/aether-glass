// Actionable gap-fill overlay for The Whorleater (Unreal) (Leviathan Unreal, ZoneId: 972)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream levi-un.ts and levi-un.txt.

(() => {
  Options.Triggers.push({
    id: 'TheWhorleaterUnreal',
    zoneId: ZoneId.TheWhorleaterUnreal ?? 972,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'LeviUn Tidal Roar Overlay',
        type: 'Ability',
        netRegex: { id: '5CDA', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'LeviUn Aqua Breath Overlay',
        type: 'Ability',
        netRegex: { id: '5CCD', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Water Cone From Head — Stay Out of Front' },
        },
      },
      {
        id: 'LeviUn Tail Whip Overlay',
        type: 'Ability',
        netRegex: { id: '5CCE', source: 'Leviathan\'s Tail', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rear Tail Cleave — Stay Out of Back' },
        },
      },
      {
        id: 'LeviUn Dread Tide Overlay',
        type: 'Ability',
        netRegex: { id: '5CC9', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Multi-Hit Water Blasts — Heal Targeted Players' },
        },
      },
      {
        id: 'LeviUn Waterspout Overlay',
        type: 'Ability',
        netRegex: { id: '5CD0', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Water Circles Under Feet!' },
        },
      },
      {
        id: 'LeviUn Grand Fall Overlay',
        type: 'Ability',
        netRegex: { id: '5CDF', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Falling Water Circles — Move & Watch for Dive Splash!' },
        },
      },
      {
        id: 'LeviUn Spinning Dive Overlay',
        type: 'Ability',
        netRegex: { id: '5CDB', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spinning Dive Across Deck — Dodge Water Column!' },
        },
      },
      {
        id: 'LeviUn Briny Veil Overlay',
        type: 'Ability',
        netRegex: { id: '5CE1', source: 'Leviathan', capture: false },
        condition: (data) => data.role === 'healer',
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Briny Mirror on Tail Tank — Avoid Direct Single-Target Heals on OT' },
        },
      },
    ],
  });
})();
