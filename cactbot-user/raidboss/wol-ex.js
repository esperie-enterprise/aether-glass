// Actionable gap-fill overlay for The Seat of Sacrifice (Extreme) (WoL EX, ZoneId: 923)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream wol-ex.ts and wol-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheSeatOfSacrificeExtreme',
    zoneId: ZoneId.TheSeatOfSacrificeExtreme ?? 923,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'WOLEx Sword Of Light Overlay',
        type: 'Ability',
        netRegex: { id: '4F42', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Three Swords — Find Safe Triangular Corner!' },
        },
      },
      {
        id: 'WOLEx Shining Wave Overlay',
        type: 'Ability',
        netRegex: { id: '4F08', source: 'Warrior Of Light', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'WOLEx Cauterize Overlay',
        type: 'Ability',
        netRegex: { id: '4F07', source: 'Wyrm Of Light', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wyrm Dive — Dodge Edge-to-Edge Lane!' },
        },
      },
      {
        id: 'WOLEx Meteor Impact Overlay',
        type: 'Ability',
        netRegex: { id: '5098', source: 'Spectral Black Mage', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Meteor Towers (Add Phase)!' },
        },
      },
    ],
  });
})();
