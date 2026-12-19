// Actionable gap-fill overlay for AAC Light-heavyweight M4 (Savage, ZoneId: 1232)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacLightHeavyweightM4Savage',
    zoneId: ZoneId.AacLightHeavyweightM4Savage ?? 1232,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R4S Overlay Stampeding Thunder',
        type: 'StartsUsing',
        netRegex: { id: '8A06', source: 'Wicked Thunder', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Platform Break — Move to Safe Side & Mitigate 6x Hits',
          },
        },
      },
      {
        id: 'R4S Overlay Cannonbolt',
        type: 'StartsUsing',
        netRegex: { id: '98D0', source: 'Wicked Thunder', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Heavy Transition Raidwide (Cannonbolt) — Mitigate & Heal',
          },
        },
      },
      {
        id: 'R4S Overlay Wicked Fire',
        type: 'StartsUsing',
        netRegex: { id: '9630', source: 'Wicked Thunder', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Bait Ground Puddles Together => Move Out',
          },
        },
      },
      {
        id: 'R4S Overlay Wicked Thunder Enrage',
        type: 'StartsUsing',
        netRegex: { id: '9632', source: 'Wicked Thunder', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Wicked Thunder) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
