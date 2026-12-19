// Actionable strategy-augmented triggers & timeline for Deltascape V1.0 Normal (O1N - Alte Roite, ZoneId: 691)
// Preserves all 8 upstream triggers + 1 timelineTrigger and adds The Classical Elements, Flash Freeze, Flame, Burn, and Burn Enrage.
// All ability IDs verified from upstream o1n.ts & o1n.txt.

(() => {
  Options.Triggers.push({
    id: 'DeltascapeV10',
    zoneId: ZoneId.DeltascapeV10 ?? 691,
    overrideTimelineFile: true,
    timelineFile: 'o1n.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'O1N Wyrm Tail',
        regex: /Wyrm Tail/,
        beforeSeconds: 4,
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Mini-Buster (Wyrm Tail) — Mitigate!' },
        },
      },
      {
        id: 'O1N Burn',
        regex: /^Burn$/,
        beforeSeconds: 4,
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fireballs Exploding — Stand in Safe Gap!' },
        },
      },
    ],
    triggers: [
      {
        id: 'O1N Blaze',
        type: 'StartsUsing',
        netRegex: { id: '23E1', source: 'Alte Roite' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Stack Marker (Blaze) on YOU — Stay Still & Share!' },
          onOther: { en: 'Stack on ${player} (Blaze)!' },
        },
      },
      {
        id: 'O1N Breath Wing',
        type: 'StartsUsing',
        netRegex: { id: '23DE', source: 'Alte Roite', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Across Arena — Stand Beside Boss & Avoid Fireballs!' },
        },
      },
      {
        id: 'O1N Clamp',
        type: 'StartsUsing',
        netRegex: { id: '23E2', source: 'Alte Roite', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Front Cone (Clamp)!' },
        },
      },
      {
        // Knockback immunities don't work.
        id: 'O1N Downburst',
        type: 'StartsUsing',
        netRegex: { id: '1ED8', source: 'Alte Roite', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Knockback on Ice (No KB Immunity) — Stand Close & Aim Safe Spot!' },
        },
      },
      {
        id: 'O1N Roar',
        type: 'StartsUsing',
        netRegex: { id: '23DC', source: 'Alte Roite', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Roar) — Mitigate & Heal!' },
        },
      },
      {
        id: 'O1N Charybdis',
        type: 'StartsUsing',
        netRegex: { id: '23DB', source: 'Alte Roite', capture: false },
        alertText: (data, _matches, output) => {
          if (data.role === 'healer' || data.job === 'BLU')
            return output.healer();
          return output.party();
        },
        outputStrings: {
          healer: { en: 'Party to 1 HP (Charybdis) — Heal Up Immediately!' },
          party: { en: 'Party to 1 HP (Charybdis) — Group for Heals!' },
        },
      },
      {
        id: 'O1N Twin Bolt',
        type: 'StartsUsing',
        netRegex: { id: '23D7', source: 'Alte Roite' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Shared Tankbuster (Twin Bolt) on YOU — Tanks Stack & Mitigate!' },
          onOther: { en: 'Shared Tankbuster on ${player} — Off-Tank Stack & Mitigate!' },
        },
      },
      {
        // This ID is NOT the same as the one that actually hits players. Levinbolt is first
        // cast by Alte Roite on Alte Roite, and when that resolves the markers on players resolve
        // with 23DA.
        id: 'O1N Levinbolt',
        type: 'StartsUsing',
        netRegex: { id: '23D9', source: 'Alte Roite', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Lightning AoE on Everyone!' },
        },
      },
      {
        id: 'O1N The Classical Elements',
        type: 'StartsUsing',
        netRegex: { id: '23E0', source: 'Alte Roite', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Classical Elements — Fire + Ice + Knockback Combo Incoming!' },
        },
      },
      {
        id: 'O1N Flash Freeze',
        type: 'StartsUsing',
        netRegex: { id: '23DF', source: 'Alte Roite', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Floor (Flash Freeze) — Watch Footing for Slide!' },
        },
      },
      {
        id: 'O1N Flame',
        type: 'Ability',
        netRegex: { id: '23DD', source: 'Alte Roite', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fireballs Spawning — Note Safe Lanes!' },
        },
      },
      {
        id: 'O1N Burn Enrage',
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
