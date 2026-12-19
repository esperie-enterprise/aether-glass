// Actionable gap-fill overlay for Eden's Gate: Inundation (E3N Leviathan, ZoneId: 851)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e3n.ts and e3n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensGateInundation',
    zoneId: ZoneId.EdensGateInundation ?? 851,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E3N Monster Wave Overlay',
        type: 'Ability',
        netRegex: { id: '3FCA', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Keep Moving — Dodge Follow-Up Puddles!' },
        },
      },
      {
        id: 'E3N Spinning Dive Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3FDB', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Boss at Edge — Dodge Spinning Dive Lane!' },
        },
      },
    ],
  });
})();
