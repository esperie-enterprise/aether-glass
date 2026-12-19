// Supplemental strategy triggers for The Minstrel's Ballad: Hydaelyn's Call (Hydaelyn EX, ZoneId: 996)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream hydaelyn-ex.ts and hydaelyn-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladHydaelynsCall',
    zoneId: ZoneId.TheMinstrelsBalladHydaelynsCall ?? 996,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'HydaelynEx Pure Crystal',
        type: 'StartsUsing',
        netRegex: { id: '65BD', source: 'Hydaelyn', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Destroy Crystals of Light & Echoes!' },
        },
      },
      {
        id: 'HydaelynEx Lightwave',
        type: 'StartsUsing',
        netRegex: { id: ['6693', '6694', '6695'], source: 'Hydaelyn', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lightwaves — Watch Crystal Waves & Stand in Safe Lane!' },
        },
      },
      {
        id: 'HydaelynEx Subparhelion',
        type: 'StartsUsing',
        netRegex: { id: '6C56', source: 'Hydaelyn', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Subparhelion — Dodge Returning Chakram Lines in Order!' },
        },
      },
      {
        id: 'HydaelynEx Radiant Halo Alt',
        type: 'StartsUsing',
        netRegex: { id: '65B4', source: 'Hydaelyn', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'HydaelynEx Heross Radiance Enrage',
        type: 'StartsUsing',
        netRegex: { id: '5FFB', source: 'Hydaelyn', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heros\'s Radiance Enrage — Burn Hydaelyn Now!' },
        },
      },
    ],
  });
})();
