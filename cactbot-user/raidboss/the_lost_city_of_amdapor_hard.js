// Supplemental strategy triggers for The Lost City of Amdapor (Hard) (ZoneId: 519)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream the_lost_city_of_amdapor_hard.ts and .txt.

(() => {
  Options.Triggers.push({
    id: 'TheLostCityOfAmdaporHard',
    zoneId: ZoneId.TheLostCityOfAmdaporHard ?? 519,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------ Achamoth -------------------------
      {
        id: 'LostCityHard Achamoth Psycho Squama',
        type: 'StartsUsing',
        netRegex: { id: '15C6', source: 'Achamoth', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Psycho Squama — Move Out of Frontal Cone (Confusion)!' },
        },
      },
      {
        id: 'LostCityHard Whisper Enthrallment',
        type: 'StartsUsing',
        netRegex: { id: '15C3', source: 'Whisper of Existence', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enthrallment — Kill Whisper Add & Dodge AoE!' },
        },
      },

      // ------------------------- Kuribu --------------------------
      {
        id: 'LostCityHard Kuribu Glory',
        type: 'StartsUsing',
        netRegex: { id: '15E4', source: 'Kuribu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Glory — Get Behind Kuribu (Frontal Cone)!' },
        },
      },
      {
        id: 'LostCityHard Kuribu Transference',
        type: 'Ability',
        netRegex: { id: '15DE', source: 'Kuribu', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Transference — Kuribu Teleporting, Prepare to Stack in Light Circle!' },
        },
      },
      {
        id: 'LostCityHard Kuribu Reverse',
        type: 'Ability',
        netRegex: { id: '15D8', source: 'Kuribu', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Reverse Active — Spells Inverted! Avoid Puddles & Cure IV Proximity!' },
        },
      },
      {
        id: 'LostCityHard Kuribu Decoy',
        type: 'Ability',
        netRegex: { id: ['15E1', '15E2'], source: 'Kuribu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Decoy — Kill Putto Add ASAP (Take Healer Tether if Reversed)!' },
        },
      },
    ],
  });
})();
