// Supplemental strategy triggers for The Abyssal Fracture (Extreme) (Zeromus EX, ZoneId: 1169)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream zeromus-ex.ts and zeromus-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheAbyssalFractureExtreme',
    zoneId: ZoneId.TheAbyssalFractureExtreme ?? 1169,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'ZeromusEx Abyssal Echoes',
        type: 'StartsUsing',
        netRegex: { id: '8B42', source: 'Zeromus', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Abyssal Echoes — Dodge Glowing Floor Circles!' },
        },
      },
      {
        id: 'ZeromusEx Prominence Spine',
        type: 'StartsUsing',
        netRegex: { id: '8B63', source: 'Zeromus', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Prominence Spine — Dodge Line AoEs Shooting from Meteor!' },
        },
      },
      {
        id: 'ZeromusEx Void Bio',
        type: 'StartsUsing',
        netRegex: { id: '8B66', source: 'Zeromus', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void Bio — Toxic Bubbles Spawning, Dodge Drifting Orbs!' },
        },
      },
      {
        id: 'ZeromusEx Void Meteor',
        type: 'StartsUsing',
        netRegex: { id: '8B57', source: 'Zeromus', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void Meteor — Move Away from Proximity Comet Landing Spots!' },
        },
      },
      {
        id: 'ZeromusEx Chasmic Nails',
        type: 'StartsUsing',
        netRegex: { id: '8B78', source: 'Zeromus', capture: false },
        suppressSeconds: 6,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chasmic Nails x5 — Watch Sequential Cones & Step Into Cleared Slice!' },
        },
      },
      {
        id: 'ZeromusEx Big Bang Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8C1E', source: 'Zeromus', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Big Bang Enrage — Burn Zeromus Now!' },
        },
      },
    ],
  });
})();
