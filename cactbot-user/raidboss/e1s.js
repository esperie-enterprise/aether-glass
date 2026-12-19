// Actionable gap-fill overlay for Eden's Gate: Resurrection (Savage) (E1S, ZoneId: 853)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e1s.ts and e1s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensGateResurrectionSavage',
    zoneId: ZoneId.EdensGateResurrectionSavage ?? 853,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E1S Paradise Lost Overlay',
        type: 'Ability',
        netRegex: { id: '3D86', source: 'Eden Prime', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait & Dodge Ground Puddles (Paradise Lost)' },
        },
      },
      {
        id: 'E1S Paradisal Dive Overlay',
        type: 'Ability',
        netRegex: { id: '3D91', source: 'Guardian of Paradise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Guardian Adds Spawning — Tanks Separate East/West & Interrupt Mana Boost' },
        },
      },
      {
        id: 'E1S Mana Slice Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D8E', source: 'Guardian of Paradise' },
        suppressSeconds: 4,
        response: Responses.tankBuster(),
      },
      {
        id: 'E1S Mana Burst Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D8F', source: 'Guardian of Paradise', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'E1S Eternal Breath Overlay',
        type: 'Ability',
        netRegex: { id: '3D8C', source: 'Eden Prime', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E1S Fragor Maximus Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '45E4', source: 'Eden Prime', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Fragor Maximus) — Burn Eden Prime Immediately!' },
        },
      },
    ],
  });
})();
