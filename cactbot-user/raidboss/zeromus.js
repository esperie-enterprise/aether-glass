// Supplemental triggers for The Abyssal Fracture (Zeromus Normal, ZoneId: 1168)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream zeromus.txt.

(() => {
  Options.Triggers.push({
    id: 'TheAbyssalFracture',
    zoneId: ZoneId.TheAbyssalFracture ?? 1168,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Zeromus Prominence Spine',
        type: 'StartsUsing',
        netRegex: { id: '8B16', source: 'Zeromus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line AoEs Shooting from Meteor!' },
        },
      },
      {
        id: 'Zeromus Void Bio',
        type: 'StartsUsing',
        netRegex: { id: '8B17', source: 'Zeromus', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Toxic Bubbles Spawning — Dodge Moving Orbs!' },
        },
      },
      {
        id: 'Zeromus Void Meteor',
        type: 'StartsUsing',
        netRegex: { id: '8B0C', source: 'Zeromus', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity Comets Dropping — Move Away from Impact Spots!' },
        },
      },
      {
        id: 'Zeromus Meteor Impact',
        type: 'StartsUsing',
        netRegex: { id: '8B0B', source: 'Zeromus', capture: false },
        suppressSeconds: 6,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteor Tethers — Stretch Tethers So Meteors Do Not Collide!' },
        },
      },
      {
        id: 'Zeromus Black Hole',
        type: 'StartsUsing',
        netRegex: { id: '8D25', source: 'Zeromus', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Black Hole — Stay Away from Black Hole!' },
        },
      },
      {
        id: 'Zeromus Rend the Rift',
        type: 'StartsUsing',
        netRegex: { id: '8B19', source: 'Zeromus', capture: false },
        response: Responses.bigAoe(),
      },
      {
        id: 'Zeromus Flow of the Abyss',
        type: 'StartsUsing',
        netRegex: { id: '8CF9', source: 'Zeromus', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Glowing Tether Lane (Dimensional Surge)!' },
        },
      },
      {
        id: 'Zeromus Chasmic Nails',
        type: 'StartsUsing',
        netRegex: { id: '8B26', source: 'Zeromus', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '5x Sequential Cones — Watch Order & Step Into Cleared Slice!' },
        },
      },
    ],
  });
})();
