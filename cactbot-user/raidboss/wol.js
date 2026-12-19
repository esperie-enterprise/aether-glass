// Actionable gap-fill overlay for The Seat of Sacrifice (Warrior of Light Normal, ZoneId: 922)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream wol.ts and wol.txt.

(() => {
  Options.Triggers.push({
    id: 'TheSeatOfSacrifice',
    zoneId: ZoneId.TheSeatOfSacrifice ?? 922,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'WOL Solemn Confiteor Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F2A', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait & Dodge Ground Circles' },
        },
      },
      {
        id: 'WOL Shining Wave Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F26', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sword Wave Cleave!' },
        },
      },
      {
        id: 'WOL Cauterize Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F25', source: 'Wyrm Of Light', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wyrm Divebomb — Stay Out of Dragon Lane!' },
        },
      },
      {
        id: 'WOL Ascendance Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5331', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase Transition — Prepare to Mash Active Time Maneuver!' },
        },
      },
      {
        id: 'WOL Specter Of Light Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F37', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spectral Adds Spawning — Watch Edge Mechanics' },
        },
      },
      {
        id: 'WOL Twincast Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F3D', source: 'Spectral Black Mage', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteor Towers Spawning — Soak All 4 Towers!' },
        },
      },
      {
        id: 'WOL Brimstone Earth Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F1E', source: 'Spectral Dark Knight', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Red Puddles — Move Away From Growing Circles' },
        },
      },
      {
        id: 'WOL To The Limit 1 Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F34', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Limit Break 1 (Radiant Braver) — Prepare to Spread Cones' },
        },
      },
      {
        id: 'WOL To The Limit 2 Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F35', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Limit Break 2 (Radiant Desperado) — Prepare for Line Stacks' },
        },
      },
      {
        id: 'WOL To The Limit 3 Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F36', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Limit Break 3 (Radiant Meteor) — Spread Meteors to Corners!' },
        },
      },
      {
        id: 'WOL Spectral Summon Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F3F', source: 'Spectral Summoner', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spectral Egis Spawning — Watch Tethers & Line Breaths' },
        },
      },
      {
        id: 'WOL Perfect Decimation Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4F3E', '4F23'], source: 'Spectral Warrior', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Spectral Warrior Cleaves / Circles!' },
        },
      },
    ],
  });
})();
