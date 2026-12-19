// Actionable gap-fill overlay for Eden's Gate: Descent (Savage) (E2S, ZoneId: 854)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e2s.ts and e2s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensGateDescentSavage',
    zoneId: ZoneId.EdensGateDescentSavage ?? 854,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E2S Quietus Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E73', source: 'Voidwalker', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Quietus) — Burn Voidwalker Immediately!' },
        },
      },
    ],
  });
})();
