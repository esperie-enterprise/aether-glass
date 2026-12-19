// Supplemental triggers for AAC Light-heavyweight M1 (Black Cat Normal, ZoneId: 1225)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// Covers upstream TODO mechanics (Predaceous Pounce, Leaping Black Cat Crossing) and Grimalkin Gale.
// All ability IDs verified directly from upstream r1n.txt.

(() => {
  Options.Triggers.push({
    id: 'AacLightHeavyweightM1',
    zoneId: ZoneId.AacLightHeavyweightM1 ?? 1225,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R1N Predaceous Pounce',
        type: 'StartsUsing',
        netRegex: { id: '9332', source: ['Black Cat', 'Copy Cat'], capture: false },
        suppressSeconds: 12,
        durationSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Paw-Print Dash Order — Dodge Lines & Circles In Sequence!' },
        },
      },
      {
        id: 'R1N Grimalkin Gale',
        type: 'Ability',
        netRegex: { id: '933E', source: 'Black Cat', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Grimalkin Gale) — Do Not Overlap Circles!' },
        },
      },
      {
        id: 'R1N Leaping Black Cat Crossing',
        type: 'StartsUsing',
        // 9810: jumping right, front/back/sides safe first (Cards => Intercards)
        // 9329: jumping left, diagonals safe first (Intercards => Cards)
        netRegex: { id: ['9329', '9810'], source: 'Black Cat', capture: true },
        durationSeconds: 10,
        alertText: (_data, matches, output) =>
          matches.id === '9810' ? output.cardsIntercards() : output.intercardsCards(),
        outputStrings: {
          cardsIntercards: { en: 'Cards => Intercards at Leap Spot!' },
          intercardsCards: { en: 'Intercards => Cards at Leap Spot!' },
        },
      },
    ],
  });
})();
