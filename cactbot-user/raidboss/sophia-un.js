// Supplemental strategy triggers for Containment Bay P1T6 (Unreal) (Sophia Unreal, ZoneId: 1121)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream sophia-un.ts and sophia-un.txt.

(() => {
  Options.Triggers.push({
    id: 'ContainmentBayP1T6Unreal',
    zoneId: ZoneId.ContainmentBayP1T6Unreal ?? 1121,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'SophiaUN Cloudy Heavens',
        type: 'Ability',
        netRegex: { id: '7DB8', source: 'Sophia', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cloudy Heavens — Add Phase! Kill Second -> Third -> First Demiurge' },
        },
      },
      {
        id: 'SophiaUN Kenoma Stance',
        type: 'Ability',
        netRegex: { id: ['7DB5', '7DB6'], source: 'The First Demiurge', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kenoma Directional Shield — Attack Unshielded Sides Only!' },
        },
      },
      {
        id: 'SophiaUN Gnostic Spear',
        type: 'Ability',
        netRegex: { id: '7DB3', source: 'The Third Demiurge', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gnostic Spear — Dodge Frontal Cone from Third Demiurge!' },
        },
      },
      {
        id: 'SophiaUN Ring Of Pain',
        type: 'Ability',
        netRegex: { id: '7DB4', source: 'The Third Demiurge', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring of Pain — Move Out of Expanding Frost Puddle!' },
        },
      },
      {
        id: 'SophiaUN The Scales Of Wisdom',
        type: 'Ability',
        netRegex: { id: ['7D9C', '7DC6'], source: 'Sophia', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'The Scales of Wisdom — Heavy Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'SophiaUN Enrage',
        type: 'StartsUsing',
        netRegex: { id: '7DC5', source: 'Sophia', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Sophia Now!' },
        },
      },
    ],
  });
})();
