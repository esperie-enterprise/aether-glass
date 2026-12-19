// Actionable gap-fill overlay for AAC Cruiserweight M4 (Savage, ZoneId: 1263)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacCruiserweightM4Savage',
    zoneId: ZoneId.AacCruiserweightM4Savage ?? 1263,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R8S Overlay Forlorn Add Enrage',
        type: 'StartsUsing',
        netRegex: { id: ['A3D0', 'A3D3'], source: ['Wolf of Wind', 'Wolf of Stone'], capture: false },
        suppressSeconds: 6,
        durationSeconds: 7,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Add Enrage Casting — Burn Both Wolves Now!',
          },
        },
      },
      {
        id: 'R8S Overlay Extraplanar Feast Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'A3F1', source: 'Howling Blade', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Phase 1 Enrage — Burn Boss to Transition!',
          },
        },
      },
      {
        id: 'R8S Overlay Prowling Gale P2 Towers',
        type: 'StartsUsing',
        netRegex: { id: ['A46E', 'A485'], source: 'Howling Blade', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Prowling Gale — Check Platform Towers & Knockback Angle',
          },
        },
      },
      {
        id: 'R8S Overlay Starcleaver Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'A49D', source: 'Howling Blade', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Starcleaver) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
