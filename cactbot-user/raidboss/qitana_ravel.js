// Actionable gap-fill overlay for The Qitana Ravel (ZoneId: 823)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream qitana_ravel.ts and qitana_ravel.txt.

(() => {
  Options.Triggers.push({
    id: 'TheQitanaRavel',
    zoneId: ZoneId.TheQitanaRavel ?? 823,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Boss 1: Lozatl -----------------------------
      {
        id: 'Qitana Sun Toss Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3C8A', source: 'Lozatl', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Ground Circle' },
        },
      },

      // ------------------------ Boss 2: Batsquatch ---------------------------
      {
        id: 'Qitana Towerfall Overlay',
        type: 'Ability',
        netRegex: { id: '3C98', source: 'Batsquatch', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Pillar Lines!' },
        },
      },

      // --------------------------- Boss 3: Eros ------------------------------
      {
        id: 'Qitana Inhale Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4310', source: 'Eros', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Draw-In Toward Boss — Avoid Poison Puddles!' },
        },
      },
      {
        id: 'Qitana Heaving Breath Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3CA0', source: 'Eros', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback From Boss — Align Away From Poison (or Arm\'s Length)' },
        },
      },
    ],
  });
})();
