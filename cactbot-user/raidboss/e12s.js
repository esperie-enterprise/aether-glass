// Actionable gap-fill overlay for Eden's Promise: Eternity (Savage) (E12S, ZoneId: 949)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e12s.ts and e12s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensPromiseEternitySavage',
    zoneId: ZoneId.EdensPromiseEternitySavage ?? 949,
    mergeWithUpstream: true,
    triggers: [
      // --- Phase 1: Eden's Promise ---
      {
        id: 'E12S Initialize Recall Overlay',
        type: 'StartsUsing',
        netRegex: { id: '588C', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Primal Crystals Spawning — Track Boss Tethers' },
        },
      },
      {
        id: 'E12S Frigid Stone Under Weight Overlay',
        type: 'Ability',
        netRegex: { id: ['589E', '58A6'], source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Junction Spread / Pair Stacks Resolving' },
        },
      },
      {
        id: 'E12S Diamond Dust Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5896', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide + Slippery Ice Floor (Diamond Dust)!' },
        },
      },
      {
        id: 'E12S Ice Floe Overlay',
        type: 'Ability',
        netRegex: { id: '5899', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Baited Ice Circles — Slide to Safe Positions' },
        },
      },
      {
        id: 'E12S Ice Pillar Overlay',
        type: 'Ability',
        netRegex: { id: '589A', source: 'Ice Pillar', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Pillars Spawning — Aim Pillar Tethers Away From Party!' },
        },
      },
      {
        id: 'E12S Pillar Pierce Overlay',
        type: 'Ability',
        netRegex: { id: '4B3F', source: 'Ice Pillar', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Pillar Lasers Firing — Hold Safe Edge' },
        },
      },
      {
        id: 'E12S Earthen Fury Overlay',
        type: 'StartsUsing',
        netRegex: { id: '589F', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E12S Obliteration Laser Overlay',
        type: 'Ability',
        netRegex: { id: '4E36', source: 'Guardian Of Eden', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Stack Laser (Obliteration) — Stack & Mitigate!' },
        },
      },
      {
        id: 'E12S Paradise Lost Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '58BA', source: 'Eden\'s Promise', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Paradise Lost) — Burn Eden\'s Promise Immediately!' },
        },
      },

      // --- Phase 2: Oracle of Darkness ---
      {
        id: 'E12S Hells Judgment Overlay',
        type: 'StartsUsing',
        netRegex: { id: '58EF', source: 'Oracle Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Party HP Reduced to 1 — Heal Up Immediately Before Shockwave Pulsar!' },
        },
      },
      {
        id: 'E12S Apocalypse Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['58E5', '501C', '501D'], source: 'Oracle Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Apocalypse Light Circles — Track Spawn Pattern & Safe Edge!' },
        },
      },
      {
        id: 'E12S Terminal Shockwave Pulsar Overlay',
        type: 'Ability',
        netRegex: { id: '58D5', source: 'Oracle Of Darkness', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E12S Memorys End Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '58E4', source: 'Oracle Of Darkness', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Memory\'s End) — Burn Oracle of Darkness Immediately!' },
        },
      },
    ],
  });
})();
