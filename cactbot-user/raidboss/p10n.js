// Supplemental triggers for Anabaseios: The Tenth Circle (P10N, ZoneId: 1149)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p10n.txt.

(() => {
  const bossNameUnicode = 'Pand\u00e6monium';

  Options.Triggers.push({
    id: 'AnabaseiosTheTenthCircle',
    zoneId: ZoneId.AnabaseiosTheTenthCircle ?? 1149,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P10N Entangling Web',
        type: 'StartsUsing',
        netRegex: { id: '8721', source: bossNameUnicode, capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Entangling Web — Place Webs Between Platforms to Build Bridges' },
        },
      },
      {
        id: 'P10N Parted Plumes',
        type: 'StartsUsing',
        netRegex: { id: '8270', source: bossNameUnicode, capture: false },
        suppressSeconds: 6,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotating Cones — Out of Center & Step Into First Exploded Slice!' },
        },
      },
    ],
  });
})();
