// Actionable gap-fill overlay for The Lunar Subterrane (ZoneId: 1164)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline stay intact.
// All ability IDs verified directly from upstream the_lunar_subterrane.ts and the_lunar_subterrane.txt.

(() => {
  Options.Triggers.push({
    id: 'TheLunarSubterrane',
    zoneId: ZoneId.TheLunarSubterrane ?? 1164,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------- Dark Elf --------------------------
      {
        id: 'Lunar Subterrane Dark Elf Sorcerous Shroud',
        type: 'StartsUsing',
        netRegex: { id: '87DA', source: 'Dark Elf', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Staves Turning Invisible — Remember Safe Square',
          },
        },
      },

      // ---------------------- Damcyan Antlion ----------------------
      {
        id: 'Lunar Subterrane Antlion Landslip',
        type: 'StartsUsing',
        netRegex: { id: '8802', source: 'Damcyan Antlion', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Sand Shift — Ride Row to Safe Landing (Avoid Falling Pillars & Spikes)',
          },
        },
      },
      {
        id: 'Lunar Subterrane Antlion Antlion March',
        type: 'StartsUsing',
        netRegex: { id: '8800', source: 'Damcyan Antlion', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Boss March Lanes — Note Cracked Pillars',
          },
        },
      },

      // -------------------------- Durante --------------------------
      {
        id: 'Lunar Subterrane Durante Duplicitous Battery',
        type: 'StartsUsing',
        netRegex: { id: '8CD9', source: 'Durante', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Stand in 2nd Circle Set => Move Into 1st',
          },
        },
      },
      {
        id: 'Lunar Subterrane Durante Contrapasso',
        type: 'StartsUsing',
        netRegex: { id: '8C41', source: 'Durante', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Raidwide + Orbs Splitting — Move to Safe Side',
          },
        },
      },
      {
        id: 'Lunar Subterrane Durante Deaths Journey',
        type: 'StartsUsing',
        netRegex: { id: '88B3', source: 'Durante', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out & Stand Between Purple Lines',
          },
        },
      },
    ],
  });
})();
