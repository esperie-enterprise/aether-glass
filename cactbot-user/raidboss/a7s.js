// Supplemental strategy triggers for Alexander - The Arm of the Son (Savage) (A7S, ZoneId: 531)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a7s.ts and a7s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheArmOfTheSonSavage',
    zoneId: ZoneId.AlexanderTheArmOfTheSonSavage ?? 531,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'A7S Uplander Doom',
        type: 'Ability',
        netRegex: { id: '15F0', source: 'Quickthinx Allthoughts', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Uplander Doom (4-Hit Buster) — Heavy Tank Mitigation / Swap!' },
        },
      },
      {
        id: 'A7S Flamethrower',
        type: 'Ability',
        netRegex: { id: '1CFA', source: 'Quickthinx Allthoughts', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flamethrower — Stay Clear of Front Cone!' },
        },
      },
      {
        id: 'A7S Zoomdoom',
        type: 'Ability',
        netRegex: { id: '15BE', source: 'Quickthinx Allthoughts', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Zoomdoom — Watch Boss Reposition & Arena Lasers!' },
        },
      },
    ],
  });
})();
