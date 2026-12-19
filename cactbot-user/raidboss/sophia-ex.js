// Supplemental strategy triggers for Containment Bay P1T6 (Extreme) (Sophia EX, ZoneId: 577)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream sophia-ex.ts and sophia-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'ContainmentBayP1T6Extreme',
    zoneId: ZoneId.ContainmentBayP1T6Extreme ?? 577,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'SophiaEX Cloudy Heavens',
        type: 'Ability',
        netRegex: { id: '19BE', source: 'Sophia', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cloudy Heavens — Add Phase! Kill Second -> Third -> First Demiurge' },
        },
      },
      {
        id: 'SophiaEX Kenoma Stance',
        type: 'Ability',
        netRegex: { id: ['19BB', '19BC'], source: 'The First Demiurge', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kenoma Directional Shield — Attack Unshielded Sides Only!' },
        },
      },
      {
        id: 'SophiaEX Gnostic Spear',
        type: 'Ability',
        netRegex: { id: '19B9', source: 'The Third Demiurge', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gnostic Spear — Dodge Frontal Cone from Third Demiurge!' },
        },
      },
      {
        id: 'SophiaEX Ring Of Pain',
        type: 'Ability',
        netRegex: { id: '19BA', source: 'The Third Demiurge', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring of Pain — Move Out of Expanding Frost Puddle!' },
        },
      },
      {
        id: 'SophiaEX The Scales Of Wisdom',
        type: 'Ability',
        netRegex: { id: ['1981', '1AE1'], source: 'Sophia', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'The Scales of Wisdom — Heavy Transition Raidwide, Mitigate & Heal!' },
        },
      },
    ],
  });
})();
