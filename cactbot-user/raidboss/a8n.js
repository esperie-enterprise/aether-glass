// Supplemental strategy triggers for Alexander - The Burden of the Son (A8N, ZoneId: 523)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a8n.ts and a8n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheBurdenOfTheSon',
    zoneId: ZoneId.AlexanderTheBurdenOfTheSon ?? 523,
    mergeWithUpstream: true,
    triggers: [
      // ---------------------- Onslaughter ------------------------
      {
        id: 'A8N Seed Of The Sky',
        type: 'StartsUsing',
        netRegex: { id: '1731', source: 'Onslaughter', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Seed of the Sky — Dodge Falling Circle AoEs!' },
        },
      },
      {
        id: 'A8N Discoid',
        type: 'Ability',
        netRegex: { id: '162F', source: 'Onslaughter', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Discoid Orbs — Intercept/Soak Orbs Away from Party!' },
        },
      },
      {
        id: 'A8N 100-Megatonze Shock',
        type: 'StartsUsing',
        netRegex: { id: '1736', source: 'Onslaughter', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '100-Megatonze Shock (Proximity) — Move to Outer Edge!' },
        },
      },

      // --------------------- Cute Robots 1/2 ---------------------
      {
        id: 'A8N Vortexer Ballistic Missile',
        type: 'Ability',
        netRegex: { id: '1650', source: 'Vortexer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ballistic Missile — Dodge Ground Circle AoEs!' },
        },
      },
      {
        id: 'A8N Vortexer Earth Missile',
        type: 'Ability',
        netRegex: { id: '1745', source: 'Vortexer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Missile — Move Out of Fire Puddles!' },
        },
      },
      {
        id: 'A8N Brawler Attachment',
        type: 'Ability',
        netRegex: { id: '163C', source: 'Brawler', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Brawler Attachment — 1 Cannon = Solo Buster, 2 Cannons = Share!' },
        },
      },
      {
        id: 'A8N Blaster Mind Blast',
        type: 'StartsUsing',
        netRegex: { id: '1739', source: 'Blaster', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'A8N Intermission Minefield',
        type: 'Ability',
        netRegex: { id: '174A', source: 'Hidden Mine', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hidden Mines — Watch Red Drops & Avoid Mines!' },
        },
      },

      // --------------------- Brute Justice -----------------------
      {
        id: 'A8N Missile Command',
        type: 'Ability',
        netRegex: { id: '1668', source: 'Brute Justice', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Missile Command — Prepare for Stack (Long Needle) or AoEs!' },
        },
      },
    ],
  });
})();
