// Supplemental triggers for Anabaseios: The Twelfth Circle (P12N, ZoneId: 1153)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p12n.txt.

(() => {
  Options.Triggers.push({
    id: 'AnabaseiosTheTwelfthCircle',
    zoneId: ZoneId.AnabaseiosTheTwelfthCircle ?? 1153,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P12N Paradeigma',
        type: 'StartsUsing',
        netRegex: { id: '82C7', source: 'Athena', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Paradeigma — Watch Edge Clones for Line Lasers' },
        },
      },
      {
        id: 'P12N Ray of Light',
        type: 'StartsUsing',
        netRegex: { id: ['82C8', '82C9', '82D4'], source: 'Anthropos', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Clone Line Lasers (Ray of Light / White Flame)!' },
        },
      },
      {
        id: 'P12N Ultima Blade',
        type: 'StartsUsing',
        netRegex: { id: '82CB', source: 'Athena', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'P12N Clear Cut',
        type: 'StartsUsing',
        netRegex: { id: '82D3', source: 'Anthropos', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Anthropos Add (270° Cleave!)' },
        },
      },
      {
        id: 'P12N Theos\'s Ultima',
        type: 'StartsUsing',
        netRegex: { id: '82D2', source: 'Athena', capture: false },
        response: Responses.bigAoe(),
      },
    ],
  });
})();
