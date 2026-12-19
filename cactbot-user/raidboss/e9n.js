// Actionable gap-fill overlay for Eden's Promise: Umbra (E9N Cloud of Darkness, ZoneId: 942)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e9n.ts and e9n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensPromiseUmbra',
    zoneId: ZoneId.EdensPromiseUmbra ?? 942,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E9N Flood Of Emptiness Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5132', source: 'Cloud Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tile Arena Active — Spread Out (Do Not Share Tiles!)' },
        },
      },
      {
        id: 'E9N Flood Of Obscurity Overlay',
        type: 'StartsUsing',
        netRegex: { id: '58F1', source: 'Cloud Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bramble Phase — Prepare for Knockback & Seed Placement' },
        },
      },
      {
        id: 'E9N Evil Seed Overlay',
        type: 'StartsUsing',
        netRegex: { id: '55E7', source: 'Cloud Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Brambles Spawning — Avoid Expanding Bramble AoEs' },
        },
      },
      {
        id: 'E9N Bad Vibrations Overlay',
        type: 'StartsUsing',
        netRegex: { id: '55E6', source: 'Stygian Arbor', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Away From Bramble Trees (Large Circle AoEs!)' },
        },
      },
      {
        id: 'E9N Summon Clouds Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5330', source: 'Cloud Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dark Clouds Spawning — Burn Adds Before They Reach Boss!' },
        },
      },
    ],
  });
})();
