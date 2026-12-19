// Supplemental strategy triggers for Another Mount Rokkon (Savage) (ZoneId: 1156)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream another_mount_rokkon-savage.ts and .txt.

(() => {
  Options.Triggers.push({
    id: 'AnotherMountRokkonSavage',
    zoneId: ZoneId.AnotherMountRokkonSavage ?? 1156,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'AMRS Shishio Stormcloud Summons',
        type: 'StartsUsing',
        netRegex: { id: '841F', source: 'Shishio', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stormcloud Summons — Count Smokeater Exhales & Find Safe Cloud Gap!' },
        },
      },
      {
        id: 'AMRS Shishio Enkyo Enrage',
        type: 'StartsUsing',
        netRegex: { id: '841E', source: 'Shishio', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enkyo Enrage — Burn Shishio Now!' },
        },
      },
      {
        id: 'AMRS Gorai Cloud to Ground',
        type: 'StartsUsing',
        netRegex: { id: '8628', source: 'Gorai the Uncaged', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cloud to Ground — Dodge Moving Cloud Exaflares!' },
        },
      },
      {
        id: 'AMRS Gorai Worldly Pursuit',
        type: 'StartsUsing',
        netRegex: { id: '8550', source: 'Gorai the Uncaged', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Worldly Pursuit x5 — Dodge Limit Cut Cross Jumps!' },
        },
      },
      {
        id: 'AMRS Gorai Living Hell Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8536', source: 'Gorai the Uncaged', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Living Hell Enrage — Burn Gorai Now!' },
        },
      },
      {
        id: 'AMRS Moko Moonless Night',
        type: 'StartsUsing',
        netRegex: { id: '860A', source: 'Moko the Restless', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'AMRS Moko Boundless Scarlet',
        type: 'StartsUsing',
        netRegex: { id: '8599', source: 'Moko the Restless', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boundless Scarlet — Dodge Expanding Red Lines!' },
        },
      },
      {
        id: 'AMRS Moko Boundless Azure',
        type: 'StartsUsing',
        netRegex: { id: '859D', source: 'Moko the Restless', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boundless Azure — Dodge Expanding Blue Water Waves!' },
        },
      },
      {
        id: 'AMRS Moko Kenki Release Enrage',
        type: 'StartsUsing',
        netRegex: { id: '85E2', source: 'Moko the Restless', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kenki Release Enrage — Burn Moko Now!' },
        },
      },
    ],
  });
})();
