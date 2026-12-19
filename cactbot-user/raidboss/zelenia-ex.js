// Actionable gap-fill overlay for Recollection (Extreme, ZoneId: 1271)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'RecollectionExtreme',
    zoneId: ZoneId.RecollectionExtreme ?? 1271,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ZeleniaEx Overlay Alexandrian Thunder II',
        type: 'StartsUsing',
        netRegex: { id: 'A8BE', source: 'Zelenia', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Rotating Lightning Cones — Dodge into Safe Wedges',
          },
        },
      },
      {
        id: 'ZeleniaEx Overlay Alexandrian Thunder III',
        type: 'StartsUsing',
        netRegex: { id: ['A8E3', 'A8E6'], source: 'Zelenia', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread AoEs — Stay on Separate Safe Tiles',
          },
        },
      },
      {
        id: 'ZeleniaEx Overlay Alexandrian Banish II',
        type: 'StartsUsing',
        netRegex: { id: ['A8D1', 'A8D2'], source: ['Zelenia', "Zelenia's Shade"], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Banish II Stacks — Stack with Assigned Target (Avoid Donuts)',
          },
        },
      },
      {
        id: 'ZeleniaEx Overlay Alexandrian Banish III',
        type: 'StartsUsing',
        netRegex: { id: ['A8E8', 'A8E9'], source: 'Zelenia', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Banish III Stack — Check Rose Tile Connectivity & Share Damage',
          },
        },
      },
      {
        id: 'ZeleniaEx Overlay Valorous Ascension',
        type: 'StartsUsing',
        netRegex: { id: 'A8C6', source: 'Zelenia', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: '3x Heavy Raidwide (Valorous Ascension) — Mitigate & Heal',
          },
        },
      },
      {
        id: 'ZeleniaEx Overlay Rose Red Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'A8C5', source: 'Zelenia', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Rose Red) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
