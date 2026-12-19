// Supplemental strategy triggers for Deltascape V2.0 (O2N, ZoneId: 692)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o2n.ts and o2n.txt.

(() => {
  Options.Triggers.push({
    id: 'DeltascapeV20',
    zoneId: ZoneId.DeltascapeV20 ?? 692,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O2N Tremblor',
        type: 'StartsUsing',
        netRegex: { id: '2511', source: 'Catastrophe', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'O2N 100 Gs',
        type: 'StartsUsing',
        netRegex: { id: '24FB', source: 'Catastrophe', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Blue Gravity Circles (100 Gs)!' },
        },
      },
      {
        id: 'O2N Gravitational Distortion',
        type: 'StartsUsing',
        netRegex: { id: '250A', source: 'Catastrophe', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gravity Waves — Levitate Over Ground / Stay Low Under Floating!' },
        },
      },
      {
        id: 'O2N Maniacal Probe',
        type: 'StartsUsing',
        netRegex: { id: '258F', source: 'Catastrophe', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tentacles Spawning — Watch Safe Unmarked Tentacle!' },
        },
      },
      {
        id: 'O2N Epicenter',
        type: 'StartsUsing',
        netRegex: { id: '24A2', source: 'Catastrophe', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move to Unmarked Safe Tentacle (Main Quake Incoming)!' },
        },
      },
      {
        id: 'O2N Main Quake',
        type: 'StartsUsing',
        netRegex: { id: '24A5', source: 'Catastrophe', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hug Outer Edge Near Safe Tentacle!' },
        },
      },
    ],
  });
})();
