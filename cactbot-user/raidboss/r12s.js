// Actionable gap-fill overlay for AAC Heavyweight M4 (Savage, ZoneId: 1327)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'AacHeavyweightM4Savage',
    zoneId: ZoneId.AacHeavyweightM4Savage ?? 1327,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R12S Overlay Constrictor',
        type: 'StartsUsing',
        netRegex: { id: 'B4C2', source: 'Lindwurm', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Cruel Coil Soft Enrage — Mitigate & Resolve Quickly!',
          },
        },
      },
      {
        id: 'R12S Overlay Phase 1 Enrage',
        type: 'StartsUsing',
        netRegex: { id: ['B2C7', 'B538'], source: 'Lindwurm', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Phase 1 Enrage — Burn Lindwurm to Transition!',
          },
        },
      },
      {
        id: 'R12S Overlay Arcadian Hell Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'B537', source: 'Lindwurm', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Arcadian Hell) — Burn Lindwurm!',
          },
        },
      },
    ],
  });
})();
