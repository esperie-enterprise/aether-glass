// Actionable gap-fill overlay for Hell on Rails (Extreme, ZoneId: 1308)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'HellOnRailsExtreme',
    zoneId: ZoneId.HellOnRailsExtreme ?? 1308,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'DoomtrainEx Overlay Unlimited Express',
        type: 'StartsUsing',
        netRegex: { id: 'B270', source: 'Doomtrain', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Heavy Raidwide & Car Transition — Mitigate & Heal',
          },
        },
      },
      {
        id: 'DoomtrainEx Overlay Turret Crossing',
        type: 'StartsUsing',
        netRegex: { id: 'B23C', source: 'Doomtrain', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Turrets Spawning — Watch Side Laser Lanes',
          },
        },
      },
      {
        id: 'DoomtrainEx Overlay Overdraught',
        type: 'StartsUsing',
        netRegex: { id: 'B247', source: 'Aether', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Add Phase — Burn Aether Fast & Watch Train Cleaves',
          },
        },
      },
      {
        id: 'DoomtrainEx Overlay Shockwave',
        type: 'StartsUsing',
        netRegex: { id: 'B283', source: 'Doomtrain', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Heavy Car Transition Raidwide (Shockwave) — Mitigate',
          },
        },
      },
      {
        id: 'DoomtrainEx Overlay Enrage',
        type: 'StartsUsing',
        netRegex: { id: ['B24D', 'B28E'], source: 'Doomtrain', capture: true },
        durationSeconds: 8,
        alarmText: (_data, matches, output) => {
          if (matches.id === 'B24D')
            return output.adds();
          return output.enrage();
        },
        outputStrings: {
          adds: {
            en: 'Adds Enrage (Runaway Train) — Kill Aether Now!',
          },
          enrage: {
            en: 'Enrage (Derail) — Burn Doomtrain!',
          },
        },
      },
    ],
  });
})();
