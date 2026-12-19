// Actionable mechanic/strategy overlay for Thaleia (ZoneId: 1178)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream thaleia.ts and thaleia.txt.

(() => {
  Options.Triggers.push({
    id: 'Thaleia',
    zoneId: ZoneId.Thaleia ?? 1178,
    mergeWithUpstream: true,
    triggers: [
      // --- Thaliak ---
      {
        id: 'Thaleia Thaliak Tetraktys Overlay',
        type: 'StartsUsing',
        netRegex: { id: '88C9', source: 'Thaliak', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Triangle Arena — Dodge Glowing Floor Triangles' },
        },
      },
      {
        id: 'Thaleia Thaliak Tetraktuos Kosmos Overlay',
        type: 'StartsUsing',
        netRegex: { id: '88CC', source: 'Thaliak', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Glowing Triangle Walls' },
        },
      },

      // --- Llymlaen ---
      {
        id: 'Thaleia Llymlaen Dire Straits Overlay',
        type: 'StartsUsing',
        netRegex: { id: '880E', source: 'Llymlaen', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double 180° Cleave (Dire Straits) — Watch Side Order' },
        },
      },
      {
        id: 'Thaleia Llymlaen To the Last Overlay',
        type: 'StartsUsing',
        netRegex: { id: '8815', source: 'Llymlaen', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 3x Alternating Corridor Cleaves' },
        },
      },
      {
        id: 'Thaleia Llymlaen Stormy Seas Overlay',
        type: 'StartsUsing',
        netRegex: { id: '881D', source: 'Llymlaen', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 3x Puddles => Spread' },
        },
      },
      {
        id: 'Thaleia Llymlaen Denizens of the Deep Overlay',
        type: 'StartsUsing',
        netRegex: { id: '8820', source: 'Llymlaen', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Serpents Summoned — Watch Edge Lanes' },
        },
      },
      {
        id: 'Thaleia Llymlaen Serpents Tide Overlay',
        type: 'StartsUsing',
        netRegex: { id: '8825', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Serpent Line Dashes (Check Arena Edges)' },
        },
      },
      {
        id: 'Thaleia Llymlaen Maelstrom Overlay',
        type: 'StartsUsing',
        netRegex: { id: '882A', source: 'Llymlaen', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Puddles (Maelstrom)' },
        },
      },
      {
        id: 'Thaleia Llymlaen Hard Water Triple Stack Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['8835', '8836'], source: ['Perykos', 'Thalaos'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Triple Stack — Stay Stacked for 3 Hits!' },
        },
      },

      // --- Oschon ---
      {
        id: 'Thaleia Oschon Trek Shot Alt Overlay',
        type: 'StartsUsing',
        netRegex: { id: '898D', source: 'Oschon', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go to Side of Arrow (Boss Does Not Move)' },
        },
      },
      {
        id: 'Thaleia Oschon Shockwave Transition Overlay',
        type: 'StartsUsing',
        netRegex: { id: '89A8', source: 'Oschon', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'Thaleia Oschon Arrow Trail Overlay',
        type: 'StartsUsing',
        netRegex: { id: '89B2', source: 'Oschon', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Arrow Lanes + Ground Puddles' },
        },
      },

      // --- Eulogia ---
      {
        id: 'Thaleia Eulogia Solar Fans Overlay',
        type: 'StartsUsing',
        netRegex: { id: '8A3B', source: 'Eulogia', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Fan Lines — Watch 4x Rotation' },
        },
      },
      {
        id: 'Thaleia Eulogia Radiant Finish Overlay',
        type: 'StartsUsing',
        netRegex: { id: '8A40', source: 'Eulogia', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Away from Fans (Huge Circle AoEs)' },
        },
      },
      {
        id: 'Thaleia Eulogia Matrons Breath Overlay',
        type: 'StartsUsing',
        netRegex: { id: '8A4B', source: 'Eulogia', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Match Flower Color (Stand in Matching Blue/Gold Ring)' },
        },
      },
      {
        id: 'Thaleia Eulogia Climbing Shot Alt Overlay',
        type: 'StartsUsing',
        netRegex: { id: '8D0A', source: 'Eulogia', capture: false },
        response: Responses.knockback(),
      },
    ],
  });
})();
