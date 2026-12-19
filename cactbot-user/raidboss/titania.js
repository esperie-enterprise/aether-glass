// Actionable gap-fill overlay for The Dancing Plague (Titania Normal, ZoneId: 845)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream titania.ts and titania.txt.

(() => {
  Options.Triggers.push({
    id: 'TheDancingPlague',
    zoneId: ZoneId.TheDancingPlague ?? 845,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Titania Midsummer Nights Dream Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D30', source: 'Titania', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arena Transforming — Stay Out of Outer Thorns' },
        },
      },
      {
        id: 'Titania Gentle Breeze Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3F83', source: 'Puck', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Puck Line AoE' },
        },
      },
      {
        id: 'Titania Leafstorm Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['3D38', '3D3E'], source: 'Mustardseed', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Mustardseed Cone AoEs (Burn Mustardseed First!)' },
        },
      },
      {
        id: 'Titania Hard Swipe Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D53', source: 'Peaseblossom', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Peaseblossom Tank Cleave — Face Away From Party' },
        },
      },
      {
        id: 'Titania Pummel Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D54', source: 'Puck', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Puck Tank Buster — Mitigate!' },
        },
      },
      {
        id: 'Titania Love-In-Idleness Overlay',
        type: 'Ability',
        netRegex: { id: '3D3D', source: 'Titania', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Giant Adds Phase — Burn Mustardseed -> Peaseblossom -> Puck!' },
        },
      },
      {
        id: 'Titania War And Pease Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DAD', source: 'Peaseblossom', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Away From Peaseblossom (Huge Point-Blank AoE!)' },
        },
      },
      {
        id: 'Titania Pucks Caprice Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D56', source: 'Puck', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'Titania Being Mortal Overlay',
        type: 'Ability',
        netRegex: { id: '3D32', source: 'Titania', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Ultimate Raidwide — Shield & Mitigate!' },
        },
      },
    ],
  });
})();
