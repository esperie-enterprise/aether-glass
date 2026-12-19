// Supplemental strategy triggers for The Minstrel's Ballad: Shinryu's Domain (Shinryu EX, ZoneId: 730)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream shinryu-ex.ts and shinryu-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladShinryusDomain',
    zoneId: ZoneId.TheMinstrelsBalladShinryusDomain ?? 730,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ShinryuEx Ice Storm',
        type: 'Ability',
        netRegex: { id: ['25F1', '2722'], source: 'Left Wing', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'ShinryuEx Akh Rhai',
        type: 'Ability',
        netRegex: { id: '25F5', source: 'Shinryu', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Akh Rhai — Move Out of Baited Light Pillars!' },
        },
      },
      {
        id: 'ShinryuEx Earth Breath',
        type: 'Ability',
        netRegex: { id: '25EC', source: 'Shinryu', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Breath — Dodge Frontal Cone Breaths!' },
        },
      },
      {
        id: 'ShinryuEx Aerial Blast',
        type: 'Ability',
        netRegex: { id: '25FE', source: 'Shinryu', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aerial Blast — Center Knockback + Heavy Raidwide!' },
        },
      },
      {
        id: 'ShinryuEx Touchdown',
        type: 'Ability',
        netRegex: { id: '2613', source: 'Shinryu', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Touchdown — Move to Back Edge for Proximity Landing!' },
        },
      },
      {
        id: 'ShinryuEx Tail Spit',
        type: 'Ability',
        netRegex: { id: '2615', source: 'Shinryu', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 3 — Run Up Shinryu\'s Tail!' },
        },
      },
      {
        id: 'ShinryuEx Shatter',
        type: 'Ability',
        netRegex: { id: '2617', source: 'Shinryu', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shatter — Get Onto Final Platform & Mitigate Raidwide!' },
        },
      },
      {
        id: 'ShinryuEx Atomic Ray',
        type: 'Ability',
        netRegex: { id: '264C', source: 'Shinryu', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Atomic Ray — Stack in Assigned Pairs Away from Others!' },
        },
      },
    ],
  });
})();
