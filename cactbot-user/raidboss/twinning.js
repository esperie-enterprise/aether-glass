// Actionable gap-fill overlay for The Twinning (ZoneId: 840)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream twinning.ts and twinning.txt.

(() => {
  Options.Triggers.push({
    id: 'TheTwinning',
    zoneId: ZoneId.TheTwinning ?? 840,
    mergeWithUpstream: true,
    triggers: [
      // ---------------------- Boss 1: Alpha Zaghnal --------------------------
      {
        id: 'Twinning Beast Rampant Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D60', source: 'Alpha Zaghnal', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4x Impact Leaps Incoming — Spread & Avoid Cages!' },
        },
      },
      {
        id: 'Twinning Beast Passant Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D62', source: 'Alpha Zaghnal', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4x Pounce Charges Incoming — Spread & Avoid Cages!' },
        },
      },

      // ----------------------- Boss 2: Mithridates ---------------------------
      {
        id: 'Twinning Electric Discharge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DF0', source: 'Mithridates', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Levinballs Spawning — Move Away From Lightning Orbs' },
        },
      },
      {
        id: 'Twinning Laserblade Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DEB', source: 'Mithridates', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diagonal Cross Lasers — Stand in Safe Diamond Gaps' },
        },
      },

      // ------------------------ Boss 3: The Tycoon ---------------------------
      {
        id: 'Twinning Magitek Ray Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DF3', source: 'The Tycoon', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Laser' },
        },
      },
      {
        id: 'Twinning Artificial Gravity Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DF9', source: 'The Tycoon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gravity Puddles Spawning — Avoid Expanding Pools' },
        },
      },
      {
        id: 'Twinning High Gravity Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DFA', source: 'The Tycoon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Expanding Gravity Wells' },
        },
      },
      {
        id: 'Twinning Shattered Crystal Overlay',
        type: 'StartsUsing',
        netRegex: { id: '439A', source: 'The Tycoon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crystals Exploding — Move Away From Dropped Crystals!' },
        },
      },
    ],
  });
})();
