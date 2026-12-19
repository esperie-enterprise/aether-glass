// Supplemental strategy triggers for Alphascape V2.0 (O10N, ZoneId: 799)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o10n.ts and o10n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlphascapeV20',
    zoneId: ZoneId.AlphascapeV20 ?? 799,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O10N Horrid Roar',
        type: 'StartsUsing',
        netRegex: { id: '31D3', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Fire Circles (Horrid Roar)' },
        },
      },
      {
        id: 'O10N Cauterize',
        type: 'StartsUsing',
        netRegex: { id: '3241', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Arena Edge — Dodge Dragon Divebomb (Cauterize)!' },
        },
      },
      {
        id: 'O10N Ancient Dragon Frost Breath',
        type: 'StartsUsing',
        netRegex: { id: '33EE', source: 'Ancient Dragon', capture: false },
        suppressSeconds: 5,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.party();
        },
        outputStrings: {
          tank: { en: 'Dragon Front Cleave (Frost Breath) — Face Away & Mitigate!' },
          party: { en: 'Stay Out of Ancient Dragon Front (Frost Breath)!' },
        },
      },
      {
        id: 'O10N Protostar',
        type: 'Ability',
        netRegex: { id: '31C3', source: 'Midgardsormr', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Multi-Hit Raidwide (Protostar) — Stand in Bulwark & Heal!' },
        },
      },
      {
        id: 'O10N Northern Cross',
        type: 'StartsUsing',
        netRegex: { id: '3629', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Floor Active (Northern Cross) — Watch Your Slide!' },
        },
      },
    ],
  });
})();
