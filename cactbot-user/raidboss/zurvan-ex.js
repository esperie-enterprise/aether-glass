// Supplemental strategy triggers for Containment Bay Z1T9 (Extreme) (Zurvan EX, ZoneId: 638)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream zurvan-ex.ts and zurvan-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'ContainmentBayZ1T9Extreme',
    zoneId: ZoneId.ContainmentBayZ1T9Extreme ?? 638,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ZurvanEX Flare Star',
        type: 'Ability',
        netRegex: { id: '1C4E', source: 'Zurvan', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flare Star — Move Out of Baited Circle AoEs!' },
        },
      },
      {
        id: 'ZurvanEX Sarva',
        type: 'Ability',
        netRegex: { id: ['1C51', '1C57', '1C5F'], source: 'Zurvan', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sarva — Phase Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'ZurvanEX Soar',
        type: 'Ability',
        netRegex: { id: '1E09', source: 'Zurvan', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soar — Watch Criss-Cross Dive Lanes & Spread to Safe Spots!' },
        },
      },
      {
        id: 'ZurvanEX Ahura Mazda',
        type: 'Ability',
        netRegex: { id: '1C60', source: 'Zurvan', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ahura Mazda — Heavy Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'ZurvanEX Fire III',
        type: 'Ability',
        netRegex: { id: '1C6F', source: 'Zurvan', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'ZurvanEX Flame Halberd Enrage',
        type: 'StartsUsing',
        netRegex: { id: '1E59', source: 'Zurvan', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flame Halberd Enrage — Burn Zurvan Now!' },
        },
      },
    ],
  });
})();
