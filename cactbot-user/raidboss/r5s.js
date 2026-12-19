// Actionable gap-fill overlay for AAC Cruiserweight M1 (Savage, ZoneId: 1257)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacCruiserweightM1Savage',
    zoneId: ZoneId.AacCruiserweightM1Savage ?? 1257,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R5S Overlay Funky Floor',
        type: 'Ability',
        netRegex: { id: 'A753', source: 'Dancing Green', capture: false },
        suppressSeconds: 40,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Funky Floor — Alternating Checkerboard Tiles',
          },
        },
      },
      {
        id: 'R5S Overlay Arcady Night Fever',
        type: 'StartsUsing',
        netRegex: { id: ['A760', 'A370'], source: 'Dancing Green', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Start Out + Bait Proteans => Alternate In/Out & Dodge Echoes (8x)',
          },
        },
      },
      {
        id: 'R5S Overlay Ride the Waves',
        type: 'StartsUsing',
        netRegex: { id: 'A754', source: 'Dancing Green', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Ride the Waves — Weave Through Scrolling Floor Lanes',
          },
        },
      },
      {
        id: 'R5S Overlay Frogtourage',
        type: 'StartsUsing',
        netRegex: { id: 'A75F', source: 'Dancing Green', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Frogtourage — Watch Frog Cleaves & Move to Safe Lane',
          },
        },
      },
      {
        id: 'R5S Overlay Back-up Dance',
        type: 'StartsUsing',
        netRegex: { id: 'A778', source: 'Dancing Green', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Bait Frog Protean Cones Cleanly',
          },
        },
      },
      {
        id: 'R5S Overlay Frogtourage Finale',
        type: 'StartsUsing',
        netRegex: { id: 'A4E1', source: 'Dancing Green', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Frogtourage Finale — Final Frog Cleaves + Disco Floor',
          },
        },
      },
      {
        id: 'R5S Overlay Hi-NRG Fever Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'A779', source: 'Dancing Green', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Hi-NRG Fever) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
