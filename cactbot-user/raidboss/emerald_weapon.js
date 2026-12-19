// Actionable gap-fill overlay for Castrum Marinum (Emerald Weapon Normal, ZoneId: 934)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream emerald_weapon.ts and emerald_weapon.txt.

(() => {
  Options.Triggers.push({
    id: 'CastrumMarinum',
    zoneId: ZoneId.CastrumMarinum ?? 934,
    mergeWithUpstream: true,
    triggers: [
      // ---------------------------- Phase 1 ----------------------------------
      {
        id: 'Emerald Beam Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['552A', '5530'], source: 'The Emerald Weapon', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Emerald Beam — Rotate With Lasers & Dodge In/Out Rings!' },
        },
      },
      {
        id: 'Emerald Split Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['553A', '553B'], source: 'The Emerald Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Splitting — Watch Sidescathe & Center Knockback' },
        },
      },
      {
        id: 'Emerald Bit Storm Overlay',
        type: 'StartsUsing',
        netRegex: { id: '554A', source: 'The Emerald Weapon', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Under Boss (Donut AoE!)' },
        },
      },
      {
        id: 'Emerald Pulse Laser Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['5547', '5548'], source: 'The Emerald Weapon', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sequential Pulse Lasers' },
        },
      },
      {
        id: 'Emerald Bit Plasma Overlay',
        type: 'StartsUsing',
        netRegex: { id: '554F', source: 'Claw Bit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Claw Bit Line Lasers' },
        },
      },
      {
        id: 'Emerald Disruption Field Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5B02', source: 'The Emerald Weapon', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },

      // ---------------------------- Phase 2 ----------------------------------
      {
        id: 'Emerald Tertius Terminus Est Overlay',
        type: 'StartsUsing',
        netRegex: { id: '556B', source: 'The Emerald Weapon', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Giant Swords Dropping — Stand Near 3rd Sword, Step Into 1st Cleared!' },
        },
      },
      {
        id: 'Emerald Legio Phantasmatis Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5559', source: 'The Emerald Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Imperial Soldiers Spawning — Watch Marching Lanes' },
        },
      },
      {
        id: 'Emerald Rank And File Overlay',
        type: 'StartsUsing',
        netRegex: { id: '555A', source: 'Black Wolf\'s Image', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Soldier Lines & Find Safe Lane' },
        },
      },
      {
        id: 'Emerald Threefold Formation Overlay',
        type: 'StartsUsing',
        netRegex: { id: '555D', source: 'Black Wolf\'s Image', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3-Wave Firing Squad — Dodge Into Safe Lane Each Wave!' },
        },
      },
      {
        id: 'Emerald Fire Away Overlay',
        type: 'StartsUsing',
        netRegex: { id: '555E', source: 'Black Wolf\'s Image', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sequential Soldier Line Barrage' },
        },
      },
      {
        id: 'Emerald Heirsbane Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5561', source: 'Black Wolf\'s Image', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heirsbane — Mitigate & Heal Targeted Player' },
        },
      },
    ],
  });
})();
