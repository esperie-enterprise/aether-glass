// Supplemental strategy triggers for The Burn (ZoneId: 1173)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream the_burn.ts and the_burn.txt.

(() => {
  Options.Triggers.push({
    id: 'TheBurn',
    zoneId: ZoneId.TheBurn ?? 1173,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------- Hedetet -------------------------
      {
        id: 'The Burn Dim Crystal Shatter',
        type: 'StartsUsing',
        netRegex: { id: ['3197', '3198'], source: 'Dim Crystal', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Cracking Dim Crystals!' },
        },
      },

      // ----------------------- Mist Dragon -----------------------
      {
        id: 'The Burn Mist Dragon Vaporize',
        type: 'StartsUsing',
        netRegex: { id: '3140', source: 'Mist Dragon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Kill All 3 Draconic Regard Heads Fast (Do Not Hit Boss)!' },
        },
      },
      {
        id: 'The Burn Mist Dragon Cold Fog',
        type: 'StartsUsing',
        netRegex: { id: '3141', source: 'Mist Dragon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Ice Mist — Move to Outer Edge!' },
        },
      },
      {
        id: 'The Burn Mist Dragon Chilling Aspiration',
        type: 'StartsUsing',
        netRegex: { id: '314D', source: 'Mist Dragon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Boss Front Line (Chilling Aspiration)!' },
        },
      },
      {
        id: 'The Burn Mist Dragon Deep Fog',
        type: 'StartsUsing',
        netRegex: { id: '3147', source: 'Mist Dragon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Deep Fog — Scan Arena Edge to Dodge Boss Divebombs!' },
        },
      },
      {
        id: 'The Burn Mist Dragon Cauterize',
        type: 'StartsUsing',
        netRegex: { id: '3148', source: 'Mist Dragon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Dragon Line Divebomb (Cauterize)!' },
        },
      },
    ],
  });
})();
