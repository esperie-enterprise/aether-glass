// Supplemental strategy triggers for Alphascape V3.0 (O11N, ZoneId: 800)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o11n.ts and o11n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlphascapeV30',
    zoneId: ZoneId.AlphascapeV30 ?? 800,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O11N Flamethrower',
        type: 'StartsUsing',
        netRegex: { id: '327D', source: 'Omega', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand Between Radial Flame Cones (Flamethrower)!' },
        },
      },
      {
        id: 'O11N Ballistic Impact',
        type: 'StartsUsing',
        netRegex: { id: '327F', source: 'Omega', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Missile Ground Circles' },
        },
      },
      {
        id: 'O11N Peripheral Synthesis',
        type: 'StartsUsing',
        netRegex: { id: '3270', source: 'Omega', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rocket Punches Spawning — Stack Matching Fists or Dodge Charges!' },
        },
      },
      {
        id: 'O11N Rocket Punch Rush',
        type: 'StartsUsing',
        netRegex: { id: '359C', source: 'Rocket Punch', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Rocket Punch Line Charges!' },
        },
      },
      {
        id: 'O11N Program Loop',
        type: 'StartsUsing',
        netRegex: { id: '3273', source: 'Omega', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Level Checker Add Phase — Burn Fast & Soak Glowing Towers!' },
        },
      },
      {
        id: 'O11N Level Checker Executable',
        type: 'StartsUsing',
        netRegex: { id: '35A8', source: 'Level Checker', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Glowing Towers (1 Player Each) to Clear Looper!' },
        },
      },
      {
        id: 'O11N Level Checker Reset',
        type: 'StartsUsing',
        netRegex: { id: '35AA', source: 'Level Checker', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Center AoE (Reset) => Step In for Reformat!' },
        },
      },
      {
        id: 'O11N Level Checker Reformat',
        type: 'StartsUsing',
        netRegex: { id: '35A9', source: 'Level Checker', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Inside Center Donut Safe Zone (Reformat)!' },
        },
      },
      {
        id: 'O11N Level Checker Force Quit',
        type: 'StartsUsing',
        netRegex: { id: '327A', source: 'Level Checker', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage Cast (Force Quit) — Kill Level Checker Now!' },
        },
      },
    ],
  });
})();
