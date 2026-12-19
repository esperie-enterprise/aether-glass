// Actionable gap-fill overlay for Eden's Verse: Furor (E6N Garuda & Ifrit, ZoneId: 903)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e6n.ts and e6n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensVerseFuror',
    zoneId: ZoneId.EdensVerseFuror ?? 903,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E6N Thorns Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BDA', source: ['Garuda', 'Raktapaksa'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Tornadoes / Wind Circles' },
        },
      },
      {
        id: 'E6N Vacuum Slice Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BD5', source: 'Garuda', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Line Cleave — Move to Sides & Do Not Cross Line!' },
        },
      },
      {
        id: 'E6N Occluded Front Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BD2', source: 'Garuda', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wind Orbs Spawning — Watch Safe Side Away From Orbs' },
        },
      },
      {
        id: 'E6N Irresistible Pull Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BD6', source: 'Garuda', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Draw-In Incoming — Position Safely Away From Wind Orbs!' },
        },
      },
      {
        id: 'E6N Touchdown Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BE8', source: 'Ifrit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ifrit Landing — Move Away From Center Proximity!' },
        },
      },
      {
        id: 'E6N Eruption Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4BF3', '4BF4'], source: ['Ifrit', 'Raktapaksa'], capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Fire Puddles (Keep Moving!)' },
        },
      },
      {
        id: 'E6N Hot Foot Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BEF', source: 'Ifrit', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ifrit Kicking Fire Orb — Move Away From Orb Path (Under Ifrit Safe)!' },
        },
      },
      {
        id: 'E6N Firestorm Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BD8', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E6N Radiant Plume Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BF2', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Fire Plumes' },
        },
      },
      {
        id: 'E6N Heat Burst Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C1E', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'E6N Conflag Strike Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BEE', source: 'Raktapaksa', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Conflag Strike — Get BEHIND Boss!' },
        },
      },
    ],
  });
})();
