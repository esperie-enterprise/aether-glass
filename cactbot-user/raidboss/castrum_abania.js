// Supplemental strategy triggers for Castrum Abania (ZoneId: 1145)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream castrum_abania.ts and castrum_abania.txt.

(() => {
  Options.Triggers.push({
    id: 'CastrumAbania',
    zoneId: ZoneId.CastrumAbania ?? 1145,
    mergeWithUpstream: true,
    triggers: [
      // ---------------------- Magna Roader -----------------------
      {
        id: 'Castrum Abania Magna Roader Magitek Fire II',
        type: 'StartsUsing',
        netRegex: { id: '1F15', source: 'Magna Roader', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Ground Fire Circle' },
        },
      },

      // ------------------- Subject Number XXIV -------------------
      {
        id: 'Castrum Abania Subject Triflame',
        type: 'StartsUsing',
        netRegex: { id: '82B7', source: 'Subject Number XXIV', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Triflame Cone AoEs!' },
        },
      },
      {
        id: 'Castrum Abania Subject Ice Grid',
        type: 'StartsUsing',
        netRegex: { id: '82B4', source: 'Subject Number XXIV', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand in Safe Square Between Ice Grid Lines!' },
        },
      },
      {
        id: 'Castrum Abania Subject System Error',
        type: 'Ability',
        netRegex: { id: '82B3', source: 'Subject Number XXIV', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Elemental Phase Ending — Next Element Incoming' },
        },
      },

      // ------------------------- Inferno -------------------------
      {
        id: 'Castrum Abania Inferno Rahu Blaster',
        type: 'StartsUsing',
        netRegex: { id: ['1F29', '208E', '208F'], source: 'Inferno', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Boss Front Line (Rahu Blaster)!' },
        },
      },
      {
        id: 'Castrum Abania Inferno Ketu And Rahu',
        type: 'StartsUsing',
        netRegex: { id: '1F25', source: 'Inferno', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ketu & Rahu Combo — Watch Floor Circles, Pinwheels & Markers' },
        },
      },
      {
        id: 'Castrum Abania Inferno Power Up',
        type: 'Ability',
        netRegex: { id: ['2086', '2087'], source: 'Inferno', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Inferno Powering Up — Kill Adds & Watch Stronger AoEs' },
        },
      },
    ],
  });
})();
