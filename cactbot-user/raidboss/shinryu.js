// Supplemental strategy triggers for The Royal Menagerie (Shinryu Normal, ZoneId: 679)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream shinryu.ts and shinryu.txt.

(() => {
  Options.Triggers.push({
    id: 'TheRoyalMenagerie',
    zoneId: ZoneId.TheRoyalMenagerie ?? 679,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Shinryu Normal Summon Icicle',
        type: 'StartsUsing',
        netRegex: { id: '1F9F', source: 'Left Wing', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Icicles Spawning — Watch Edge & Dodge Line Dashes!' },
        },
      },
      {
        id: 'Shinryu Normal Earth Breath',
        type: 'StartsUsing',
        netRegex: { id: '1F9D', source: 'Shinryu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Breath Cones — Aim Away from Party & Dodge!' },
        },
      },
      {
        id: 'Shinryu Normal Meteor Impact',
        type: 'StartsUsing',
        netRegex: { id: '1F96', source: 'Cocoon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Meteor — Move Away & Burn Dragon Adds!' },
        },
      },
      {
        id: 'Shinryu Normal Protostar',
        type: 'StartsUsing',
        netRegex: { id: '1F95', source: 'Shinryu', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'Shinryu Normal Dark Matter',
        type: 'Ability',
        netRegex: { id: '1F98', source: 'Shinryu', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Active Time Maneuver Soon — Mash Button!' },
        },
      },
      {
        id: 'Shinryu Normal Gyre Charge',
        type: 'StartsUsing',
        netRegex: { id: '1FA8', source: 'Shinryu', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Edge-to-Edge Divebomb Path (Gyre Charge)!' },
        },
      },
    ],
  });
})();
