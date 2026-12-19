// Actionable gap-fill overlay for The Epic of Alexander (Ultimate) (ZoneId: 887)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream the_epic_of_alexander.txt.

(() => {
  Options.Triggers.push({
    id: 'TheEpicOfAlexanderUltimate',
    zoneId: ZoneId.TheEpicOfAlexanderUltimate ?? 887,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'TEA Embolus Spawn Overlay',
        type: 'Ability',
        netRegex: { id: '4829', source: 'Liquid Rage', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Embolus Orb Spawned — Pull Bosses Away' },
        },
      },
      {
        id: 'TEA Cascade Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '49B3', source: 'Living Liquid', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Living Liquid!' },
        },
      },
      {
        id: 'TEA Photon Heal Check Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4836', source: 'Cruise Chaser', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '1 HP Drop — Heal Up (Photon)' },
        },
      },
      {
        id: 'TEA Eternal Darkness Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['483A', '4875'], source: 'Cruise Chaser', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Cruise Chaser!' },
        },
      },
      {
        id: 'TEA J Storm Raidwide Burn Overlay',
        type: 'Ability',
        netRegex: { id: '4876', source: 'Brute Justice', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Continuous Raidwide Burn — Mitigate & Heal (J Storm)' },
        },
      },
      {
        id: 'TEA Temporal Interference Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4896', source: 'Perfect Alexander', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Enrage Sequence — Burn Perfect Alexander!' },
        },
      },
    ],
  });
})();
