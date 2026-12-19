// Actionable gap-fill overlay for The Minstrel's Ballad: Sphene's Burden (Extreme, ZoneId: 1243)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladSphenesBurden',
    zoneId: ZoneId.TheMinstrelsBalladSphenesBurden ?? 1243,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'QueenEternal Ex Overlay Atomic Ray',
        type: 'StartsUsing',
        netRegex: { id: 'A015', source: 'Queen Eternal', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Out (8-Way AoEs) — Avoid Tether Lasers',
          },
        },
      },
      {
        id: 'QueenEternal Ex Overlay Drear Rising',
        type: 'StartsUsing',
        netRegex: { id: 'A03E', source: 'Queen Eternal', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Bait Ground Puddles Cleanly — Watch Ice Bridge Weight',
          },
        },
      },
      {
        id: 'QueenEternal Ex Overlay Dimensional Distortion',
        type: 'StartsUsing',
        netRegex: { id: 'A052', source: 'Queen Eternal', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dimensional Distortion — Dodge Shifting Grid Lines (3x)',
          },
        },
      },
      {
        id: 'QueenEternal Ex Overlay Preservation Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'A05D', source: 'Queen Eternal', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Preservation) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
