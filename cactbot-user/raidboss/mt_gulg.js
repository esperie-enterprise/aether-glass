// Actionable gap-fill overlay for Mt. Gulg (ZoneId: 822)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream mt_gulg.ts and mt_gulg.txt.

(() => {
  Options.Triggers.push({
    id: 'MtGulg',
    zoneId: ZoneId.MtGulg ?? 822,
    mergeWithUpstream: true,
    triggers: [
      // --------------------- Boss 1: Forgiven Cruelty ------------------------
      {
        id: 'Gulg Hurricane Wing Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D03', source: 'Forgiven Cruelty', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Concentric Wind Circles (Step Into Cleared)' },
        },
      },

      // ---------------------- Boss 2: Forgiven Whimsy ------------------------
      {
        id: 'Gulg Exegesis Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['3D06', '425B', '425C', '425D'], source: 'Forgiven Whimsy', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check Boss Faces — Stand on Unlit Safe Tiles!' },
        },
      },

      // --------------------- Boss 3: Forgiven Obscenity ----------------------
      {
        id: 'Gulg Penance Pianissimo Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D1C', source: 'Forgiven Obscenity', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stay Inside Glowing Safe Ring (Arena Shrinks)' },
        },
      },
      {
        id: 'Gulg Feather Marionette Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D1D', source: 'Forgiven Obscenity', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clones Spawning — Watch Staggered Line Lasers' },
        },
      },
      {
        id: 'Gulg Solitaire Ring Overlay',
        type: 'StartsUsing',
        netRegex: { id: '42AA', source: 'Forgiven Obscenity', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring Lanes Spawning — Watch Orb Paths' },
        },
      },
      {
        id: 'Gulg Ringsmith Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D24', source: 'Forgiven Obscenity', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Upright Rings Spawning — Prepare to Dodge Lanes' },
        },
      },
      {
        id: 'Gulg Gold Chaser Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D25', source: 'Forgiven Obscenity', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sequential Ring Lasers (Start Far, Step Into Cleared)' },
        },
      },
    ],
  });
})();
