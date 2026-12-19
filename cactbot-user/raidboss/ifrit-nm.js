// Actionable strategy-augmented triggers & timeline for The Bowl of Embers (Ifrit Normal, ZoneId: 1045)
// Preserves all upstream ifrit-nm.ts timelineTriggers and adds full network triggers for Infernal Nail,
// Eruption, Radiant Plume, Hellfire, Vulcan Burst, and Incinerate.
// All ability IDs verified from upstream ifrit-nm.ts & ifrit-nm.txt.

(() => {
  Options.Triggers.push({
    id: 'TheBowlOfEmbers',
    zoneId: ZoneId.TheBowlOfEmbers ?? 1045,
    overrideTimelineFile: true,
    timelineFile: 'ifrit-nm.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'IfritNM Inner',
        regex: /Radiant Plume \(inner\)/,
        beforeSeconds: 3.5,
        response: Responses.getOut(),
      },
      {
        id: 'IfritNM Outer',
        regex: /Radiant Plume \(outer\)/,
        beforeSeconds: 3.5,
        response: Responses.getIn(),
      },
      {
        id: 'IfritNM Nail Add',
        regex: /Nail Add/,
        beforeSeconds: 0.5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Switch & Burn Infernal Nail Immediately!' },
        },
      },
    ],
    triggers: [
      {
        id: 'IfritNM Infernal Nail Spawn',
        type: 'AddedCombatant',
        netRegex: { name: 'Infernal Nail', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Infernal Nail Fast — Wipe if Alive at Hellfire!' },
        },
      },
      {
        id: 'IfritNM Eruption',
        type: 'StartsUsing',
        netRegex: { id: '1C7', source: 'Ifrit', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Glowing Ground Circles (Eruption)!' },
        },
      },
      {
        id: 'IfritNM Radiant Plume',
        type: 'StartsUsing',
        netRegex: { id: '1C8', source: 'Ifrit', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Radiant Plume — Move to Safe Ring (Inner Glowing -> Out / Outer -> In)!' },
        },
      },
      {
        id: 'IfritNM Hellfire',
        type: 'StartsUsing',
        netRegex: { id: '1CA', source: 'Ifrit', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Hellfire) — Mitigate & Heal Party!' },
        },
      },
      {
        id: 'IfritNM Vulcan Burst',
        type: 'Ability',
        netRegex: { id: '1C6', source: 'Ifrit', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Point-Blank Knockback (Vulcan Burst) — Reposition' },
        },
      },
      {
        id: 'IfritNM Incinerate',
        type: 'Ability',
        netRegex: { id: '1C5', source: 'Ifrit', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Fire Cleave (Incinerate) — Keep Boss Faced Away' },
        },
      },
    ],
  });
})();
