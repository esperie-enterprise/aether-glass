// Actionable strategy-augmented triggers & timeline for The Windward Wilds (Arkveld Normal, ZoneId: 1300)
// Preserves all 13 existing triggers + adds missing Rush, Rattle, Resonance & Exaflare callouts.
// All ability/headmarker IDs verified from arkveld.txt & upstream cactbot.

(() => {
  Options.Triggers.push({
    id: 'TheWindwardWilds',
    zoneId: ZoneId.TheWindwardWilds ?? 1300,
    overrideTimelineFile: true,
    timelineFile: 'arkveld.txt',
    triggers: [
      {
        id: 'Arkveld Roar',
        type: 'StartsUsing',
        netRegex: { id: ['AB6E', 'B091'], source: 'Guardian Arkveld', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Roar) — Mitigate' },
        },
      },
      {
        id: 'Arkveld Chainblade Blow Left',
        type: 'StartsUsing',
        netRegex: { id: ['AB34', 'AFFC'], source: 'Guardian Arkveld', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Boss Left => Cross to Right (Wing Cleaves)' },
        },
      },
      {
        id: 'Arkveld Chainblade Blow Right',
        type: 'StartsUsing',
        netRegex: { id: ['AB35', 'AFFD'], source: 'Guardian Arkveld', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Boss Right => Cross to Left (Wing Cleaves)' },
        },
      },
      {
        id: 'Arkveld Guardian Siegeflight',
        type: 'StartsUsing',
        netRegex: { id: ['AB3A', 'B00B'], source: 'Guardian Arkveld', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'White Cracks: Dodge Dash Line => Move Out to Sides!' },
        },
      },
      {
        id: 'Arkveld Wyvern Siegeflight',
        type: 'StartsUsing',
        netRegex: { id: ['AB3D', 'B00C'], source: 'Guardian Arkveld', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Red Cracks: Dodge Dash Line => Move In to Middle!' },
        },
      },
      {
        id: 'Arkveld Guardian Resonance',
        type: 'StartsUsing',
        netRegex: { id: ['AB3C', 'B00E', 'AB4D', 'AB4E'], source: 'Guardian Arkveld', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crystal Explosions — Move Away from Glowing Crystals' },
        },
      },
      {
        id: 'Arkveld Wyverns Rattle',
        type: 'StartsUsing',
        netRegex: { id: ['AB64', 'AB67'], source: 'Guardian Arkveld', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Chain Waves — Dodge Safe Lanes' },
        },
      },
      {
        id: 'Arkveld Rush',
        type: 'StartsUsing',
        netRegex: { id: 'AB42', source: 'Guardian Arkveld', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Boss Charges — Step Out of Dash Paths!' },
        },
      },
      {
        id: 'Arkveld Wyverns Ouroblade Right',
        type: 'StartsUsing',
        netRegex: { id: ['AB48', 'B004'], source: 'Guardian Arkveld', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Boss Right (Wide Left Sweep)' },
        },
      },
      {
        id: 'Arkveld Wyverns Ouroblade Left',
        type: 'StartsUsing',
        netRegex: { id: ['AB4A', 'B006'], source: 'Guardian Arkveld', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Boss Left (Wide Right Sweep)' },
        },
      },
      {
        id: 'Arkveld Chainblade Charge',
        type: 'HeadMarker',
        netRegex: { id: '0064' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Arkveld Wild Energy',
        type: 'HeadMarker',
        netRegex: { id: '0065' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Do Not Overlap Circles!)' },
        },
      },
      {
        id: 'Arkveld Aetheric Resonance',
        type: 'StartsUsing',
        netRegex: { id: 'AB4C', source: 'Guardian Arkveld', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Towers (Watch Crystal Explosions After)' },
        },
      },
      {
        id: 'Arkveld Wyverns Vengeance',
        type: 'StartsUsing',
        netRegex: { id: ['AB54', 'AB55'], source: 'Guardian Arkveld', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Exaflare Waves — Step Into Cleared Lanes!' },
        },
      },
      {
        id: 'Arkveld Forged Fury',
        type: 'StartsUsing',
        netRegex: { id: 'AB5D', source: 'Guardian Arkveld', capture: false },
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy 3-Hit Raidwide — Mitigate & Mega Potion!' },
        },
      },
      {
        id: 'Arkveld Steeltail Thrust',
        type: 'StartsUsing',
        netRegex: { id: 'B008', source: 'Guardian Arkveld', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Front or Sides (Avoid Rear Tail Swipe!)' },
        },
      },
      {
        id: 'Arkveld Wyverns Weal',
        type: 'StartsUsing',
        netRegex: { id: ['AFF6', 'AFF7'], source: 'Guardian Arkveld', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Avoid Sweeping Laser Beam!' },
        },
      },
    ],
  });
})();
