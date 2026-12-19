// Supplemental triggers for Anabaseios: The Ninth Circle (P9N, ZoneId: 1147)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p9n.txt.

(() => {
  Options.Triggers.push({
    id: 'AnabaseiosTheNinthCircle',
    zoneId: ZoneId.AnabaseiosTheNinthCircle ?? 1147,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P9N Blizzard III',
        type: 'StartsUsing',
        netRegex: { id: '814F', source: 'Kokytos', capture: false },
        response: Responses.getUnder(),
      },
      {
        id: 'P9N Dualspell',
        type: 'StartsUsing',
        netRegex: { id: '811D', source: 'Kokytos', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dualspell — Get In & Spread (Watch Fire/Ice Flash!)' },
        },
      },
      {
        id: 'P9N Iceflame Summoning',
        type: 'StartsUsing',
        netRegex: { id: '86E1', source: 'Kokytos', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fire & Ice Orbs — Watch Flash & Dodge Growing Orbs!' },
        },
      },
      {
        id: 'P9N Archaic Rockbreaker Cracks',
        type: 'StartsUsing',
        netRegex: { id: '812A', source: 'Kokytos', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Expanding Ground Cracks (Step Into Cleared Spot!)' },
        },
      },
      {
        id: 'P9N Beastly Bile',
        type: 'StartsUsing',
        netRegex: { id: '813D', source: 'Kokytos', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Beastly Bile — Keep AoE Away from Comets & Party!' },
        },
      },
      {
        id: 'P9N Comet',
        type: 'StartsUsing',
        netRegex: { id: '8134', source: 'Kokytos', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Comets — Avoid Landing Spots!' },
        },
      },
      {
        id: 'P9N Touchdown',
        type: 'StartsUsing',
        netRegex: { id: '8137', source: 'Kokytos', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Jump (Touchdown) — Move Away from Landing!' },
        },
      },
    ],
  });
})();
