// Supplemental triggers for Anabaseios: The Twelfth Circle (Savage) (P12S, ZoneId: 1154)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p12s.txt.

(() => {
  Options.Triggers.push({
    id: 'AnabaseiosTheTwelfthCircleSavage',
    zoneId: ZoneId.AnabaseiosTheTwelfthCircleSavage ?? 1154,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P12S Ultima Blade',
        type: 'StartsUsing',
        netRegex: { id: '82F3', source: 'Athena', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'P12S Theos\'s Ultima',
        type: 'StartsUsing',
        netRegex: { id: '82FA', source: 'Athena', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'P12S Parthenos',
        type: 'StartsUsing',
        netRegex: { id: '8303', source: 'Athena', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Parthenos — Get Off Boss Front/Back Line!' },
        },
      },
      {
        id: 'P12S Theos\'s Ultima Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8556', source: 'Athena', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
      {
        id: 'P12S Crush Helm',
        type: 'StartsUsing',
        netRegex: { id: '8317', source: 'Pallas Athena', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crush Helm — Dual Tankbusters (4 Hits + Big Hit, Esuna/Invuln!)' },
        },
      },
      {
        id: 'P12S Ignorabimus Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8349', source: 'Pallas Athena', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
