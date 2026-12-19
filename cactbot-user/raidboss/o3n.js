// Supplemental strategy triggers for Deltascape V3.0 (O3N, ZoneId: 693)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o3n.ts and o3n.txt.

(() => {
  Options.Triggers.push({
    id: 'DeltascapeV30',
    zoneId: ZoneId.DeltascapeV30 ?? 693,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O3N Spellblade Thunder III',
        type: 'StartsUsing',
        netRegex: { id: '2462', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Boss Front Line (Spellblade Thunder III)!' },
        },
      },
      {
        id: 'O3N Spellblade Blizzard III',
        type: 'StartsUsing',
        netRegex: { id: '2461', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Boss Melee Range (Blizzard III)!' },
        },
      },
      {
        id: 'O3N Spellblade Fire III',
        type: 'StartsUsing',
        netRegex: { id: '2460', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Under Boss (Fire III Donut)!' },
        },
      },
      {
        id: 'O3N Dimensional Wave',
        type: 'StartsUsing',
        netRegex: { id: '2465', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'O3N Place Dark Token',
        type: 'StartsUsing',
        netRegex: { id: '22FC', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soul Reapers Spawning — Watch Reaper Circles & Lines!' },
        },
      },
      {
        id: 'O3N Cross Reaper',
        type: 'StartsUsing',
        netRegex: { id: '246B', source: 'Soul Reaper', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Away from Soul Reaper Circles!' },
        },
      },
      {
        id: 'O3N Gusting Gouge',
        type: 'StartsUsing',
        netRegex: { id: '246C', source: 'Soul Reaper', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Soul Reaper Line AoEs!' },
        },
      },
      {
        id: 'O3N Aetherial Tear',
        type: 'StartsUsing',
        netRegex: { id: '2474', source: 'Halicarnassus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aetherial Tears Spawning — Stay Away from Draw-In Portals!' },
        },
      },
      {
        id: 'O3N Aetherial Pull',
        type: 'StartsUsing',
        netRegex: { id: '2475', source: 'Aetherial Tear', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Run Away from Pulling Tear Portal!' },
        },
      },
    ],
  });
})();
