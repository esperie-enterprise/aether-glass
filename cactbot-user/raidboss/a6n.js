// Supplemental strategy triggers for Alexander - The Cuff of the Son (A6N, ZoneId: 521)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a6n.ts and a6n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheCuffOfTheSon',
    zoneId: ZoneId.AlexanderTheCuffOfTheSon ?? 521,
    mergeWithUpstream: true,
    triggers: [
      // ------------------- Blaster & Vortexer --------------------
      {
        id: 'A6N Ballistic Missile',
        type: 'Ability',
        netRegex: { id: ['15F4', '1622'], source: ['Blaster', 'Vortexer'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ballistic Missile — Dodge Ground Circle AoEs!' },
        },
      },

      // ------------------------ Brawler --------------------------
      {
        id: 'A6N Brawler Attachment',
        type: 'Ability',
        netRegex: { id: '1601', source: 'Brawler', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Attachment — Watch Arms: 1 Cannon = Solo Buster, 2 = Share, Drill = Away!' },
        },
      },

      // ------------------------ Vortexer -------------------------
      {
        id: 'A6N Vortexer Earth Missile',
        type: 'Ability',
        netRegex: { id: '1726', source: 'Vortexer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Missile — Move Out of Fire Puddles (Keep Away from Ice)!' },
        },
      },
    ],
  });
})();
