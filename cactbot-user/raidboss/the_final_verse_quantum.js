// Actionable gap-fill overlay for The Final Verse (Quantum, ZoneId: 1311)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TheFinalVerseQuantum',
    zoneId: ZoneId.TheFinalVerseQuantum ?? 1311,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Final Verse Quantum Overlay Hellish Earth Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'AC8E', source: 'Eminent Grief', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Hellish Earth) — Burn Bosses!',
          },
        },
      },
    ],
  });
})();
