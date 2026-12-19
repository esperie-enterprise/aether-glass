// Actionable gap-fill overlay for AAC Light-heavyweight M1 (Savage, ZoneId: 1226)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacLightHeavyweightM1Savage',
    zoneId: ZoneId.AacLightHeavyweightM1Savage ?? 1226,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R1S Overlay Quadruple Crossing',
        type: 'StartsUsing',
        netRegex: { id: '943C', source: 'Black Cat', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Baited Protean Cones — Clock Spots, Rotate on 2nd Set',
          },
        },
      },
      {
        id: 'R1S Overlay Shockwave Knockback',
        type: 'StartsUsing',
        netRegex: { id: '944B', source: 'Black Cat', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Knockback from Center — Arm\'s Length or Aim at Safe Tile',
          },
        },
      },
      {
        id: 'R1S Overlay Tempestuous Tear',
        type: 'StartsUsing',
        netRegex: { id: '9483', source: 'Black Cat', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Light Party Line Stacks (2x 4-Man)',
          },
        },
      },
      {
        id: 'R1S Overlay Raining Cats',
        type: 'StartsUsing',
        netRegex: { id: '9ABB', source: 'Black Cat', capture: false },
        durationSeconds: 8,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.party();
        },
        outputStrings: {
          tank: {
            en: 'Raining Cats — Stretch Tethers & Swap / Invuln Rotation',
          },
          party: {
            en: 'Raining Cats — Stack as 6 Away from Tethered Tanks (4x)',
          },
        },
      },
      {
        id: 'R1S Overlay Predaceous Pounce',
        type: 'StartsUsing',
        netRegex: { id: '9AD3', source: 'Copy Cat', capture: false },
        durationSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Predaceous Pounce — Watch Copy Cat Dash Sequence & Dodge',
          },
        },
      },
      {
        id: 'R1S Overlay Mouser Enrage',
        type: 'StartsUsing',
        netRegex: { id: '9B8E', source: 'Black Cat', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Mouser) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
