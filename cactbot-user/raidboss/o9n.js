// Supplemental strategy triggers for Alphascape V1.0 (O9N, ZoneId: 798)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o9n.ts and o9n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlphascapeV10',
    zoneId: ZoneId.AlphascapeV10 ?? 798,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O9N Damning Edict',
        type: 'StartsUsing',
        netRegex: { id: '3150', source: 'Chaos', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (180° Front Cleave)!' },
        },
      },
      {
        id: 'O9N Chaosphere',
        type: 'StartsUsing',
        netRegex: { id: ['3155', '3156'], source: 'Chaos', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Orbs Spawning — Tanks Grab Tethers / Dodge Orbs!' },
        },
      },
      {
        id: 'O9N Knock',
        type: 'StartsUsing',
        netRegex: { id: ['315D', '315E'], source: 'Chaos', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Proximity Knockdown Circles!' },
        },
      },
      {
        id: 'O9N Big Bang',
        type: 'StartsUsing',
        netRegex: { id: ['3159', '315A'], source: 'Chaos', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'O9N Soul Of Chaos',
        type: 'StartsUsing',
        netRegex: { id: '316A', source: 'Chaos', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Dark Crystal Fast Before Soul of Chaos!' },
        },
      },
    ],
  });
})();
