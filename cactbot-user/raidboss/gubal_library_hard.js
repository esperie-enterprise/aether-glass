// Supplemental strategy triggers for The Great Gubal Library (Hard) (ZoneId: 578)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream gubal_library_hard.ts and gubal_library_hard.txt.

(() => {
  Options.Triggers.push({
    id: 'TheGreatGubalLibraryHard',
    zoneId: ZoneId.TheGreatGubalLibraryHard ?? 578,
    mergeWithUpstream: true,
    triggers: [
      // -------------------- Demon of the Tome --------------------
      {
        id: 'Gubal Hard Frightful Roar',
        type: 'StartsUsing',
        netRegex: { id: '193B', source: 'Demon of the Tome', capture: false },
        suppressSeconds: 5,
        response: Responses.getOut(),
      },
      {
        id: 'Gubal Hard Folio',
        type: 'StartsUsing',
        netRegex: { id: '193C', source: 'Demon of the Tome', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Folio — Watch Falling Books & Move to Open Safe Floor!' },
        },
      },
      {
        id: 'Gubal Hard Book Drop',
        type: 'StartsUsing',
        netRegex: { id: '193E', source: 'Top Shelf Tome', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Book Drop — Move Out of Falling Book Zone!' },
        },
      },
      {
        id: 'Gubal Hard Issue',
        type: 'StartsUsing',
        netRegex: { id: '193F', source: 'Middle Shelf Tome', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Issue — Watch Book Rows & Move to Safe Lane!' },
        },
      },
      {
        id: 'Gubal Hard Discontinue',
        type: 'StartsUsing',
        netRegex: { id: '1940', source: 'Middle Shelf Tome', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Discontinue — Dodge Closing Book Slam!' },
        },
      },

      // -------------------------- Strix --------------------------
      {
        id: 'Gubal Hard Check Out',
        type: 'StartsUsing',
        netRegex: { id: '194E', source: 'Strix', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check Out — Note Light (Quake), Dark (Tornado), Green (Imp) Pads!' },
        },
      },
      {
        id: 'Gubal Hard Meteor Impact',
        type: 'StartsUsing',
        netRegex: { id: '195E', source: 'Behemoth Ward', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteor Impact — Drop Boulder Apart for Ecliptic Meteor LoS!' },
        },
      },
    ],
  });
})();
