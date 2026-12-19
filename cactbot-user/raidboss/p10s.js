// Supplemental triggers for Anabaseios: The Tenth Circle (Savage) (P10S, ZoneId: 1150)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p10s.txt.

(() => {
  Options.Triggers.push({
    id: 'AnabaseiosTheTenthCircleSavage',
    zoneId: ZoneId.AnabaseiosTheTenthCircleSavage ?? 1150,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P10S Touchdown',
        type: 'StartsUsing',
        netRegex: { id: '828D', source: 'Pand\u00e6monium', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Touchdown — Move to Side Platforms!' },
        },
      },
      {
        id: 'P10S Harrowing Hell',
        type: 'StartsUsing',
        netRegex: { id: '828F', source: 'Pand\u00e6monium', capture: false },
        preRun: (data) => {
          data.p10sHarrowingCount = (data.p10sHarrowingCount || 0) + 1;
        },
        alarmText: (data, _matches, output) => {
          if (data.p10sHarrowingCount >= 2)
            return output.enrage();
        },
        alertText: (data, _matches, output) => {
          if (data.p10sHarrowingCount < 2)
            return output.normal();
        },
        outputStrings: {
          normal: { en: 'Harrowing Hell — 8x Heavy Raidwide + Knockback (Mitigate & Heal!)' },
          enrage: { en: 'Harrowing Hell — Enrage Sequence (Mitigate & Burn Boss!)' },
        },
      },
      {
        id: 'P10S Harrowing Hell Knockback',
        type: 'StartsUsing',
        netRegex: { id: '8294', source: 'Pand\u00e6monium', capture: false },
        alarmText: (data, _matches, output) => {
          if ((data.p10sHarrowingCount || 0) >= 2)
            return output.enrage();
        },
        alertText: (data, _matches, output) => {
          if ((data.p10sHarrowingCount || 0) < 2)
            return output.knockback();
        },
        outputStrings: {
          knockback: { en: 'Knockback (Use Web or Arm\'s Length!)' },
          enrage: { en: 'Enrage!' },
        },
      },
      {
        id: 'P10S Parted Plumes',
        type: 'StartsUsing',
        netRegex: { id: '8295', source: 'Pand\u00e6monium', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Parted Plumes — Dodge Rotating Spoke AoEs!' },
        },
      },
    ],
  });
})();
