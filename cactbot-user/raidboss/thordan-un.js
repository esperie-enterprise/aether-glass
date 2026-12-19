// Supplemental strategy triggers for The Singularity Reactor (Unreal) (Thordan Unreal, ZoneId: 1175)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream thordan-un.ts and thordan-un.txt.

(() => {
  Options.Triggers.push({
    id: 'TheSingularityReactorUnreal',
    zoneId: ZoneId.TheSingularityReactorUnreal ?? 1175,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ThordanUN Ascalons Mercy',
        type: 'Ability',
        netRegex: { id: '89BE', source: 'King Thordan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ascalon\'s Mercy — Dodge Cone AoEs!' },
        },
      },
      {
        id: 'ThordanUN Meteorain',
        type: 'Ability',
        netRegex: { id: '89C2', source: 'King Thordan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteorain — Move Out of Baited Circle AoEs!' },
        },
      },
      {
        id: 'ThordanUN The Dragons Eye',
        type: 'Ability',
        netRegex: { id: '89C7', source: 'King Thordan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dragon\'s Eye Spawned — Check Edge Eye Position for Gaze!' },
        },
      },
      {
        id: 'ThordanUN Sacred Cross',
        type: 'StartsUsing',
        netRegex: { id: ['89CF', '89D0'], source: 'Ser Zephirin', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sacred Cross — Burn Ser Zephirin & Mitigate Heavy Raidwide!' },
        },
      },
      {
        id: 'ThordanUN Holy Shield Bash',
        type: 'Ability',
        netRegex: { id: '89D6', source: ['Ser Adelphel', 'Ser Janlenoux'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Holy Shield Bash — Stack in Front of Stunned Healer for Spear!' },
        },
      },
      {
        id: 'ThordanUN Heavy Impact',
        type: 'Ability',
        netRegex: { id: ['89DE', '89DF'], source: 'Ser Guerrique', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Impact — Step Into Inner Ring as Earthquakes Expand!' },
        },
      },
      {
        id: 'ThordanUN Meteor Impact Enrage',
        type: 'StartsUsing',
        netRegex: { id: '89F3', source: 'Meteor Circle', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteor Impact — Burn Remaining Meteor Circles!' },
        },
      },
      {
        id: 'ThordanUN Heavensward Leap',
        type: 'Ability',
        netRegex: { id: '89E9', source: ['Ser Vellguine', 'Ser Paulecrain', 'Ser Ignasse'], capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavensward Leap x3 — Move Away from Landing Knights & Mitigate!' },
        },
      },
      {
        id: 'ThordanUN Absolute Conviction',
        type: 'Ability',
        netRegex: { id: ['89E3', '89E4'], source: ['Ser Guerrique', 'Ser Hermenost'], capture: false },
        suppressSeconds: 6,
        response: Responses.aoe(),
      },
      {
        id: 'ThordanUN Ancient Quaga Enrage',
        type: 'StartsUsing',
        netRegex: { id: '89C5', source: 'King Thordan', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ancient Quaga Enrage — Burn King Thordan Now!' },
        },
      },
    ],
  });
})();
