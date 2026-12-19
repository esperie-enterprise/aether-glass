// Actionable gap-fill overlay for AAC Heavyweight M2 (Savage, ZoneId: 1323)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacHeavyweightM2Savage',
    zoneId: ZoneId.AacHeavyweightM2Savage ?? 1323,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R10S Overlay Epic Brotherhood',
        type: 'StartsUsing',
        netRegex: { id: 'B57A', source: 'Red Hot', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Epic Brotherhood — Watch Boss Swap & Active Element',
          },
        },
      },
      {
        id: 'R10S Overlay Insane Air',
        type: 'StartsUsing',
        netRegex: { id: ['B897', 'B5E6'], source: 'Red Hot', capture: true },
        suppressSeconds: 10,
        durationSeconds: 7,
        alertText: (_data, matches, output) => {
          if (matches.id === 'B897')
            return output.first();
          return output.second();
        },
        outputStrings: {
          first: {
            en: 'Insane Air 1 — Track 4x Surf Dashes & Safe Lanes',
          },
          second: {
            en: 'Insane Air 2 — Track Surf Dashes + Cleanse Swaps (Bailout)',
          },
        },
      },
      {
        id: 'R10S Overlay Scathing Steam',
        type: 'Ability',
        netRegex: { id: 'ADC7', source: 'Watery Grave', capture: false },
        suppressSeconds: 30,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Watery Grave Pulses — Burst Gaol Before Soft Enrage!',
          },
        },
      },
      {
        id: 'R10S Overlay Over the Falls Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'B5FC', source: 'Red Hot', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Over the Falls) — Burn Both Bosses!',
          },
        },
      },
    ],
  });
})();
