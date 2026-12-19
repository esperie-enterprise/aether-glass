// Supplemental strategy triggers for Mount Ordeals (Extreme) (Rubicante EX, ZoneId: 1096)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream rubicante-ex.ts and rubicante-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'MountOrdealsExtreme',
    zoneId: ZoneId.MountOrdealsExtreme ?? 1096,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'RubicanteEx Arch Inferno',
        type: 'StartsUsing',
        netRegex: { id: '7CF9', source: 'Rubicante', capture: false },
        suppressSeconds: 6,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arch Inferno — Stay Out of Center & Follow Rotating Fire!' },
        },
      },
      {
        id: 'RubicanteEx Conflagration',
        type: 'StartsUsing',
        netRegex: { id: '7CFD', source: 'Rubicante', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Conflagration — Dodge Wide Line Laser While Rotating!' },
        },
      },
      {
        id: 'RubicanteEx Ghastly Torch',
        type: 'StartsUsing',
        netRegex: { id: '7D09', source: 'Greater Flamesent', capture: false },
        suppressSeconds: 5,
        response: Responses.bleedAoe(),
      },
      {
        id: 'RubicanteEx Ghastly Flame',
        type: 'StartsUsing',
        netRegex: { id: '7D0D', source: 'Flamesent', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ghastly Flame — Move Out of Baited Fire Puddles!' },
        },
      },
      {
        id: 'RubicanteEx Scalding Fleet',
        type: 'StartsUsing',
        netRegex: { id: ['7D26', '7D27'], source: 'Rubicante Mirage', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Scalding Fleet — Watch Edge Mirages & Dodge Line Dashes!' },
        },
      },
      {
        id: 'RubicanteEx Inferno Enrage',
        type: 'StartsUsing',
        netRegex: { id: '7D2B', source: 'Rubicante', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Inferno Enrage — Burn Rubicante Now!' },
        },
      },
    ],
  });
})();
