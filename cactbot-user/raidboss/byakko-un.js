// Actionable gap-fill overlay for The Jade Stoa (Unreal, ZoneId: 1239)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TheJadeStoaUnreal',
    zoneId: ZoneId.TheJadeStoaUnreal ?? 1239,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ByakkoUn Overlay Unrelenting Anguish',
        type: 'StartsUsing',
        netRegex: { id: '9C0E', source: 'Byakko', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Red Orbs Spawning from Center',
          },
        },
      },
      {
        id: 'ByakkoUn Overlay Fire And Lightning',
        type: 'StartsUsing',
        netRegex: { id: ['9BFA', '9BFF'], source: ['Byakko', 'Hakutei'], capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Wide Front Line Cleave — Move to Flank/Behind',
          },
        },
      },
      {
        id: 'ByakkoUn Overlay Steel Claw',
        type: 'StartsUsing',
        netRegex: { id: '9C00', source: 'Hakutei', capture: false },
        suppressSeconds: 4,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.other();
        },
        outputStrings: {
          tank: {
            en: 'Hakutei Cleave Tankbuster — Mitigate & Face Away',
          },
          other: {
            en: 'Avoid Front of Hakutei (Tank Cleave)',
          },
        },
      },
      {
        id: 'ByakkoUn Overlay The Voice Of Thunder',
        type: 'StartsUsing',
        netRegex: { id: '9C17', source: 'Hakutei', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out of Hakutei Circle AoE',
          },
        },
      },
      {
        id: 'ByakkoUn Overlay Imperial Guard',
        type: 'StartsUsing',
        netRegex: { id: '9C12', source: 'Hakutei', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Wide Hakutei Line Charge',
          },
        },
      },
      {
        id: 'ByakkoUn Overlay Hundredfold Havoc',
        type: 'StartsUsing',
        netRegex: { id: '9C06', source: 'Byakko', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Sweeping Line AoEs — Move Behind / Dodge Sweep',
          },
        },
      },
      {
        id: 'ByakkoUn Overlay Bombogenesis',
        type: 'StartsUsing',
        netRegex: { id: '9C08', source: 'Byakko', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Raidwide + Expanding Puddles — Mitigate & Dodge',
          },
        },
      },
      {
        id: 'ByakkoUn Overlay Storm Pulse Enrage',
        type: 'StartsUsing',
        netRegex: { id: '9C21', source: 'Byakko', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage (Storm Pulse) — Burn Boss!',
          },
        },
      },
    ],
  });
})();
