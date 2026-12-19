// Actionable gap-fill overlay for Eden's Verse: Refulgence (E8N Shiva, ZoneId: 905)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e8n.ts and e8n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensVerseRefulgence',
    zoneId: ZoneId.EdensVerseRefulgence ?? 905,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E8N Redress Frost Overlay',
        type: 'Ability',
        netRegex: { id: '4F4E', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frost Armor Soon — Prepare for Slippery Ice Floor' },
        },
      },
      {
        id: 'E8N Redress Shining Overlay',
        type: 'Ability',
        netRegex: { id: '4F4F', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shining Armor Soon — Prepare to Look Away' },
        },
      },
      {
        id: 'E8N Frost Armor Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4DF0', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Slippery Ice Floor — Stop Moving & Align Slide Carefully!' },
        },
      },
      {
        id: 'E8N Shattered World Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4DE9', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide — Prepare for Crystal Adds!' },
        },
      },
      {
        id: 'E8N Heart Asunder Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4E12', source: 'Mothercrystal', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Crystal Adds Fast (Protect Mothercrystal!)' },
        },
      },
      {
        id: 'E8N Shock Spikes Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4DEE', source: 'Electric Aether', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Interrupt / Burn Electric Aether!' },
        },
      },
      {
        id: 'E8N Luminous Aether Rush Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FC8', source: 'Luminous Aether', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Luminous Aether Line Dash' },
        },
      },
      {
        id: 'E8N Skyfall Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4E13', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E8N Light Rampant Cast Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4DE8', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light Rampant — Watch Towers, Tethers & Spread!' },
        },
      },
      {
        id: 'E8N The Path of Light Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4DD9', source: 'Shiva', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Protean Cones & Soak Towers' },
        },
      },
      {
        id: 'E8N Bright Hunger Overlay',
        type: 'Ability',
        netRegex: { id: '4E0C', source: 'Shiva', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Glowing Light Towers!' },
        },
      },
    ],
  });
})();
