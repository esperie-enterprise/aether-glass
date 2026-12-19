// Supplemental strategy triggers for Alexander - The Arm of the Father (A3N, ZoneId: 444)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a3n.ts and a3n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheArmOfTheFather',
    zoneId: ZoneId.AlexanderTheArmOfTheFather ?? 444,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'A3N Protean Wave',
        type: 'StartsUsing',
        netRegex: { id: '12F0', source: 'Living Liquid', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Protean Wave — Spread Around Boss, Then Step Out of Cones!' },
        },
      },
      {
        id: 'A3N Valve Final Phase',
        type: 'Ability',
        netRegex: { id: '12F6', source: 'Living Liquid', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Phase (Valve) — Mitigate Cascade & Watch Ferrofluid!' },
        },
      },
    ],
  });
})();
