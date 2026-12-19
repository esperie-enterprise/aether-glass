// Actionable gap-fill overlay for The Heroes' Gauntlet (ZoneId: 916)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream heroes_gauntlet.ts and heroes_gauntlet.txt.

(() => {
  Options.Triggers.push({
    id: 'TheHeroesGauntlet',
    zoneId: ZoneId.TheHeroesGauntlet ?? 916,
    mergeWithUpstream: true,
    triggers: [
      // ---------------------- Boss 1: Spectral Thief -------------------------
      {
        id: 'Heroes Gauntlet Chicken Knife Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FD6', source: 'Spectral Thief', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chicken Knives Spawning — Watch Edge Line AoEs' },
        },
      },
      {
        id: 'Heroes Gauntlet Shadowdash Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FD4', source: 'Spectral Thief', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Dashing to Marker — Dodge Dash & Follow-up AoE' },
        },
      },
      {
        id: 'Heroes Gauntlet Cowards Cunning Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FD7', source: 'Chicken Knife', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Chicken Knife Line AoEs!' },
        },
      },

      // ------------------- Boss 2: Spectral Necromancer ----------------------
      {
        id: 'Heroes Gauntlet Absolute Dark II Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F61', source: 'Spectral Necromancer', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wide Frontal Cone — Get Behind Boss!' },
        },
      },
      {
        id: 'Heroes Gauntlet Necromancy Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4F57', '4F58'], source: 'Spectral Necromancer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Zombie Adds Spawning — Kite Tethered Zombies & Kill!' },
        },
      },
      {
        id: 'Heroes Gauntlet Pain Mire Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4FA4', source: 'Spectral Necromancer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Green Poison Puddles' },
        },
      },
      {
        id: 'Heroes Gauntlet Dark Deluge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F5D', source: 'Spectral Necromancer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Ground Circles' },
        },
      },
      {
        id: 'Heroes Gauntlet Necroburst Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4F59', source: 'Spectral Necromancer', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Zombies Exploding — Move Away From Zombie Corpses!' },
        },
      },

      // -------------------- Boss 3: Spectral Berserker -----------------------
      {
        id: 'Heroes Gauntlet Falling Rock Overlay',
        type: 'Ability',
        netRegex: { id: '5205', source: 'Rubble', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Rubble (Keep Craters Clear for Wild Rampage)' },
        },
      },
    ],
  });
})();
