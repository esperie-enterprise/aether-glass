// Actionable strategy-augmented triggers & timeline for Eden's Gate: Sepulture (E4N Titan, ZoneId: 852)
// Preserves all 7 existing triggers + adds Evil Earth, Weight of the Land, Crumbling Down, Seismic Wave Cast,
// Earthen Gauntlets, Left/Right Landslide, Bomb Boulders, Cobalt Bomb, Earthen Wheels, and Magnitude 5.0.
// All ability IDs verified from upstream e4n.ts and e4n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensGateSepulture',
    zoneId: ZoneId.EdensGateSepulture ?? 852,
    overrideTimelineFile: true,
    timelineFile: 'e4n.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'E4N Voice of the Land',
        type: 'StartsUsing',
        netRegex: { id: '40F7', source: 'Titan', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Voice of the Land) — Mitigate & Heal' },
        },
      },
      {
        id: 'E4N Earthen Fury',
        type: 'StartsUsing',
        netRegex: { id: '40F8', source: 'Titan', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Bleed Raidwide (Earthen Fury) — Mitigate & Heal Over Time!' },
        },
      },
      {
        id: 'E4N Stonecrusher',
        type: 'StartsUsing',
        netRegex: { id: '40F9', source: 'Titan' },
        response: Responses.tankBuster(),
      },
      {
        id: 'E4N Evil Earth',
        type: 'StartsUsing',
        netRegex: { id: '40EE', source: 'Titan', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Floor Tiles — Wait on Safe Tile, Step Into First Exploded' },
        },
      },
      {
        id: 'E4N Weight of the Land',
        type: 'StartsUsing',
        netRegex: { id: '40EA', source: 'Titan', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Glowing Floor Tiles (Plumes!)' },
        },
      },
      {
        id: 'E4N Crumbling Down',
        type: 'StartsUsing',
        netRegex: { id: '40F2', source: 'Massive Boulder', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Massive Boulders Dropping — Dodge Impact & Save for Cover' },
        },
      },
      {
        id: 'E4N Seismic Wave',
        type: 'StartsUsing',
        netRegex: { id: '40F2', source: 'Massive Boulder', capture: false },
        delaySeconds: 6,
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'HIDE Behind Massive Boulder (Line of Sight Boss!)' },
        },
      },
      {
        id: 'E4N Seismic Wave Cast',
        type: 'StartsUsing',
        netRegex: { id: '40F3', source: 'Titan', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boulder NOW (Seismic Wave!)' },
        },
      },
      {
        id: 'E4N Geocrush',
        type: 'StartsUsing',
        netRegex: { id: '40F6', source: 'Titan', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback From Boss Landing — Stand Near Impact or Use Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'E4N Earthen Gauntlets',
        type: 'StartsUsing',
        netRegex: { id: '40E6', source: 'Titan', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gauntlet Form — Prepare for Massive & Side Landslides' },
        },
      },
      {
        id: 'E4N Massive Landslide',
        type: 'StartsUsing',
        netRegex: { id: '40FA', source: 'Titan', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand Directly In Front of Boss (Sides Cleave => Dodge Center!)' },
        },
      },
      {
        id: 'E4N Left/Right Landslide',
        type: 'StartsUsing',
        netRegex: { id: ['40FF', '4100'], source: 'Titan', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Glowing Fist Side => Step Into Cleared Safe Lane!' },
        },
      },
      {
        id: 'E4N Bomb Boulders',
        type: 'StartsUsing',
        netRegex: { id: '40EC', source: 'Titan', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bomb Boulders — Stand on Last Bombs, Move Into First Cleared' },
        },
      },
      {
        id: 'E4N Cobalt Bomb',
        type: 'StartsUsing',
        netRegex: { id: '40F4', source: 'Titan', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enlarged Cobalt Bomb — Move Far Away From Giant Glowing Bomb!' },
        },
      },
      {
        id: 'E4N Earthen Wheels',
        type: 'StartsUsing',
        netRegex: { id: '40E8', source: 'Titan', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Car Form (Wheels) — Prepare for Fault Zone Charges & Get-Under Donut' },
        },
      },
      {
        id: 'E4N Fault Zone',
        type: 'StartsUsing',
        netRegex: { id: '4102', source: 'Titan', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Car Charge — Stand on Wide Flank (Knockback Away From Path!)' },
        },
      },
      {
        id: 'E4N Magnitude 5.0',
        type: 'StartsUsing',
        netRegex: { id: '4104', source: 'Titan', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Under Boss Hitbox (Giant Donut AoE!)' },
        },
      },
    ],
  });
})();
