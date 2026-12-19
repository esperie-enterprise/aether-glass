// Actionable gap-fill overlay for Eden's Verse: Refulgence (Savage) (E8S, ZoneId: 909)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e8s.ts and e8s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensVerseRefulgenceSavage',
    zoneId: ZoneId.EdensVerseRefulgenceSavage ?? 909,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E8S Frigid Stone Overlay',
        type: 'Ability',
        netRegex: { id: '4D9B', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Rocks Dropping — Move Clear of Center & Party' },
        },
      },
      {
        id: 'E8S Heavenly Strike Overlay',
        type: 'Ability',
        netRegex: { id: '4D61', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Knockback (Diamond Frost) — Arm\'s Length or Stand Close!' },
        },
      },
      {
        id: 'E8S Shattered World Overlay',
        type: 'Ability',
        netRegex: { id: '4D74', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E8S Skyfall Overlay',
        type: 'Ability',
        netRegex: { id: '4DAD', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Massive Transition Raidwide (Skyfall) — Heavy Mitigation & Heal!' },
        },
      },
      {
        id: 'E8S Akh Rhai Overlay',
        type: 'Ability',
        netRegex: { id: '4D99', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Akh Rhai Puddles — Move Out Immediately!' },
        },
      },
      {
        id: 'E8S Draconic Strike Overlay',
        type: 'Ability',
        netRegex: { id: '4D62', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Knockback (Icelit Dragonsong) — Arm\'s Length or Stand Close!' },
        },
      },
      {
        id: 'E8S Reflected Frost Armor Overlay',
        type: 'Ability',
        netRegex: { id: '4DC0', source: 'Frozen Mirror', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Reflected Slippery Ice Floor — Aim Your Slide Safely!' },
        },
      },
      {
        id: 'E8S Inescapable Illumination Overlay',
        type: 'Ability',
        netRegex: { id: '4DA3', source: 'Shiva', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
    ],
  });
})();
