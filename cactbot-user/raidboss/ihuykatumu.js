// Actionable gap-fill overlay for Ihuykatumu (ZoneId: 1167)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'Ihuykatumu',
    zoneId: ZoneId.Ihuykatumu ?? 1167,
    mergeWithUpstream: true,
    triggers: [
      // ----------------------- Prime Punutiy -----------------------
      {
        id: 'Ihuykatumu Prime Punutiy Hydrowave',
        type: 'StartsUsing',
        netRegex: { id: '8E8D', source: 'Prime Punutiy', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Step Out of Frontal Cone',
          },
        },
      },
      {
        id: 'Ihuykatumu Prime Punutiy Song of the Punutiy',
        type: 'StartsUsing',
        netRegex: { id: '8E9A', source: 'Prime Punutiy', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Tethered Adds — Dodge Circles & Cone, Kill Adds',
          },
        },
      },
      {
        id: 'Ihuykatumu Prime Punutiy Punutiy Flop Hydrowave',
        type: 'StartsUsing',
        netRegex: { id: ['8E9C', '8E9D', '8EA1'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Punutiy Add Circles & Cone',
          },
        },
      },

      // -------------------------- Drowsie --------------------------
      {
        id: 'Ihuykatumu Drowsie Drowsy Dance',
        type: 'StartsUsing',
        netRegex: { id: '8E7D', source: 'Drowsie', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Ivy Growing — Watch Wall Cleave Lanes',
          },
        },
      },
      {
        id: 'Ihuykatumu Drowsie Spit',
        type: 'StartsUsing',
        netRegex: { id: '8E83', source: 'Drowsie', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Kill Green Clot Adds (Spread When Marked)',
          },
        },
      },

      // ------------------------- Apollyon --------------------------
      {
        id: 'Ihuykatumu Apollyon Razor Zephyr',
        type: 'StartsUsing',
        netRegex: { id: '8DF4', source: 'Apollyon', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Step Out of Line Cleave',
          },
        },
      },
      {
        id: 'Ihuykatumu Apollyon Levinsickle',
        type: 'StartsUsing',
        netRegex: { id: '8DFC', source: 'Apollyon', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Lightning Puddles — Prepare for Alternating Cones',
          },
        },
      },
      {
        id: 'Ihuykatumu Apollyon Wing of Lightning',
        type: 'StartsUsing',
        netRegex: { id: '8DFF', source: 'Apollyon', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Lightning Cones — Move Into First Hit',
          },
        },
      },
      {
        id: 'Ihuykatumu Apollyon Razor Storm',
        type: 'StartsUsing',
        netRegex: { id: '8E03', source: 'Apollyon', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Behind Boss (Massive Front Cleave)',
          },
        },
      },
    ],
  });
})();
