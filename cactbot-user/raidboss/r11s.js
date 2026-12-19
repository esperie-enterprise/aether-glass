// Actionable gap-fill overlay for AAC Heavyweight M3 (Savage, ZoneId: 1325)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacHeavyweightM3Savage',
    zoneId: ZoneId.AacHeavyweightM3Savage ?? 1325,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R11S Overlay Orbital Omen',
        type: 'StartsUsing',
        netRegex: { id: 'B432', source: 'The Tyrant', capture: false },
        suppressSeconds: 6,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Orbital Omen — Track N/E Portal Spawn Order & Weave Grid',
          },
        },
      },
      {
        id: 'R11S Overlay Meteorain',
        type: 'StartsUsing',
        netRegex: { id: 'B434', source: 'The Tyrant', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Meteorain — Drop Comets Cleanly & Prepare for Portal Tethers',
          },
        },
      },
      {
        id: 'R11S Overlay Foregone Fatality',
        type: 'StartsUsing',
        netRegex: { id: 'B436', source: 'The Tyrant', capture: false },
        suppressSeconds: 5,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.other();
        },
        outputStrings: {
          tank: {
            en: 'Intercept Portal Tethers Off Rocks & Mitigate Tankbuster',
          },
          other: {
            en: 'Stay Clear of Portal Tethers & Tankbusters',
          },
        },
      },
      {
        id: 'R11S Overlay Heartbreaker Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'B462', source: 'The Tyrant', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Heartbreaker) — Burn The Tyrant!',
          },
        },
      },
    ],
  });
})();
