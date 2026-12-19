// Supplemental strategy triggers for The Voidcast Dais (Extreme) (Golbez EX, ZoneId: 1141)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream golbez-ex.ts and golbez-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheVoidcastDaisExtreme',
    zoneId: ZoneId.TheVoidcastDaisExtreme ?? 1141,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'GolbezEx Void Stardust',
        type: 'StartsUsing',
        netRegex: { id: '84A4', source: 'Golbez', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void Stardust — Dodge Exaflares & Prepare for Partner Stacks!' },
        },
      },
      {
        id: 'GolbezEx Cauterize',
        type: 'StartsUsing',
        netRegex: { id: '84A2', source: 'Shadow Dragon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cauterize — Dodge Shadow Dragon Middle Line Dive!' },
        },
      },
      {
        id: 'GolbezEx Black Fang Enrage',
        type: 'StartsUsing',
        netRegex: { id: ['84BA', '84BC'], source: 'Golbez', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Black Fang Enrage — Burn Golbez Now!' },
        },
      },
    ],
  });
})();
