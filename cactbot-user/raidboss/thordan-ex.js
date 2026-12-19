// Supplemental strategy triggers for The Minstrel's Ballad: Thordan's Reign (Thordan EX, ZoneId: 448)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream thordan-ex.ts and thordan-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladThordansReign',
    zoneId: ZoneId.TheMinstrelsBalladThordansReign ?? 448,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ThordanEX Ascalons Mercy',
        type: 'Ability',
        netRegex: { id: '147F', source: 'King Thordan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ascalon\'s Mercy — Dodge Cone AoEs!' },
        },
      },
      {
        id: 'ThordanEX Meteorain',
        type: 'Ability',
        netRegex: { id: '1483', source: 'King Thordan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteorain — Move Out of Baited Circle AoEs!' },
        },
      },
      {
        id: 'ThordanEX The Dragons Eye',
        type: 'Ability',
        netRegex: { id: '1488', source: 'King Thordan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dragon\'s Eye Spawned — Check Edge Eye Position for Gaze!' },
        },
      },
      {
        id: 'ThordanEX Sacred Cross',
        type: 'StartsUsing',
        netRegex: { id: ['1490', '1491'], source: 'Ser Zephirin', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sacred Cross — Burn Ser Zephirin & Mitigate Heavy Raidwide!' },
        },
      },
      {
        id: 'ThordanEX Holy Shield Bash',
        type: 'Ability',
        netRegex: { id: '1497', source: ['Ser Adelphel', 'Ser Janlenoux'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Holy Shield Bash — Stack in Front of Stunned Healer for Spear!' },
        },
      },
      {
        id: 'ThordanEX Heavy Impact',
        type: 'Ability',
        netRegex: { id: ['149F', '14A0'], source: 'Ser Guerrique', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Impact — Step Into Inner Ring as Earthquakes Expand!' },
        },
      },
      {
        id: 'ThordanEX Heavensward Leap',
        type: 'Ability',
        netRegex: { id: '14AA', source: ['Ser Vellguine', 'Ser Paulecrain', 'Ser Ignasse'], capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavensward Leap x3 — Move Away from Landing Knights & Mitigate!' },
        },
      },
      {
        id: 'ThordanEX Absolute Conviction',
        type: 'Ability',
        netRegex: { id: ['14A4', '14A5'], source: ['Ser Guerrique', 'Ser Hermenost'], capture: false },
        suppressSeconds: 6,
        response: Responses.aoe(),
      },
    ],
  });
})();
