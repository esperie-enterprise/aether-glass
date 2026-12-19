// Actionable gap-fill overlay for Eden's Verse: Furor (Savage) (E6S, ZoneId: 907)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e6s.ts and e6s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensVerseFurorSavage',
    zoneId: ZoneId.EdensVerseFurorSavage ?? 907,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E6S Occluded Front Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4BD2', '4E4C'], source: ['Garuda', 'Raktapaksa'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wind Orbs Spawning — Prepare to Bait / Dodge Vortexes' },
        },
      },
      {
        id: 'E6S Storm Of Fury Overlay',
        type: 'Ability',
        netRegex: { id: ['4C01', '4C08'], source: ['Garuda', 'Raktapaksa'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wind Vortex AoEs — Stay Away From Orbs!' },
        },
      },
      {
        id: 'E6S Vacuum Slice Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BF5', source: 'Garuda', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arena-Splitting Line Cleave — Move Off Center Line!' },
        },
      },
      {
        id: 'E6S Irresistible Pull Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BF6', source: 'Garuda', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Draw-In Toward Wind Orbs — Arm\'s Length or Run Out!' },
        },
      },
      {
        id: 'E6S Eruption Overlay',
        type: 'Ability',
        netRegex: { id: '4C17', source: ['Ifrit', 'Raktapaksa'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Baited Eruptions — Move Out of Fire Puddles!' },
        },
      },
      {
        id: 'E6S Call Of The Inferno Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C12', source: ['Ifrit', 'Raktapaksa'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soccer Orbs Spawning — Check Safe Corner for Kick!' },
        },
      },
      {
        id: 'E6S Firestorm Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BF8', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E6S Heat Burst Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C0D', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'E6S Radiant Plume Overlay',
        type: 'Ability',
        netRegex: { id: '4C15', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Giant Fire Plumes (Conflag Strike)!' },
        },
      },
      {
        id: 'E6S Spread Of Fire Overlay',
        type: 'Ability',
        netRegex: { id: '4C18', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Spreading Fire AoEs!' },
        },
      },
      {
        id: 'E6S Conflag Strike Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C1C', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Conflag Strike) — Burn Raktapaksa Immediately!' },
        },
      },
    ],
  });
})();
