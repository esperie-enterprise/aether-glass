// Actionable gap-fill overlay for Eden's Gate: Inundation (Savage) (E3S, ZoneId: 855)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e3s.ts and e3s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensGateInundationSavage',
    zoneId: ZoneId.EdensGateInundationSavage ?? 855,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E3S Maelstrom Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3FFA', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Divebombs Incoming — Watch Edge Dashes & Dodge Water Puddles!' },
        },
      },
      {
        id: 'E3S Backbreaking Wave Overlay',
        type: 'Ability',
        netRegex: { id: '4001', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Backbreaking Wave — Watch Stack & Safe Lane for Temporary Current' },
        },
      },
      {
        id: 'E3S Black Smokers Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4007', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Black Smokers — Tanks Take Outer Orbs, Tethered Bait Center Puddles!' },
        },
      },
      {
        id: 'E3S The Calm Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4009', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Phase (The Calm) — Mitigate Triple Tidal Rage!' },
        },
      },
      {
        id: 'E3S Tidal Rage Final Overlay',
        type: 'StartsUsing',
        netRegex: { id: '400B', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'E3S The Storm Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '400D', source: 'Leviathan', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (The Storm) — Burn Leviathan Immediately!' },
        },
      },
    ],
  });
})();
