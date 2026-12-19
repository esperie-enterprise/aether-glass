// Supplemental strategy triggers for Another Sil'dihn Subterrane (Criterion, ZoneId: 1075)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream another_sildihn_subterrane.ts and .txt.

(() => {
  Options.Triggers.push({
    id: 'AnotherSildihnSubterrane',
    zoneId: ZoneId.AnotherSildihnSubterrane ?? 1075,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ASS Total Wash Enrage',
        type: 'StartsUsing',
        netRegex: { id: '79E0', source: 'Silkie', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Total Wash Enrage — Burn Silkie Now!' },
        },
      },
      {
        id: 'ASS Wrath of Ruin',
        type: 'StartsUsing',
        netRegex: { id: '7663', source: 'Gladiator of Sil\'dih', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wrath of Ruin — Watch Silver/Gold Orbs & Prepare for Lasers!' },
        },
      },
      {
        id: 'ASS Flash of Steel Enrage',
        type: 'StartsUsing',
        netRegex: { id: '7679', source: 'Gladiator of Sil\'dih', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flash of Steel Enrage — Burn Gladiator Now!' },
        },
      },
      {
        id: 'ASS Cryptic Portal',
        type: 'StartsUsing',
        netRegex: { id: '7494', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cryptic Portal — Check Teleport Arrow & Face Safe Tile!' },
        },
      },
      {
        id: 'ASS Blessed Beacon',
        type: 'StartsUsing',
        netRegex: { id: ['74B4', '74B5'], source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blessed Beacon x2 — Dodge Baited Line Lasers!' },
        },
      },
      {
        id: 'ASS Cast Shadow',
        type: 'StartsUsing',
        netRegex: { id: '749C', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cast Shadow — Dodge First Cones, Then Step Into Cleared Slice!' },
        },
      },
      {
        id: 'ASS Pure Fire',
        type: 'StartsUsing',
        netRegex: { id: '74A1', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pure Fire — Keep Moving Out of Baited Fire Puddles!' },
        },
      },
      {
        id: 'ASS Show of Strength Enrage',
        type: 'StartsUsing',
        netRegex: { id: '74BF', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Show of Strength Enrage — Burn Shadowcaster Now!' },
        },
      },
    ],
  });
})();
