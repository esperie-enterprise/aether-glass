// Actionable gap-fill overlay for The Akh Afah Amphitheatre (Unreal) (Shiva Unreal, ZoneId: 930)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream shiva-un.ts and shiva-un.txt.

(() => {
  Options.Triggers.push({
    id: 'TheAkhAfahAmphitheatreUnreal',
    zoneId: ZoneId.TheAkhAfahAmphitheatreUnreal ?? 930,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ShivaUn Dreams Of Ice Overlay',
        type: 'Ability',
        netRegex: { id: '536A', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shiva Damage Up Stack (Dreams of Ice) — Mitigate Heavier Hits' },
        },
      },
    ],
  });
})();
