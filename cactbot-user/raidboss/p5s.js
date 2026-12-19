// Supplemental triggers for Abyssos: The Fifth Circle (Savage) (P5S, ZoneId: 1082)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p5s.txt.

(() => {
  Options.Triggers.push({
    id: 'AbyssosTheFifthCircleSavage',
    zoneId: ZoneId.AbyssosTheFifthCircleSavage ?? 1082,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P5S Starving Stampede',
        type: 'Ability',
        netRegex: { id: '7A03', source: 'Proto-Carbuncle', capture: false },
        suppressSeconds: 15,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Devour Jumps — Dodge Stampede & Soak Puddles After!' },
        },
      },
      {
        id: 'P5S Sonic Shatter',
        type: 'StartsUsing',
        netRegex: { id: '7721', source: 'Proto-Carbuncle', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sonic Shatter — 5x Heavy Raidwide (Mitigate & Heal!)' },
        },
      },
      {
        id: 'P5S Acidic Slaver Enrage',
        type: 'StartsUsing',
        netRegex: { id: '7723', source: 'Proto-Carbuncle', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
