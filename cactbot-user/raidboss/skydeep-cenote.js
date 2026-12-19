// Actionable gap-fill overlay for The Skydeep Cenote (ZoneId: 1194)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TheSkydeepCenote',
    zoneId: ZoneId.TheSkydeepCenote ?? 1194,
    mergeWithUpstream: true,
    triggers: [
      // ------------------------ Feather Ray ------------------------
      {
        id: 'SkydeepCenote Feather Ray Troublesome Tail',
        type: 'StartsUsing',
        netRegex: { id: '8F77', source: 'Feather Ray', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Nuisance Debuff — Prepare to Face Away from Party',
          },
        },
      },
      {
        id: 'SkydeepCenote Feather Ray Worrisome Wave',
        type: 'StartsUsing',
        netRegex: { id: '8F78', source: 'Feather Ray', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Boss Frontal Cone',
          },
        },
      },
      {
        id: 'SkydeepCenote Feather Ray Hydro Ring',
        type: 'StartsUsing',
        netRegex: { id: '8F7D', source: 'Feather Ray', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Get Inside Center Ring (Donut AoE)',
          },
        },
      },

      // ------------------------- Firearms --------------------------
      {
        id: 'SkydeepCenote Firearms Thunderlight Flurry',
        type: 'StartsUsing',
        netRegex: { id: '8E62', source: 'Firearms', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Spread Out (Thunderlight Flurry)',
          },
        },
      },

      // ------------------------- Maulskull -------------------------
      {
        id: 'SkydeepCenote Maulskull Wrought Fire',
        type: 'StartsUsing',
        netRegex: { id: ['98D1', '98D2'], source: 'Maulskull' },
        suppressSeconds: 5,
        alertText: (data, matches, output) => {
          if (matches.target === data.me)
            return output.busterOnYou();
          if (matches.target && matches.target !== matches.source)
            return output.busterOnTarget({ player: data.party.member(matches.target) });
          return output.busterGeneric();
        },
        outputStrings: {
          busterOnYou: {
            en: 'AoE Tank Buster on YOU — Mitigate & Move Away',
          },
          busterOnTarget: {
            en: 'AoE Tank Buster on ${player} — Stay Away',
          },
          busterGeneric: {
            en: 'AoE Tank Buster — Mitigate & Stay Away from Tank',
          },
        },
      },
    ],
  });
})();
