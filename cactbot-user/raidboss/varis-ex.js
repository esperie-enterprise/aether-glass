// Actionable gap-fill overlay for Memoria Misera (Extreme) (Varis EX, ZoneId: 913)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream varis-ex.ts and varis-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'MemoriaMiseraExtreme',
    zoneId: ZoneId.MemoriaMiseraExtreme ?? 913,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'VarisEx Loaded Gunshield Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4CD8', source: 'Varis Yae Galvus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Loaded Gunshield — Prepare Spread Then Party Stack' },
        },
      },
      {
        id: 'VarisEx Magitek Shock Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4CDA', source: 'Varis Yae Galvus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Knockback — Stand Close or Use Arm\'s Length!' },
        },
      },
      {
        id: 'VarisEx Altius Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4CA9', '4CE1'], source: 'Varis Yae Galvus', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Altius) — Burn Boss / Gunshield Immediately!' },
        },
      },
    ],
  });
})();
