// Supplemental strategy triggers for Containment Bay Z1T9 (Unreal) (Zurvan Unreal, ZoneId: 1157)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream zurvan-un.ts and zurvan-un.txt.

(() => {
  Options.Triggers.push({
    id: 'ContainmentBayZ1T9Unreal',
    zoneId: ZoneId.ContainmentBayZ1T9Unreal ?? 1157,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ZurvanUN Flare Star',
        type: 'Ability',
        netRegex: { id: '8557', source: 'Zurvan', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flare Star — Move Out of Baited Circle AoEs!' },
        },
      },
      {
        id: 'ZurvanUN Eidos',
        type: 'Ability',
        netRegex: { id: ['855A', '8560', '8568'], source: 'Zurvan', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Eidos — Phase Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'ZurvanUN Soar',
        type: 'Ability',
        netRegex: { id: '857E', source: 'Zurvan', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soar — Watch Criss-Cross Dive Lanes & Spread to Safe Spots!' },
        },
      },
      {
        id: 'ZurvanUN Ahura Mazda',
        type: 'Ability',
        netRegex: { id: '8569', source: 'Zurvan', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ahura Mazda — Heavy Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'ZurvanUN Flame Halberd Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8592', source: 'Zurvan', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flame Halberd Enrage — Burn Zurvan Now!' },
        },
      },
    ],
  });
})();
