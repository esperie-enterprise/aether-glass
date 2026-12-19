// Actionable gap-fill overlay for Holminster Switch (ZoneId: 837)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream holminster_switch.ts and holminster_switch.txt.

(() => {
  Options.Triggers.push({
    id: 'HolminsterSwitch',
    zoneId: ZoneId.HolminsterSwitch ?? 837,
    mergeWithUpstream: true,
    triggers: [
      // -------------------- Boss 1: Forgiven Dissonance ----------------------
      {
        id: 'Holminster Thumbscrew Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DC6', source: 'Forgiven Dissonance', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Charge Across Arena' },
        },
      },
      {
        id: 'Holminster Wooden Horse Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DC7', source: 'Forgiven Dissonance', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (Wide Frontal Cone)' },
        },
      },
      {
        id: 'Holminster Gibbet Cage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DC8', source: 'Forgiven Dissonance', capture: false },
        suppressSeconds: 4,
        response: Responses.getOut(),
      },
      {
        id: 'Holminster Heretics Fork Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DCE', source: 'Forgiven Dissonance', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross AoE — Move to Intercardinals' },
        },
      },
      {
        id: 'Holminster Brazen Bull Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DC9', source: 'Forgiven Dissonance', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light Orbs Spawning — Watch Line Lasers' },
        },
      },
      {
        id: 'Holminster Light Shot Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DCB', source: 'Forgiven Dissonance', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Orb Line Lasers' },
        },
      },

      // ------------------- Boss 2: Tesleen, the Forgiven ---------------------
      {
        id: 'Holminster Holy Water Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DD4', source: 'Tesleen, the Forgiven', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread / Dodge Ground Puddles' },
        },
      },

      // -------------------------- Boss 3: Philia -----------------------------
      {
        id: 'Holminster Pendulum Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4189', '3DD9'], source: 'Philia', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity on Tank Then Center — Run to Outer Edge!' },
        },
      },
      {
        id: 'Holminster Aethersup Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DE8', source: 'Philia', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Massive Cone at Chained Player — Free Them & Step Out!' },
        },
      },
      {
        id: 'Holminster Fierce Beating Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DDA', source: 'Philia', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotate With Boss Arrows & Dodge Moving Circles' },
        },
      },
    ],
  });
})();
