// Actionable gap-fill overlay for Eden's Promise: Anamorphosis (E11N Fatebreaker, ZoneId: 944)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e11n.ts and e11n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensPromiseAnamorphosis',
    zoneId: ZoneId.EdensPromiseAnamorphosis ?? 944,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E11N Shifting Sky Overlay',
        type: 'StartsUsing',
        netRegex: { id: '563F', source: 'Fatebreaker', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Serpent Intermission — Watch Edge Serpent & Clone Cleaves!' },
        },
      },
      {
        id: 'E11N Ageless Serpent Overlay',
        type: 'Ability',
        netRegex: { id: '564C', source: 'Demi-Gukumatz', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Check Demi-Gukumatz Edge — Prepare to Dodge Half-Room!' },
        },
      },
      {
        id: 'E11N Resounding Crack Overlay',
        type: 'StartsUsing',
        netRegex: { id: '564D', source: 'Demi-Gukumatz', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Serpent Cleave (Move to Safe Half!)' },
        },
      },
      {
        id: 'E11N Prismatic Deception Overlay',
        type: 'StartsUsing',
        netRegex: { id: '563D', source: 'Fatebreaker', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Run Along Outer Edge to Reveal Clones — Dodge Line Lasers!' },
        },
      },
      {
        id: 'E11N Blasting Zone Overlay',
        type: 'StartsUsing',
        netRegex: { id: '563E', source: 'Fatebreaker\'s Image', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Clone Line Lasers (Find Safe Lane!)' },
        },
      },
    ],
  });
})();
