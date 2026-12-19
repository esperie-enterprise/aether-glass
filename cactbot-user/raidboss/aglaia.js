// Actionable mechanic/strategy overlay for Aglaia (ZoneId: 1054)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timelines remain untouched.
// All ability IDs verified directly from upstream aglaia.ts and aglaia.txt.

(() => {
  Options.Triggers.push({
    id: 'Aglaia',
    zoneId: ZoneId.Aglaia ?? 1054,
    mergeWithUpstream: true,
    triggers: [
      // --- Byregot ---
      {
        id: 'Aglaia Byregot Builders Build Overlay',
        type: 'StartsUsing',
        netRegex: { id: '72F9', source: 'Byregot', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Empowered — Next Strike Has Cross Lightning' },
        },
      },
      {
        id: 'Aglaia Byregot Peal of the Hammer Overlay',
        type: 'StartsUsing',
        netRegex: { id: '716F', source: 'Byregot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Row Shift — Stand on Safe Tile' },
        },
      },
      {
        id: 'Aglaia Byregot Levinforge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7172', source: 'Byregot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Hammer Line AoE (Watch Tile Shift)' },
        },
      },
      {
        id: 'Aglaia Byregot Byregots Spire Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7170', source: 'Byregot', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go to Sides (Watch Tile Shift)' },
        },
      },

      // --- Rhalgr's Emissary ---
      {
        id: 'Aglaia Emissary Destructive Charge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '70DA', source: 'Rhalgr\'s Emissary', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move to Uncharged Safe Quadrant' },
        },
      },
      {
        id: 'Aglaia Emissary Boltloop Overlay',
        type: 'StartsUsing',
        netRegex: { id: '70DD', source: 'Rhalgr\'s Emissary', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out => In (Expanding Rings)' },
        },
      },
      {
        id: 'Aglaia Emissary Lightning Bolt Overlay',
        type: 'StartsUsing',
        netRegex: { id: '70E1', source: 'Rhalgr\'s Emissary', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Lightning AoEs (3x)' },
        },
      },

      // --- Rhalgr ---
      {
        id: 'Aglaia Rhalgr Advent of the Eighth Overlay',
        type: 'StartsUsing',
        netRegex: { id: '70A7', source: 'Rhalgr', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check Red / Blue Portal Sides' },
        },
      },
      {
        id: 'Aglaia Rhalgr Bronze Work Overlay',
        type: 'StartsUsing',
        netRegex: { id: '70AB', source: 'Rhalgr', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cone Staves + Puddles — Dodge Into First Safe Cones' },
        },
      },
      {
        id: 'Aglaia Rhalgr Hell of Lightning Overlay',
        type: 'StartsUsing',
        netRegex: { id: '70AD', source: 'Rhalgr', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Orbs Spawning — Avoid Expanding Orbs on Knockback' },
        },
      },

      // --- Lions of Aglaia ---
      {
        id: 'Aglaia Lions Roaring Blaze Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['71CE', '71CF', '72BF'], source: ['Lion of Aglaia', 'Lioness of Aglaia'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge 180° Half-Room Cleaves' },
        },
      },
      {
        id: 'Aglaia Lions Rejuvenating Spark Overlay',
        type: 'StartsUsing',
        netRegex: { id: '71D9', source: ['Lion of Aglaia', 'Lioness of Aglaia'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'HP Equalize — Keep Lions Balanced' },
        },
      },
      {
        id: 'Aglaia Lion Trial by Fire Overlay',
        type: 'StartsUsing',
        netRegex: { id: '72C0', source: 'Lion of Aglaia', capture: false },
        response: Responses.getOut(),
      },
      {
        id: 'Aglaia Lioness Spinning Slash Overlay',
        type: 'StartsUsing',
        netRegex: { id: '72C1', source: 'Lioness of Aglaia', capture: false },
        response: Responses.getIn(),
      },

      // --- Azeyma ---
      {
        id: 'Aglaia Azeyma Solar Fans Overlay',
        type: 'StartsUsing',
        netRegex: { id: '708D', source: 'Azeyma', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Fan Lines — Watch Rotation' },
        },
      },
      {
        id: 'Aglaia Azeyma Radiant Finish Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7091', source: 'Azeyma', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Away from Fans (Huge Circle AoEs)' },
        },
      },
      {
        id: 'Aglaia Azeyma Solar Fold Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7088', source: 'Azeyma', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Intercardinals (Cross AoE)' },
        },
      },
      {
        id: 'Aglaia Azeyma Suns Shine Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7085', source: 'Azeyma', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check Mirage Wind Arrows' },
        },
      },
      {
        id: 'Aglaia Azeyma Haute Air Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['7086', '708A'], source: 'Azeyma\'s Heat', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fire/Orbs Shifting — Stand Behind Wind Mirage' },
        },
      },
      {
        id: 'Aglaia Azeyma Wildfire Ward Overlay',
        type: 'StartsUsing',
        netRegex: { id: '709A', source: 'Azeyma', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stay Inside Triangle — 3x Mirage Knockbacks Coming' },
        },
      },
      {
        id: 'Aglaia Azeyma Illuminating Glimpse Overlay',
        type: 'StartsUsing',
        netRegex: { id: '709B', source: 'Azeyma\'s Heat', capture: false },
        suppressSeconds: 2,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback — Stand Near Mirage Edge' },
        },
      },
      {
        id: 'Aglaia Azeyma Noble Dawn Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7095', source: 'Azeyma', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sequential Sunbeam Puddles' },
        },
      },

      // --- Nald'thal ---
      {
        id: 'Aglaia Naldthal Wayward Soul Overlay',
        type: 'StartsUsing',
        netRegex: { id: '710E', source: 'Nald\'thal', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Dropping Meteors (Follow Explosions)' },
        },
      },
      {
        id: 'Aglaia Naldthal Fired Up Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['7111', '7112'], source: 'Nald\'thal', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Fired Up Sequence (Blue = Out, Orange = Knockback)' },
        },
      },
      {
        id: 'Aglaia Naldthal Fortunes Flux Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7113', source: 'Nald\'thal', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Execute Fired Up Sequence (AoE / Knockbacks)' },
        },
      },
      {
        id: 'Aglaia Naldthal Souls Measure Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7122', source: 'Nald\'thal', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Kill Soul Vessels' },
        },
      },
      {
        id: 'Aglaia Naldthal Soul Vessel Twingaze Overlay',
        type: 'StartsUsing',
        netRegex: { id: '712A', source: 'Soul Vessel', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Soul Vessel Frontal Cone' },
        },
      },
      {
        id: 'Aglaia Naldthal Balance Overlay',
        type: 'StartsUsing',
        netRegex: { id: '7125', source: 'Nald\'thal', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Balance the Scales — Stand Opposite Heavy Side' },
        },
      },
    ],
  });
})();
