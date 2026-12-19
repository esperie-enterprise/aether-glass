// Supplemental strategy triggers for Alphascape V1.0 (Savage) (O9S - Chaos, ZoneId: 802)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o9s.ts and o9s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlphascapeV10Savage',
    zoneId: ZoneId.AlphascapeV10Savage ?? 802,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O9S Elemental Raidwide',
        type: 'Ability',
        netRegex: { id: ['3206', '3207', '3190', '3209'], source: 'Chaos', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'O9S Umbra Smash',
        type: 'Ability',
        netRegex: { id: '3175', source: 'Chaos', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Umbra Smash (Multi-Hit Buster) — Tank Heavy Mitigation / Invuln!' },
        },
      },
      {
        id: 'O9S Soul Of Chaos',
        type: 'Ability',
        netRegex: { id: '318B', source: 'Chaos', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soul of Chaos — Orb Intermission! Intercept & Match Crystal Orbs!' },
        },
      },
      {
        id: 'O9S Knock',
        type: 'Ability',
        netRegex: { id: ['317E', '317F'], source: 'Chaos', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knock — Move Away from Proximity Crystal Drop!' },
        },
      },
    ],
  });
})();
