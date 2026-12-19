// Actionable gap-fill overlay for AAC Cruiserweight M3 (Savage, ZoneId: 1261)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacCruiserweightM3Savage',
    zoneId: ZoneId.AacCruiserweightM3Savage ?? 1261,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R7S Overlay Spore Sac',
        type: 'StartsUsing',
        netRegex: { id: 'A569', source: 'Brute Abombinator', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spore Sac — Watch Safe Lanes for Expanding Pollen',
          },
        },
      },
      {
        id: 'R7S Overlay The Unpotted',
        type: 'StartsUsing',
        netRegex: { id: 'A57B', source: 'Brute Abombinator', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread for Baited Protean Cones (Clock Spots)',
          },
        },
      },
      {
        id: 'R7S Overlay Sporesplosion',
        type: 'StartsUsing',
        netRegex: { id: 'A58A', source: 'Brute Abombinator', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Sporesplosion (3 Waves) — Dodge into Safe Lane & Weave',
          },
        },
      },
      {
        id: 'R7S Overlay Special Bombarian Special Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'A5B1', source: 'Brute Abombinator', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Special Bombarian Special) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
