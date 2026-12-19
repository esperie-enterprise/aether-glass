// Actionable strategy-augmented triggers & timeline for Deltascape V1.0 Savage (O1S - Alte Roite, ZoneId: 695)
// Preserves all 6 upstream triggers and adds Twin Bolt, Flash Freeze, Levinbolt, Classical Elements sequences, Wyrm Tail, Fireballs, and Enrage.
// All ability IDs verified from upstream o1s.ts & o1s.txt.

(() => {
  Options.Triggers.push({
    id: 'DeltascapeV10Savage',
    zoneId: ZoneId.DeltascapeV10Savage ?? 695,
    overrideTimelineFile: true,
    timelineFile: 'o1s.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'O1S Wyrm Tail',
        regex: /Wyrm Tail/,
        beforeSeconds: 4,
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Mini-Buster (Wyrm Tail) — Mitigate!' },
        },
      },
      {
        id: 'O1S Classical Spread',
        regex: /Classical \(spread\)/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Classical Elements: Slide to Edge -> Move In -> Spread for Levinbolt!' },
        },
      },
      {
        id: 'O1S Classical Safe',
        regex: /Classical \(safe\)/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Classical Elements: Slide to Safe Spot -> Spread for Levinbolt!' },
        },
      },
      {
        id: 'O1S Classical Stack',
        regex: /Classical \(stack\)/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Classical Elements: Slide to Safe Spot -> Move In -> Stack for Blaze!' },
        },
      },
      {
        id: 'O1S Inner Fireballs',
        regex: /Inner Fireballs/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Inner Fireballs Exploding — Stay Outside Cross/Center!' },
        },
      },
      {
        id: 'O1S Outer Fireballs',
        regex: /Outer Fireballs/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Outer Fireballs Exploding — Move In / Safe Gap!' },
        },
      },
    ],
    triggers: [
      {
        id: 'O1S Blaze',
        type: 'StartsUsing',
        netRegex: { id: '1EDD', source: 'Alte Roite', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Together (Blaze) — Share Fire Damage!' },
        },
      },
      {
        id: 'O1S Breath Wing',
        type: 'StartsUsing',
        netRegex: { id: '1ED6', source: 'Alte Roite', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Across Arena — Stand Beside Boss & Aim Safe Lane!' },
        },
      },
      {
        id: 'O1S Clamp',
        type: 'StartsUsing',
        netRegex: { id: '1EDE', source: 'Alte Roite', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Front Cone (Clamp) — Avoid Knockback!' },
        },
      },
      {
        id: 'O1S Downburst',
        type: 'StartsUsing',
        netRegex: { id: '1ED8', source: 'Alte Roite', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Knockback on Ice — Stand Close to Boss & Aim Safe Spot!' },
        },
      },
      {
        id: 'O1S Roar',
        type: 'StartsUsing',
        netRegex: { id: '1ED4', source: 'Alte Roite', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Roar) — Mitigate & Heal!' },
        },
      },
      {
        id: 'O1S Charybdis',
        type: 'StartsUsing',
        netRegex: { id: '1ED3', source: 'Alte Roite', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Party to 1 HP (Charybdis) — Heal Up Immediately!' },
        },
      },
      {
        id: 'O1S Twin Bolt',
        type: 'StartsUsing',
        netRegex: { id: '1ECF', source: 'Alte Roite', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shared Tankbuster (Twin Bolt) — Tanks Stack Together & Mitigate!' },
        },
      },
      {
        id: 'O1S Flash Freeze',
        type: 'StartsUsing',
        netRegex: { id: '1ED7', source: 'Alte Roite', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Floor (Flash Freeze) — Watch Footing for Slide!' },
        },
      },
      {
        id: 'O1S Levinbolt',
        type: 'StartsUsing',
        netRegex: { id: '1ED1', source: 'Alte Roite', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread to Clock Spots (Levinbolt Lightning)!' },
        },
      },
      {
        id: 'O1S Enrage',
        type: 'StartsUsing',
        netRegex: { id: '23E4', source: 'Ball Of Fire', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Boss Now!' },
        },
      },
    ],
  });
})();
