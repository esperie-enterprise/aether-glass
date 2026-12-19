// Actionable gap-fill overlay for The Dancing Plague (Extreme) (Titania EX, ZoneId: 858)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream titania-ex.ts and titania-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheDancingPlagueExtreme',
    zoneId: ZoneId.TheDancingPlagueExtreme ?? 858,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'TitaniaEx Midsummer Nights Dream Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D30', source: 'Titania', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arena Transforming — Heavy Raidwide & Phase Transition' },
        },
      },
      {
        id: 'TitaniaEx Leafstorm Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['3D38', '3D3E'], source: 'Mustardseed', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circles (Leafstorm)' },
        },
      },
      {
        id: 'TitaniaEx Whispering Wind Overlay',
        type: 'StartsUsing',
        netRegex: { id: '40E2', source: 'Mustardseed', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Add Raidwide — Mitigate & Burn Mustardseed!' },
        },
      },
      {
        id: 'TitaniaEx Pucks Rebuke Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D44', source: 'Puck', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Knockback — Stack Close to Puck or Arm\'s Length!' },
        },
      },
      {
        id: 'TitaniaEx Wallop Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D3B', source: 'Spirit of Wood', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Tree Line AoEs Across Arena!' },
        },
      },
      {
        id: 'TitaniaEx War And Pease Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D40', source: 'Peaseblossom', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Giant Peaseblossom Cleave — Stay Out of Front!' },
        },
      },
      {
        id: 'TitaniaEx Pucks Caprice Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3D3A', source: 'Puck', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'TitaniaEx Bright Sabbath Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3DAE', source: 'Titania', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Bright Sabbath) — Burn Titania Immediately!' },
        },
      },
    ],
  });
})();
