// Supplemental strategy triggers for Alexander - The Heart of the Creator (Savage) (A11S, ZoneId: 586)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a11s.ts and a11s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheHeartOfTheCreatorSavage',
    zoneId: ZoneId.AlexanderTheHeartOfTheCreatorSavage ?? 586,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'A11S Eternal Darkness',
        type: 'StartsUsing',
        netRegex: { id: '1A19', source: 'Cruise Chaser', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Eternal Darkness — Heavy Phase Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'A11S Photon',
        type: 'StartsUsing',
        netRegex: { id: '1A73', source: 'Cruise Chaser', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Photon (1 HP Drop) — Healers Top Off Targets Immediately!' },
        },
      },
      {
        id: 'A11S Blassty Blaster',
        type: 'Ability',
        netRegex: { id: '1A69', source: 'Cruise Chaser', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'A11S Perfect Landing',
        type: 'Ability',
        netRegex: { id: '1A6B', source: 'Cruise Chaser', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Perfect Landing — Boss Returning Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'A11S Hawk Blaster',
        type: 'Ability',
        netRegex: { id: '1A6F', source: 'Cruise Chaser', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hawk Blaster — Dodge Optical Sight Explosions!' },
        },
      },
    ],
  });
})();
