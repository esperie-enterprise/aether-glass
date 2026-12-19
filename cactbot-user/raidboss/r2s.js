// Actionable gap-fill overlay for AAC Light-heavyweight M2 (Savage, ZoneId: 1228)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacLightHeavyweightM2Savage',
    zoneId: ZoneId.AacLightHeavyweightM2Savage ?? 1228,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R2S Overlay Love Me Tender',
        type: 'StartsUsing',
        netRegex: { id: '919F', source: 'Honey B. Lovely', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Falling Hearts — Dodge Hearts & Keep Below 4 Stacks',
          },
        },
      },
      {
        id: 'R2S Overlay Alarm Pheromones',
        type: 'StartsUsing',
        netRegex: { id: '917D', source: 'Honey B. Lovely', capture: false },
        durationSeconds: 6,
        alertText: (data, _matches, output) => {
          if (!data.r2sOverlayAlarmSeen)
            return output.first();
          return output.second();
        },
        run: (data) => {
          data.r2sOverlayAlarmSeen = true;
        },
        outputStrings: {
          first: {
            en: 'Alarm Pheromones 1 — Dodge Bee Line Dashes',
          },
          second: {
            en: 'Alarm Pheromones 2 — Dodge Bee Lines + Bait Poison Puddles',
          },
        },
      },
      {
        id: 'R2S Overlay Bee Sting',
        type: 'StartsUsing',
        netRegex: { id: '91A8', source: 'Honey B. Lovely', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Role Stacks (Supports Together / DPS Together) in Safe Pocket',
          },
        },
      },
      {
        id: 'R2S Overlay Sheer Heart Attack Enrage',
        type: 'StartsUsing',
        netRegex: { id: '91B7', source: 'Honey B. Lovely', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage — Burn Boss!',
          },
        },
      },
    ],
  });
})();
