// Actionable gap-fill overlay for The Minstrel's Ballad: Necron's Embrace (Extreme, ZoneId: 1296)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladNecronsEmbrace',
    zoneId: ZoneId.TheMinstrelsBalladNecronsEmbrace ?? 1296,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'NecronEx Overlay Smite of Gloom',
        type: 'StartsUsing',
        netRegex: { id: 'AE3A', source: 'Necron', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: '8-Way Spread AoEs — Spread in Safe Lanes',
          },
        },
      },
      {
        id: 'NecronEx Overlay Necrotic Pulse',
        type: 'StartsUsing',
        netRegex: { id: 'AE2C', source: 'Icy Hands', capture: false },
        condition: (data) => data.role === 'healer',
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Solo Healer Phase — Heal to Full & Esuna Debuff!',
          },
        },
      },
      {
        id: 'NecronEx Overlay Darkness of Eternity Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'AE45', source: 'Necron', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Darkness of Eternity) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
