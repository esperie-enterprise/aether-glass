// Supplemental strategy triggers for The Jade Stoa (Extreme) (Byakko EX, ZoneId: 758)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream byakko-ex.ts and byakko-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheJadeStoaExtreme',
    zoneId: ZoneId.TheJadeStoaExtreme ?? 758,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ByakkoEx Unrelenting Anguish',
        type: 'Ability',
        netRegex: { id: '27ED', source: 'Byakko', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Unrelenting Anguish — Dodge Red Aratama Orb Waves!' },
        },
      },
      {
        id: 'ByakkoEx Fire And Lightning',
        type: 'Ability',
        netRegex: { id: ['27D9', '27DE'], source: ['Byakko', 'Hakutei'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fire and Lightning — Dodge Wide Frontal Line Cleave!' },
        },
      },
      {
        id: 'ByakkoEx Dance Of The Incomplete',
        type: 'Ability',
        netRegex: { id: '25D1', source: 'Byakko', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hakutei Add Spawning — Off-Tank Pick Up Away from Boss!' },
        },
      },
      {
        id: 'ByakkoEx Hakutei Steel Claw',
        type: 'Ability',
        netRegex: { id: '27DF', source: 'Hakutei', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Steel Claw — Hakutei Tank Cleave, Face Away & Mitigate!' },
        },
      },
      {
        id: 'ByakkoEx The Voice Of Thunder',
        type: 'Ability',
        netRegex: { id: '27F7', source: 'Hakutei', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Voice of Thunder — Burn Hakutei Down Before Roar!' },
        },
      },
      {
        id: 'ByakkoEx Imperial Guard',
        type: 'Ability',
        netRegex: { id: '27F1', source: 'Hakutei', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Imperial Guard — Dodge Hakutei Sky Dive Line!' },
        },
      },
      {
        id: 'ByakkoEx Hundredfold Havoc',
        type: 'Ability',
        netRegex: { id: '27E5', source: 'Byakko', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hundredfold Havoc — Keep Moving to Dodge Ground Lightning!' },
        },
      },
      {
        id: 'ByakkoEx Bombogenesis',
        type: 'Ability',
        netRegex: { id: '27E7', source: 'Byakko', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bombogenesis — Drop Expanding Puddles Out & Dodge!' },
        },
      },
      {
        id: 'ByakkoEx Storm Pulse Enrage',
        type: 'StartsUsing',
        netRegex: { id: '2A09', source: 'Byakko', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Storm Pulse Enrage — Burn Byakko Now!' },
        },
      },
    ],
  });
})();
