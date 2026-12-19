// Actionable gap-fill overlay for Eden's Promise: Eternity (E12N Eden's Promise, ZoneId: 945)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e12n.ts and e12n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensPromiseEternity',
    zoneId: ZoneId.EdensPromiseEternity ?? 945,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E12N Initialize Recall Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5859', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Primal Crystals Spawning — Watch Boss Tethers' },
        },
      },
      {
        id: 'E12N Stock Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5860', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Storing Primal Mechanics — Remember Tethers for Release' },
        },
      },
      {
        id: 'E12N Eternal Oblivion Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['587A', '587B', '587C', '587D'], source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Intermission Raidwide — Kill Sculpture Adds & Mitigate!' },
        },
      },
      {
        id: 'E12N Earth Shaker Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5885', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Shakers — Spread Cones Away From Party!' },
        },
      },
      {
        id: 'E12N Obliteration Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B43', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Stack / Heavy Raidwide — Stack & Mitigate!' },
        },
      },
      {
        id: 'E12N Classical Sculpture Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5886', source: 'Chiseled Sculpture', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chiseled Sculptures Active — Watch Statue Lasers' },
        },
      },
      {
        id: 'E12N Palm Of Temperance Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B44', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback From Edge Hand — Arm\'s Length or Stand Close!' },
        },
      },
      {
        id: 'E12N Laser Eye Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B47', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        response: Responses.knockback(),
      },
      {
        id: 'E12N Junction Shiva Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5862', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Junction Shiva — Ice Floor & Spread Incoming' },
        },
      },
      {
        id: 'E12N Junction Titan Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5863', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Junction Titan — Bomb Boulders & Heavy Raidwide Incoming' },
        },
      },
      {
        id: 'E12N Earthen Fury Overlay',
        type: 'StartsUsing',
        netRegex: { id: '586A', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E12N Under The Weight Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5870', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Ground Circles (Under The Weight)' },
        },
      },
    ],
  });
})();
