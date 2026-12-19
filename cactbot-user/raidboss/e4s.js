// Actionable gap-fill overlay for Eden's Gate: Sepulture (Savage) (E4S, ZoneId: 856)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e4s.ts and e4s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensGateSepultureSavage',
    zoneId: ZoneId.EdensGateSepultureSavage ?? 856,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E4S Weight of the Land Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4108', source: 'Titan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Yellow Floor Tiles (Weight of the Land)!' },
        },
      },
      {
        id: 'E4S Bomb Boulders Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4109', source: 'Titan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bomb Boulders Dropping — Track Unbroken Boulder for Seismic Wave' },
        },
      },
      {
        id: 'E4S Seismic Wave Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4110', source: 'Titan', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hide Behind Unbroken Boulder (Line of Sight)!' },
        },
      },
      {
        id: 'E4S Orogenesis Overlay',
        type: 'Ability',
        netRegex: { id: ['4371', '4372'], source: 'Titan', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E4S Tectonic Uplift Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4122', source: 'Titan Maximum', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tiles Raising — Match Orange/Blue Markers & Safe Squares!' },
        },
      },
      {
        id: 'E4S Earthen Fury Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4140', source: 'Titan Maximum', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Earthen Fury) — Burn Titan Maximum Immediately!' },
        },
      },
    ],
  });
})();
