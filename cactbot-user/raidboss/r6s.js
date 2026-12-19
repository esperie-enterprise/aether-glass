// Actionable gap-fill overlay for AAC Cruiserweight M2 (Savage, ZoneId: 1259)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacCruiserweightM2Savage',
    zoneId: ZoneId.AacCruiserweightM2Savage ?? 1259,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R6S Overlay Wingmark',
        type: 'StartsUsing',
        netRegex: { id: 'A676', source: 'Sugar Riot', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Wingmark — Aim Tether Dash Cleanly to Safe Spot',
          },
        },
      },
      {
        id: 'R6S Overlay Sugarscape',
        type: 'StartsUsing',
        netRegex: { id: ['A668', 'A663'], source: 'Sugar Riot', capture: true },
        durationSeconds: 6,
        infoText: (_data, matches, output) => {
          if (matches.id === 'A668')
            return output.desert();
          return output.river();
        },
        outputStrings: {
          desert: {
            en: 'Sugarscape: Desert — Watch Quicksand & Cacti',
          },
          river: {
            en: 'Sugarscape: River — Watch Bridges, Lightning & Lava',
          },
        },
      },
      {
        id: 'R6S Overlay Brulee',
        type: 'StartsUsing',
        netRegex: { id: ['A6A2', '9A2D'], source: 'Sugar Riot', capture: true },
        suppressSeconds: 5,
        alertText: (_data, matches, output) => {
          if (matches.id === '9A2D')
            return output.stack();
          return output.spread();
        },
        outputStrings: {
          stack: {
            en: 'Crowd Brûlée — Party Stack (Non-Defamations)',
          },
          spread: {
            en: 'Brûlée — Spread / Dodge Out of Quicksand',
          },
        },
      },
      {
        id: 'R6S Overlay Soul Sugar',
        type: 'StartsUsing',
        netRegex: { id: 'A6A5', source: 'Sugar Riot', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Add Phase Starting — Prepare for Live Painting Waves',
          },
        },
      },
      {
        id: 'R6S Overlay Live Painting',
        type: 'StartsUsing',
        netRegex: { id: ['A6A6', 'A6A7', 'A6A8', 'A6A9'], source: 'Sugar Riot', capture: true },
        infoText: (_data, matches, output) => {
          const waveMap = {
            A6A6: '1',
            A6A7: '2',
            A6A8: '3',
            A6A9: '4',
          };
          return output.wave({ num: waveMap[matches.id] ?? '?' });
        },
        outputStrings: {
          wave: {
            en: 'Add Wave ${num} Spawning — Focus Priority Adds',
          },
        },
      },
      {
        id: 'R6S Overlay Mousse Drip',
        type: 'StartsUsing',
        netRegex: { id: 'A6B7', source: 'Sugar Riot', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Mousse Drip — Ranged Bait => 4x Pair Stacks & Puddles',
          },
        },
      },
      {
        id: 'R6S Overlay Moussacre',
        type: 'StartsUsing',
        netRegex: { id: 'A6BA', source: 'Sugar Riot', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Moussacre — Bait Protean Cones Cleanly',
          },
        },
      },
      {
        id: 'R6S Overlay Artistic Anarchy Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'A6BD', source: 'Sugar Riot', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Artistic Anarchy) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
