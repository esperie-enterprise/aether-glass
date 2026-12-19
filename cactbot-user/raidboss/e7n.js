// Actionable gap-fill overlay for Eden's Verse: Iconoclasm (E7N The Idol of Darkness, ZoneId: 904)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e7n.ts and e7n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensVerseIconoclasm',
    zoneId: ZoneId.EdensVerseIconoclasm ?? 904,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E7N Words of Motion Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C2B', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bird Waves — Dodge Lanes & Step Into First Cleared!' },
        },
      },
      {
        id: 'E7N Betwixt Worlds Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4CF8', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Portals Opening — Check Red/Blue Portal Redirects!' },
        },
      },
      {
        id: 'E7N False Twilight Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C59', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circles — Spread Then Stack Incoming' },
        },
      },
      {
        id: 'E7N Stygian Sword Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C55', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        response: Responses.spread(),
      },
      {
        id: 'E7N Silver Sledge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C54', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Together (Silver Sledge)!' },
        },
      },
      {
        id: 'E7N Unjoined Aspect Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C3B', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light/Dark Debuffs Assigned — Soak OPPOSITE Color Waves!' },
        },
      },
      {
        id: 'E7N Words of Night Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C2C', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light/Dark Bird Waves — Get Hit by OPPOSITE Color!' },
        },
      },
      {
        id: 'E7N Black Smoke Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C56', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Dark Puddles / Orbs' },
        },
      },
    ],
  });
})();
