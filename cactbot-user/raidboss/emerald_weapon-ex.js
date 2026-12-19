// Actionable gap-fill overlay for Castrum Marinum (Extreme) (Emerald Weapon EX, ZoneId: 935)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream emerald_weapon-ex.ts and emerald_weapon-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'CastrumMarinumExtreme',
    zoneId: ZoneId.CastrumMarinumExtreme ?? 935,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'EmeraldEx Legio Phantasmatis Overlay',
        type: 'Ability',
        netRegex: { id: '55B4', source: 'The Emerald Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Black Wolf\'s Image Spawning — Watch Airships / Soldiers' },
        },
      },
      {
        id: 'EmeraldEx Mechanized Maneuver Overlay',
        type: 'Ability',
        netRegex: { id: '55BA', source: 'Black Wolf\'s Image', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Reapers & Airships — Find Safe Lane!' },
        },
      },
      {
        id: 'EmeraldEx Heirsbane Overlay',
        type: 'StartsUsing',
        netRegex: { id: '55B9', source: 'Black Wolf\'s Image' },
        suppressSeconds: 5,
        response: Responses.tankBuster(),
      },
      {
        id: 'EmeraldEx Bombs Away Overlay',
        type: 'Ability',
        netRegex: { id: '55BB', source: 'Black Wolf\'s Image', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Bombs Dropping — Run to Safe Corner!' },
        },
      },
      {
        id: 'EmeraldEx Final Formation Overlay',
        type: 'Ability',
        netRegex: { id: '55C1', source: 'Black Wolf\'s Image', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Second Soldier Wave — Burn Glowing Soldier & Stand in Gap!' },
        },
      },
      {
        id: 'EmeraldEx Fatal Fire Overlay',
        type: 'Ability',
        netRegex: { id: '55C2', source: 'Black Wolf\'s Image', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soldiers Firing — Stay Inside Cleared Lane!' },
        },
      },
    ],
  });
})();
