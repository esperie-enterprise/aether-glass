// Actionable gap-fill overlay for Eden's Promise: Anamorphosis (Savage) (E11S, ZoneId: 948)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e11s.ts and e11s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensPromiseAnamorphosisSavage',
    zoneId: ZoneId.EdensPromiseAnamorphosisSavage ?? 948,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E11S Ageless Serpent Overlay',
        type: 'Ability',
        netRegex: { id: '5687', source: 'Demi-Gukumatz', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sky Serpent Active — Watch Clone Positions & Safe Halves' },
        },
      },
      {
        id: 'E11S Resonant Winds Overlay',
        type: 'Ability',
        netRegex: { id: '5689', source: 'Demi-Gukumatz', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shifting Sky Wind AoE — Stay in Safe Quadrant' },
        },
      },
      {
        id: 'E11S Resounding Crack Overlay',
        type: 'Ability',
        netRegex: { id: '5688', source: 'Demi-Gukumatz', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Sundered Sky Serpent Cleave — Move to Safe Side & Mitigate' },
        },
      },
      {
        id: 'E11S Bow Shock Overlay',
        type: 'Ability',
        netRegex: { id: '5685', source: 'Fatebreaker\'s Image', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Lightning Cones (Bow Shock)!' },
        },
      },
      {
        id: 'E11S Prismatic Deception Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5672', source: 'Fatebreaker', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Prismatic Deception — Sweep Edge to Spot Hidden Glowing Clones!' },
        },
      },
      {
        id: 'E11S Blasting Zone Overlay',
        type: 'Ability',
        netRegex: { id: '56A5', source: 'Fatebreaker\'s Image', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clone Lasers Firing — Stay in Safe Lane!' },
        },
      },
      {
        id: 'E11S Burnished Glory Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '5529', source: 'Fatebreaker', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Burnished Glory) — Burn Fatebreaker Immediately!' },
        },
      },
    ],
  });
})();
