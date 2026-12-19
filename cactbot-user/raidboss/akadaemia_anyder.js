// Actionable gap-fill overlay for Akadaemia Anyder (ZoneId: 841)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream akadaemia_anyder.ts and akadaemia_anyder.txt.

(() => {
  Options.Triggers.push({
    id: 'AkadaemiaAnyder',
    zoneId: ZoneId.AkadaemiaAnyder ?? 841,
    mergeWithUpstream: true,
    triggers: [
      // ----------------- Boss 1: Cladoselache & Doliodus ---------------------
      {
        id: 'Anyder Aquatic Lance Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E05', source: 'Cladoselache', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Water Puddle' },
        },
      },
      {
        id: 'Anyder Carcharian Verve Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E07', source: ['Doliodus', 'Cladoselache'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Remaining Shark Enraged — Heal Heavy AoE & Burn!' },
        },
      },

      // ---------------------- Boss 2: Morbol Marquis -------------------------
      {
        id: 'Anyder Extensible Tendrils Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E10', source: 'Morbol Marquis', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotating Tentacle Slams — Stand in Safe Gaps & Rotate' },
        },
      },
      {
        id: 'Anyder Blossom Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E13', source: 'Morbol Marquis', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stay Off Glowing Flower Tiles (Heavy Puddles)' },
        },
      },

      // ----------------------- Boss 3: Quetzalcoatl --------------------------
      {
        id: 'Anyder Shocking Plumage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E21', source: 'Quetzalcoatl', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4-Way Cones — Step Into Safe Gaps' },
        },
      },
      {
        id: 'Anyder Reverse Current Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E1E', source: 'Quetzalcoatl', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback From Edge — Avoid Expanding Orbs (Then Get In!)' },
        },
      },
      {
        id: 'Anyder Winding Current Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3E1F', source: 'Quetzalcoatl', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Directly Under Boss (Huge Donut AoE!)' },
        },
      },
    ],
  });
})();
