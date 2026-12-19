// Supplemental triggers for Anabaseios: The Eleventh Circle (Savage) (P11S, ZoneId: 1152)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p11s.txt.

(() => {
  Options.Triggers.push({
    id: 'AnabaseiosTheEleventhCircleSavage',
    zoneId: ZoneId.AnabaseiosTheEleventhCircleSavage ?? 1152,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P11S Dark Current',
        type: 'StartsUsing',
        netRegex: { id: '8204', source: 'Themis', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Current — Rotating Ground AoEs (Watch Spin Direction)' },
        },
      },
      {
        id: 'P11S Blinding Light',
        type: 'StartsUsing',
        netRegex: { id: '8229', source: 'Themis', capture: false },
        suppressSeconds: 5,
        response: Responses.spread('alert'),
      },
      {
        id: 'P11S Ultimate Verdict Enrage',
        type: 'StartsUsing',
        netRegex: { id: '822C', source: 'Themis', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
