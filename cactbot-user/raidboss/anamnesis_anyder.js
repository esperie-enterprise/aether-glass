// Actionable gap-fill overlay for Anamnesis Anyder (ZoneId: 898)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream anamnesis_anyder.ts and anamnesis_anyder.txt.

(() => {
  Options.Triggers.push({
    id: 'AnamnesisAnyder',
    zoneId: ZoneId.AnamnesisAnyder ?? 898,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Boss 1: Unknown ----------------------------
      {
        id: 'AnAnyder Clearout Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4B6B', '4B74'], source: 'Unknown', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Cone — Move to Sides / Behind' },
        },
      },
      {
        id: 'AnAnyder Setback Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B6C', source: 'Unknown', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rear Cone — Move Away From Behind Boss' },
        },
      },
      {
        id: 'AnAnyder Ectoplasmic Ray Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4B71', '4B79', '4B7A'], source: 'Unknown', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Stack — Stack in Straight Line Together!' },
        },
      },
      {
        id: 'AnAnyder Sinister Bubble Explosion Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B6E', source: 'Sinister Bubble', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Bubble Circle AoEs' },
        },
      },
      {
        id: 'AnAnyder Plain Weirdness Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4E4B', source: 'Unknown', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Remaining Boss Buffed — Heal & Burn!' },
        },
      },

      // -------------------------- Boss 2: Kyklops ----------------------------
      {
        id: 'AnAnyder Pyre Hearth Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4B5F', '4B60'], source: 'Kyklops', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread / Stack on Safe Floor Tiles' },
        },
      },

      // ------------------------ Boss 3: Rukshs Dheem -------------------------
      {
        id: 'AnAnyder Seabed Ceremony Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B7B', source: 'Rukshs Dheem', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Stand on Glowing Floor Drains to Block Adds!' },
        },
      },
      {
        id: 'AnAnyder Command Current Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B81', source: 'Rukshs Dheem', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Narrow Cones — Stand in Safe Slices' },
        },
      },
      {
        id: 'AnAnyder Rising Tide Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B8B', source: 'Rukshs Dheem', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross AoE Through Boss — Move to Intercardinals' },
        },
      },
    ],
  });
})();
