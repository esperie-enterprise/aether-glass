// Supplemental strategy triggers for Alexander - The Fist of the Son (Savage) (A5S, ZoneId: 529)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a5s.ts and a5s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheFistOfTheSonSavage',
    zoneId: ZoneId.AlexanderTheFistOfTheSonSavage ?? 529,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'A5S Panzer Vor',
        type: 'StartsUsing',
        netRegex: { id: '16D2', source: 'Hummelfaust', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Panzer Vor — Hummelfaust Landing Raidwide, Mitigate!' },
        },
      },
      {
        id: 'A5S Panzerschreck Enrage',
        type: 'StartsUsing',
        netRegex: { id: '16D1', source: 'Hummelfaust', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Panzerschreck Enrage — Burn Hummelfaust Now!' },
        },
      },
      {
        id: 'A5S Gobjab',
        type: 'Ability',
        netRegex: { id: '16A9', source: 'Ratfinx Twinkledinks', capture: false },
        suppressSeconds: 12,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gobjab Combo — Tank Mitigate & Prepare Concussion Swap!' },
        },
      },
      {
        id: 'A5S Gobdash',
        type: 'Ability',
        netRegex: { id: '16AF', source: 'Ratfinx Twinkledinks', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gobdash — Dodge Boss Charge Path!' },
        },
      },
      {
        id: 'A5S Shock Therapy',
        type: 'Ability',
        netRegex: { id: '159C', source: 'Ratfinx Twinkledinks', capture: false },
        suppressSeconds: 6,
        response: Responses.aoe(),
      },
      {
        id: 'A5S Big Burst',
        type: 'Ability',
        netRegex: { id: '16A5', source: 'Smartbomb', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Big Burst — Kick Smartbomb Away or Move Out!' },
        },
      },
    ],
  });
})();
