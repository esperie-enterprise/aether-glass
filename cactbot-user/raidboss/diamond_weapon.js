// Actionable gap-fill overlay for The Cloud Deck (Diamond Weapon Normal, ZoneId: 950)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream diamond_weapon.ts and diamond_weapon.txt.

(() => {
  Options.Triggers.push({
    id: 'TheCloudDeck',
    zoneId: ZoneId.TheCloudDeck ?? 950,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Diamond Code Chi-Xi-Stigma Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5FAD', source: 'The Diamond Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 2 Transition — Watch Blue Knockback Circles!' },
        },
      },
      {
        id: 'Diamond Airships Bane Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5FFE', source: 'The Diamond Weapon', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Platform Exploding — Teleport to Safe Airship Deck!' },
        },
      },
      {
        id: 'Diamond Auri Arts Zig-Zag Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5FF8', source: 'The Diamond Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Auri Arts Zig-Zag Dash — Stand in Safe Corners Off Dash Path!' },
        },
      },
      {
        id: 'Diamond Auri Arts Jump Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5FE4', '6152'], source: 'The Diamond Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Jumping — Move Away From Proximity Landing Spot!' },
        },
      },
      {
        id: 'Diamond Auri Arts Cleave Overlay',
        type: 'StartsUsing',
        netRegex: { id: '6151', source: 'The Diamond Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Boss Cleave Across Platform!' },
        },
      },
      {
        id: 'Diamond Aetherial Bullet Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5FD5', source: 'Articulated Bit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Articulated Bit Line Lasers' },
        },
      },
    ],
  });
})();
