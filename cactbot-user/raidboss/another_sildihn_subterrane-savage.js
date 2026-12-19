// Supplemental strategy triggers for Another Sil'dihn Subterrane (Savage) (ZoneId: 1076)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream another_sildihn_subterrane-savage.ts and .txt.

(() => {
  Options.Triggers.push({
    id: 'AnotherSildihnSubterraneSavage',
    zoneId: ZoneId.AnotherSildihnSubterraneSavage ?? 1076,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ASSS Total Wash Enrage',
        type: 'StartsUsing',
        netRegex: { id: '79E1', source: 'Silkie', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Total Wash Enrage — Burn Silkie Now!' },
        },
      },
      {
        id: 'ASSS Wrath of Ruin',
        type: 'StartsUsing',
        netRegex: { id: '77A5', source: 'Gladiator of Sil\'dih', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wrath of Ruin — Watch Silver/Gold Orbs & Prepare for Lasers!' },
        },
      },
      {
        id: 'ASSS Flash of Steel Enrage',
        type: 'StartsUsing',
        netRegex: { id: '77BB', source: 'Gladiator of Sil\'dih', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flash of Steel Enrage — Burn Gladiator Now!' },
        },
      },
      {
        id: 'ASSS Cryptic Portal',
        type: 'StartsUsing',
        netRegex: { id: '7494', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cryptic Portal — Check Teleport Arrow & Face Safe Tile!' },
        },
      },
      {
        id: 'ASSS Blessed Beacon',
        type: 'StartsUsing',
        netRegex: { id: ['76C8', '76C9'], source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blessed Beacon x2 — Dodge Baited Line Lasers!' },
        },
      },
      {
        id: 'ASSS Cast Shadow',
        type: 'StartsUsing',
        netRegex: { id: '76BD', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cast Shadow — Dodge First Cones, Then Step Into Cleared Slice!' },
        },
      },
      {
        id: 'ASSS Pure Fire',
        type: 'StartsUsing',
        netRegex: { id: '76BF', source: 'Shadowcaster Zeless Gah', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pure Fire — Keep Moving Out of Baited Fire Puddles!' },
        },
      },
      {
        id: 'ASSS Show of Strength Enrage',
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
