// Supplemental strategy triggers for Alexander - The Cuff of the Son (Savage) (A6S, ZoneId: 530)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a6s.ts and a6s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheCuffOfTheSonSavage',
    zoneId: ZoneId.AlexanderTheCuffOfTheSonSavage ?? 530,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'A6S Brute Force',
        type: 'Ability',
        netRegex: { id: ['15F2', '1619'], source: ['Blaster', 'Vortexer'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Brute Force Tankbuster — Mitigate & Watch Stacks!' },
        },
      },
      {
        id: 'A6S Mirage',
        type: 'Ability',
        netRegex: { id: '15FA', source: ['Blaster', 'Blaster Mirage'], capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blaster Mirages — Watch Supercharge Lines & Blinder/Power Tackle!' },
        },
      },
      {
        id: 'A6S Magicked Mark',
        type: 'Ability',
        netRegex: { id: '1600', source: 'Brawler', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magicked Mark Tankbuster — Mitigate & Swap on Vuln!' },
        },
      },
      {
        id: 'A6S Brawler Attachment',
        type: 'Ability',
        netRegex: { id: '1601', source: 'Brawler', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Attachment — 1 Cannon: Solo, 2 Cannons: Stack, 1 Drill: Far, 2 Drills: Close+Far!' },
        },
      },
      {
        id: 'A6S Auxiliary Power',
        type: 'Ability',
        netRegex: { id: '1611', source: 'Swindler', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Swindler Adds — Pick Up Adds & Stun/Interrupt Hardhelm & Hardmind!' },
        },
      },
      {
        id: 'A6S Elemental Jammer',
        type: 'Ability',
        netRegex: { id: '161B', source: 'Vortexer', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Elemental Jammer — Water & Lightning Debuffs Assigned!' },
        },
      },
      {
        id: 'A6S Earth Missile',
        type: 'Ability',
        netRegex: { id: '1623', source: 'Vortexer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Missile — Move Out of Persistent Fire Puddles!' },
        },
      },
    ],
  });
})();
