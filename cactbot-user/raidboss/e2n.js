// Actionable gap-fill overlay for Eden's Gate: Descent (E2N Voidwalker, ZoneId: 850)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e2n.ts and e2n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensGateDescent',
    zoneId: ZoneId.EdensGateDescent ?? 850,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E2N Doomvoid Guillotine Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E3B', source: 'Voidwalker', capture: false },
        suppressSeconds: 4,
        response: Responses.goSides(),
      },
    ],
  });
})();
