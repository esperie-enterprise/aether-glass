// Actionable gap-fill overlay for The Wreath of Snakes (Unreal, ZoneId: 1302)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TheWreathOfSnakesUnreal',
    zoneId: ZoneId.TheWreathOfSnakesUnreal ?? 1302,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'SeiryuUn Overlay Kuji-kiri',
        type: 'StartsUsing',
        netRegex: { id: 'ABD8', source: 'Seiryu', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Grid Lines — Stand in Safe Pocket Between Crosses',
          },
        },
      },
      {
        id: 'SeiryuUn Overlay 100-tonze Swing',
        type: 'StartsUsing',
        netRegex: { id: 'ABE4', source: 'Iwa-no-shiki', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Out of Iwa-no-shiki Circle AoE',
          },
        },
      },
      {
        id: 'SeiryuUn Overlay Kanabo',
        type: 'StartsUsing',
        netRegex: { id: 'ABE5', source: 'Iwa-no-shiki', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Kanabo Tether Cone — Aim Away from Party',
          },
        },
      },
      {
        id: 'SeiryuUn Overlay Yama-kagura',
        type: 'StartsUsing',
        netRegex: { id: 'ABFE', source: 'Ten-no-shiki', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Ten-no-shiki Wide Line AoE',
          },
        },
      },
      {
        id: 'SeiryuUn Overlay Strength of Spirit',
        type: 'StartsUsing',
        netRegex: { id: 'ABC0', source: 'Seiryu', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Heavy Transition Raidwide — Mitigate & Heal',
          },
        },
      },
      {
        id: 'SeiryuUn Overlay Force of Nature',
        type: 'StartsUsing',
        netRegex: { id: 'ABE2', source: 'Yama-no-shiki', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Knockback from Center — Arm\'s Length / Surecast or Move Close',
          },
        },
      },
      {
        id: 'SeiryuUn Overlay Serpent Descending',
        type: 'StartsUsing',
        netRegex: { id: 'ABD5', source: 'Seiryu', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread AoEs — Give Space Around Targets',
          },
        },
      },
      {
        id: 'SeiryuUn Overlay Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'AC03', source: 'Seiryu', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage — Burn Seiryu!',
          },
        },
      },
    ],
  });
})();
