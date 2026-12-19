// Actionable gap-fill overlay for Everkeep (Extreme, ZoneId: 1201)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'EverkeepExtreme',
    zoneId: ZoneId.EverkeepExtreme ?? 1201,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Zoraal Ja Ex Overlay Multidirectional Divide',
        type: 'StartsUsing',
        netRegex: { id: '93A2', source: 'Zoraal Ja', capture: false },
        durationSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Grid Lines — Stand in Safe Pocket Between Crosses',
          },
        },
      },
      {
        id: 'Zoraal Ja Ex Overlay Projection Of Triumph',
        type: 'StartsUsing',
        netRegex: { id: '938A', source: 'Zoraal Ja', capture: false },
        durationSeconds: 7,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Moving Donut/Chariot Lines — Cross Rings, Avoid Circles',
          },
        },
      },
      {
        id: 'Zoraal Ja Ex Overlay Projection Of Turmoil',
        type: 'StartsUsing',
        netRegex: { id: '9A88', source: 'Zoraal Ja', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Moving Stack Line — Cross Together as Party + Dodge Cleave',
          },
        },
      },
      {
        id: 'Zoraal Ja Ex Overlay Actualize Enrage',
        type: 'StartsUsing',
        netRegex: { id: '996A', source: 'Zoraal Ja', capture: false },
        durationSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage — Burn Boss!',
          },
        },
      },
    ],
  });
})();
