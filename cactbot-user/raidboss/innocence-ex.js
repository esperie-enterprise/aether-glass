// Actionable gap-fill overlay for The Crown of the Immaculate (Extreme) (Innocence EX, ZoneId: 848)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream innocence-ex.ts and innocence-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheCrownOfTheImmaculateExtreme',
    zoneId: ZoneId.TheCrownOfTheImmaculateExtreme ?? 848,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'InnoEx Winged Reprobation Overlay',
        type: 'Ability',
        netRegex: { id: '40BD', source: 'Innocence', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Swords Spawning — Watch Rotating / Tethered Sword Lanes' },
        },
      },
      {
        id: 'InnoEx Reprobation Overlay',
        type: 'Ability',
        netRegex: { id: '3ECC', source: 'Innocence', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Swords Firing — Dodge Line Paths!' },
        },
      },
      {
        id: 'InnoEx Scolds Bridle Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3EC8', source: 'Forgiven Shame', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'InnoEx Guiding Light Overlay',
        type: 'StartsUsing',
        netRegex: { id: '3F46', source: 'Innocence', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback From Innocence — Stand Close or Arm\'s Length!' },
        },
      },
      {
        id: 'InnoEx Explosion Overlay',
        type: 'Ability',
        netRegex: { id: '3EF0', source: 'Innocence', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Starbirth Orbs Detonating — Stay in Safe Corner' },
        },
      },
    ],
  });
})();
