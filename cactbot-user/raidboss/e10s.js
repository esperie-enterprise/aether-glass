// Actionable gap-fill overlay for Eden's Promise: Litany (Savage) (E10S, ZoneId: 947)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e10s.ts and e10s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensPromiseLitanySavage',
    zoneId: ZoneId.EdensPromiseLitanySavage ?? 947,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E10S Spawn Shadow Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5727', source: 'Shadowkeeper', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Three Shadows Spawning — Track Tethered Real Shadow!' },
        },
      },
      {
        id: 'E10S Shadowy Eruption Overlay',
        type: 'Ability',
        netRegex: { id: ['5737', '5738'], source: 'Shadowkeeper', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Baited Ground Puddles (Shadowy Eruption) — Move Out!' },
        },
      },
      {
        id: 'E10S Doom Arc Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5741', '5742'], source: 'Shadowkeeper', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Doom Arc) — Burn Shadowkeeper Immediately!' },
        },
      },
    ],
  });
})();
