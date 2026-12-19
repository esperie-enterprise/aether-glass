// Actionable gap-fill overlay for Eden's Promise: Litany (E10N Shadowkeeper, ZoneId: 943)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e10n.ts and e10n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensPromiseLitany',
    zoneId: ZoneId.EdensPromiseLitany ?? 943,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E10N Spawn Shadow Overlay',
        type: 'StartsUsing',
        netRegex: { id: '56D6', source: 'Shadowkeeper', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shadow Clones Spawning — Track Tethered Real Clone!' },
        },
      },
      {
        id: 'E10N Barbs Of Agony Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5743', source: 'Shadowkeeper', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Tethered Shadow Clone (Wide Frontal Cone!)' },
        },
      },
      {
        id: 'E10N Fade To Shadow Overlay',
        type: 'StartsUsing',
        netRegex: { id: '56DA', source: 'Shadowkeeper', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Floor Shadows — Dodge Rising Cloak AoEs!' },
        },
      },
    ],
  });
})();
