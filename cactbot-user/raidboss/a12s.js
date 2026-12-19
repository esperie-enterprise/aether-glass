// Supplemental strategy triggers for Alexander - The Soul of the Creator (Savage) (A12S, ZoneId: 587)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a12s.ts and a12s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheSoulOfTheCreatorSavage',
    zoneId: ZoneId.AlexanderTheSoulOfTheCreatorSavage ?? 587,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'A12S Gravitational Anomaly',
        type: 'Ability',
        netRegex: { id: '19F2', source: 'Alexander Prime', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gravitational Anomaly — Dodge Dark Gravity Puddles!' },
        },
      },
      {
        id: 'A12S Almost Holy',
        type: 'StartsUsing',
        netRegex: { id: '19F7', source: "The General's Wing", capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'A12S General Might Smash',
        type: 'Ability',
        netRegex: { id: '19F3', source: "The General's Might", capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Smash (General\'s Might) — Tank Mitigate Heavy Cleave!' },
        },
      },
      {
        id: 'A12S Half Gravity',
        type: 'Ability',
        netRegex: { id: '19F5', source: "The General's Time", capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'A12S Divine Judgment',
        type: 'Ability',
        netRegex: { id: '19F9', source: 'Alexander', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Divine Judgment — Tank LB3 / Heavy Mitigation & Heal!' },
        },
      },
      {
        id: 'A12S Temporal Stasis',
        type: 'Ability',
        netRegex: { id: '19FB', source: 'Alexander Prime', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Temporal Stasis — Position for Tether/Debuff Resolution!' },
        },
      },
      {
        id: 'A12S Timegate',
        type: 'Ability',
        netRegex: { id: '1A03', source: 'Alexander Prime', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Timegate — Assigned 4 Enter Portals, Outside Place Crystals!' },
        },
      },
      {
        id: 'A12S Inception',
        type: 'Ability',
        netRegex: { id: '1A08', source: 'Alexander Prime', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Inception — Watch Big Alexander Edge & Hide Behind Crystals!' },
        },
      },
      {
        id: 'A12S Void Of Repentance',
        type: 'Ability',
        netRegex: { id: '1A0E', source: 'Alexander Prime', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void of Repentance — Assigned Pairs Soak Shrinking Puddles x3!' },
        },
      },
      {
        id: 'A12S Confession',
        type: 'Ability',
        netRegex: { id: '1A12', source: 'Alexander Prime', capture: false },
        suppressSeconds: 10,
        response: Responses.aoe(),
      },
    ],
  });
})();
