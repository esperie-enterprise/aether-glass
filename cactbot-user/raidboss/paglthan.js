// Actionable gap-fill overlay for Paglth'an (ZoneId: 938)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream paglthan.ts and paglthan.txt.

(() => {
  Options.Triggers.push({
    id: 'Paglthan',
    zoneId: ZoneId.Paglthan ?? 938,
    mergeWithUpstream: true,
    triggers: [
      // -------------------------- Boss 1: Amhuluk ----------------------------
      {
        id: 'Paglthan Amhuluk Lightning Bolt Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5C4B', source: 'Amhuluk', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pass Lightning Rod to Lightning Pillars!' },
        },
      },
      {
        id: 'Paglthan Amhuluk Thundercall Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5C50', source: 'Amhuluk', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lightning Orbs at Edge — Avoid Pulsing Edge Circles' },
        },
      },
      {
        id: 'Paglthan Amhuluk Wide Blaster Overlay',
        type: 'StartsUsing',
        netRegex: { id: '60C5', source: 'Amhuluk', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wide Frontal Cone — Go to Sides (Rear Cleave Next!)' },
        },
      },

      // ----------------------- Boss 3: Lunar Bahamut -------------------------
      {
        id: 'Paglthan Bahamut Perigean Breath Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5B59', source: 'Lunar Bahamut', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wide Frontal Cone — Step Out of Boss Front!' },
        },
      },
      {
        id: 'Paglthan Bahamut Megaflare Dive Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5B52', source: 'Lunar Bahamut', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Boss at Edge — Dodge Divebomb Lane!' },
        },
      },
    ],
  });
})();
