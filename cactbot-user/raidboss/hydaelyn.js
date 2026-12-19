// Supplemental triggers for The Mothercrystal (Hydaelyn Normal, ZoneId: 995)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream hydaelyn.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMothercrystal',
    zoneId: ZoneId.TheMothercrystal ?? 995,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Hydaelyn Ray',
        type: 'StartsUsing',
        netRegex: { id: '65CC', source: 'Echo of Hydaelyn', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Line — Move to Outer Sides Away from Glowing Line!' },
        },
      },
      {
        id: 'Hydaelyn Parhelion',
        type: 'StartsUsing',
        netRegex: { id: '65B0', source: 'Hydaelyn', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chakram Lines x3 — Step Into First Cleared Line!' },
        },
      },
      {
        id: 'Hydaelyn Subparhelion',
        type: 'StartsUsing',
        netRegex: { id: '6C56', source: 'Hydaelyn', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Returning Chakrams x3 — Dodge Lines in Order!' },
        },
      },
      {
        id: 'Hydaelyn Lightwave',
        type: 'StartsUsing',
        netRegex: { id: ['6693', '6694', '6695'], source: 'Hydaelyn', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lightwaves — Dodge Moving Crystal Waves in Safe Lane!' },
        },
      },
    ],
  });
})();
