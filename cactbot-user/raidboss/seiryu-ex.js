// Supplemental strategy triggers for The Wreath of Snakes (Extreme) (Seiryu EX, ZoneId: 825)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream seiryu-ex.ts and seiryu-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheWreathOfSnakesExtreme',
    zoneId: ZoneId.TheWreathOfSnakesExtreme ?? 825,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'SeiryuEx Kuji-Kiri',
        type: 'Ability',
        netRegex: { id: '37E1', source: 'Seiryu', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kuji-kiri — Find Safe Square Between Criss-Cross Lines!' },
        },
      },
      {
        id: 'SeiryuEx Summon Shiki',
        type: 'Ability',
        netRegex: { id: ['37CD', '37CE', '37D0'], source: 'Seiryu', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Summon Shiki — Watch Adds for Tethers, Lines & Knockbacks!' },
        },
      },
      {
        id: 'SeiryuEx 100-Tonze Swing',
        type: 'Ability',
        netRegex: { id: '37ED', source: 'Iwa-no-shiki', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '100-tonze Swing — Get Away from Iwa-no-shiki!' },
        },
      },
      {
        id: 'SeiryuEx Yama-Kagura',
        type: 'Ability',
        netRegex: { id: '3C21', source: 'Ten-no-shiki', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Yama-kagura — Dodge Straight Line AoEs from Ten-no-shiki!' },
        },
      },
      {
        id: 'SeiryuEx Strength Of Spirit',
        type: 'Ability',
        netRegex: { id: '37C9', source: 'Seiryu', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Strength of Spirit — Phase 2 Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'SeiryuEx Force Of Nature',
        type: 'Ability',
        netRegex: { id: '37EB', source: 'Yama-no-shiki', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Force of Nature — Center Knockback! Move Close or Use Knockback Immunity!' },
        },
      },
      {
        id: 'SeiryuEx Serpent Descending',
        type: 'Ability',
        netRegex: { id: ['37DE', '37DF'], source: 'Seiryu', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Serpent Descending — Spread & Dodge Baited AoEs!' },
        },
      },
    ],
  });
})();
