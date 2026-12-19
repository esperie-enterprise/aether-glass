// Supplemental strategy triggers for The Wreath of Snakes (Seiryu Normal, ZoneId: 824)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream seiryu.ts and seiryu.txt.

(() => {
  Options.Triggers.push({
    id: 'TheWreathOfSnakes',
    zoneId: ZoneId.TheWreathOfSnakes ?? 824,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Seiryu Normal Kuji-Kiri',
        type: 'StartsUsing',
        netRegex: { id: ['37E1', '3806'], source: 'Seiryu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Glowing Red Line AoEs (Kuji-Kiri)!' },
        },
      },
      {
        id: 'Seiryu Normal Summon Shiki Add Phase',
        type: 'Ability',
        netRegex: { id: '37CE', source: 'Seiryu', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Burn Shiki Adds & Aim Tethers Away!' },
        },
      },
      {
        id: 'Seiryu Normal 100-Tonze Swing',
        type: 'StartsUsing',
        netRegex: { id: '3C1E', source: 'Iwa-No-Shiki', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Iwa-No-Shiki Circle (100-Tonze Swing)!' },
        },
      },
      {
        id: 'Seiryu Normal Yama-Kagura',
        type: 'StartsUsing',
        netRegex: { id: '3813', source: 'Ten-No-Shiki', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Ten-No-Shiki Line AoE (Yama-Kagura)!' },
        },
      },
      {
        id: 'Seiryu Normal Strength Of Spirit',
        type: 'StartsUsing',
        netRegex: { id: '37C9', source: 'Seiryu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase Transition Knockback & Raidwide — Mitigate & Heal!' },
        },
      },
      {
        id: 'Seiryu Normal Dragons Wake',
        type: 'Ability',
        netRegex: { id: '3800', source: 'Seiryu', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arena Flooded — Avoid Falling Into Water!' },
        },
      },
      {
        id: 'Seiryu Normal Coursing River',
        type: 'StartsUsing',
        netRegex: { id: '37F5', source: 'Blue Orochi', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Water Snake Knockback — Move Toward Snake or Arm\'s Length!' },
        },
      },
      {
        id: 'Seiryu Normal Force Of Nature',
        type: 'StartsUsing',
        netRegex: { id: '37E9', source: 'Yama-No-Shiki', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Slam Knockback — Stand Just Outside Center Circle (or Arm\'s Length)!' },
        },
      },
    ],
  });
})();
