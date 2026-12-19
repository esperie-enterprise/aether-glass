// Supplemental strategy triggers for Another Mount Rokkon (Criterion, ZoneId: 1155)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream another_mount_rokkon.ts and .txt.

(() => {
  Options.Triggers.push({
    id: 'AnotherMountRokkon',
    zoneId: ZoneId.AnotherMountRokkon ?? 1155,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'AMR Shishio Stormcloud Summons',
        type: 'StartsUsing',
        netRegex: { id: '83F8', source: 'Shishio', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stormcloud Summons — Count Smokeater Exhales & Find Safe Cloud Gap!' },
        },
      },
      {
        id: 'AMR Shishio Enkyo Enrage',
        type: 'StartsUsing',
        netRegex: { id: '841E', source: 'Shishio', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enkyo Enrage — Burn Shishio Now!' },
        },
      },
      {
        id: 'AMR Gorai Cloud to Ground',
        type: 'StartsUsing',
        netRegex: { id: '8528', source: 'Gorai the Uncaged', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cloud to Ground — Dodge Moving Cloud Exaflares!' },
        },
      },
      {
        id: 'AMR Gorai Worldly Pursuit',
        type: 'StartsUsing',
        netRegex: { id: '850D', source: 'Gorai the Uncaged', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Worldly Pursuit x5 — Dodge Limit Cut Cross Jumps!' },
        },
      },
      {
        id: 'AMR Gorai Living Hell Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8536', source: 'Gorai the Uncaged', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Living Hell Enrage — Burn Gorai Now!' },
        },
      },
      {
        id: 'AMR Moko Moonless Night',
        type: 'StartsUsing',
        netRegex: { id: '85DE', source: 'Moko the Restless', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'AMR Moko Boundless Scarlet',
        type: 'StartsUsing',
        netRegex: { id: '8599', source: 'Moko the Restless', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boundless Scarlet — Dodge Expanding Red Lines!' },
        },
      },
      {
        id: 'AMR Moko Boundless Azure',
        type: 'StartsUsing',
        netRegex: { id: '859D', source: 'Moko the Restless', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boundless Azure — Dodge Expanding Blue Water Waves!' },
        },
      },
      {
        id: 'AMR Moko Kenki Release Enrage',
        type: 'StartsUsing',
        netRegex: { id: '85E1', source: 'Moko the Restless', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kenki Release Enrage — Burn Moko Now!' },
        },
      },
    ],
  });
})();
