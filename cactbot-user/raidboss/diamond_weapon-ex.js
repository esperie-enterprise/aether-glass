// Actionable gap-fill overlay for The Cloud Deck (Extreme) (Diamond Weapon EX, ZoneId: 951)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream diamond_weapon-ex.ts and diamond_weapon-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheCloudDeckExtreme',
    zoneId: ZoneId.TheCloudDeckExtreme ?? 951,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'DiamondEx Auri Cyclone Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5FB9', source: 'The Diamond Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blue/Red Knockback — Angle Safe or Use Arm\'s Length!' },
        },
      },
      {
        id: 'DiamondEx Diamond Shot Overlay',
        type: 'Ability',
        netRegex: { id: '5FC0', source: 'Articulated Bit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bit Lasers Firing — Dodge Beams & Soak Towers' },
        },
      },
      {
        id: 'DiamondEx P2 Vertical Cleave 2 Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5FD0', source: 'The Diamond Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diagonal Knockback Cleave — Angle Safely Toward Corner!' },
        },
      },
      {
        id: 'DiamondEx Flood Ray Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5FEE', source: 'The Diamond Weapon', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Flood Ray) — Burn Diamond Weapon Immediately!' },
        },
      },
    ],
  });
})();
