// Actionable strategy-augmented triggers & timeline for The Binding Coil of Bahamut - Turn 4 (T4, ZoneId: 244)
// Preserves all 3 upstream t4.ts triggers, adding wave spawn callouts for Clockwork Bugs,
// Clockwork Dreadnaught, Spinner-rook, and Drive Cylinder Emergency Override soft enrage.
// All ability IDs and combatant names verified from upstream t4.ts & t4.txt.

(() => {
  Options.Triggers.push({
    id: 'TheBindingCoilOfBahamutTurn4',
    zoneId: ZoneId.TheBindingCoilOfBahamutTurn4 ?? 244,
    overrideTimelineFile: true,
    timelineFile: 't4.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'T4 Gravity Thrust',
        type: 'StartsUsing',
        netRegex: { source: 'Spinner-Rook', id: '4D4' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Run Through Rook to LOS Gravity Thrust!' },
        },
      },
      {
        id: 'T4 Pox',
        type: 'StartsUsing',
        netRegex: { source: 'Spinner-Rook', id: '4D5' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Run Through Rook to LOS Pox (Max HP Down)!' },
        },
      },
      {
        id: 'T4 Reminder',
        type: 'AddedCombatant',
        netRegex: { name: 'Clockwork Knight', capture: false },
        suppressSeconds: 45,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knights & Soldiers — Physical on Knights, Magic on Soldiers!' },
        },
      },
      {
        id: 'T4 Clockwork Bugs',
        type: 'AddedCombatant',
        netRegex: { name: 'Clockwork Bug', capture: false },
        suppressSeconds: 20,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clockwork Bugs — Gather & AoE (Watch Dreadnaught Feeding)' },
        },
      },
      {
        id: 'T4 Dreadnaught',
        type: 'AddedCombatant',
        netRegex: { name: 'Clockwork Dreadnaught', capture: false },
        suppressSeconds: 20,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clockwork Dreadnaught — Tank Face Away (Cleave) & Burn Fast!' },
        },
      },
      {
        id: 'T4 Spinner-Rook',
        type: 'AddedCombatant',
        netRegex: { name: 'Spinner-rook', capture: false },
        suppressSeconds: 20,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spinner-Rook Spawned — Burn Fast & LOS Gravity Thrust / Pox!' },
        },
      },
      {
        id: 'T4 Emergency Override',
        type: 'Ability',
        netRegex: { id: '4EA', source: 'Drive Cylinder', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soft Enrage (Emergency Override) — Heal Through & Burn Remaining Adds!' },
        },
      },
    ],
  });
})();
