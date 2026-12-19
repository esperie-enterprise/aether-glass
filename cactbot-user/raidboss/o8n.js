// Supplemental strategy triggers for Sigmascape V4.0 (O8N, ZoneId: 751)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o8n.ts and o8n.txt.

(() => {
  Options.Triggers.push({
    id: 'SigmascapeV40',
    zoneId: ZoneId.SigmascapeV40 ?? 751,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O8N Graven Image Summon',
        type: 'StartsUsing',
        netRegex: { id: '2925', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Graven Image Spawning North — Watch Statue Cast & Eyes!' },
        },
      },
      {
        id: 'O8N Graven Image Wave Cannon',
        type: 'StartsUsing',
        netRegex: { id: '2928', source: 'Graven Image', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Center Line (Wave Cannon)!' },
        },
      },
    ],
  });
})();
