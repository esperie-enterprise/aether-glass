// Actionable gap-fill overlay for Cinder Drift (Ruby Weapon Normal, ZoneId: 897)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream ruby_weapon.ts and ruby_weapon.txt.

(() => {
  Options.Triggers.push({
    id: 'CinderDrift',
    zoneId: ZoneId.CinderDrift ?? 897,
    mergeWithUpstream: true,
    triggers: [
      // ---------------------------- Phase 1 ----------------------------------
      {
        id: 'Ruby Flexiclaw Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4A92', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Claw Fissures Spawning — Watch Ground Cracks' },
        },
      },
      {
        id: 'Ruby Ravensclaw Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4A93', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Curved Claw Lines — Stand in Safe Gaps!' },
        },
      },
      {
        id: 'Ruby Helicoclaw Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4A99', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Spinning Claw Fissures & Fire Circles!' },
        },
      },
      {
        id: 'Ruby Spike Of Flame Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4A94', '4A9A', '4D02'], source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Baited Fire Circles' },
        },
      },
      {
        id: 'Ruby Ravensflight Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4AA1', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Charge Along Arrows — Stay Out of Curved Path!' },
        },
      },

      // ---------------------------- Phase 2 ----------------------------------
      {
        id: 'Ruby Meteor Project Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4AAA', '4AAC'], source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dalamud Descending — Watch Meteors & Arena!' },
        },
      },
      {
        id: 'Ruby Negative Personae Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4ABD', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raven\'s Image Adds Spawning — Tank Grab & Burn!' },
        },
      },
      {
        id: 'Ruby Dalamud Impact Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4AAE', '4E51'], source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'Ruby Magitek Comet Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4AB0', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Comets Dropping — Move Out of Impact (Save Boulder for Cover!)' },
        },
      },
      {
        id: 'Ruby Mark II Magitek Comet Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4AB6', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Catch Falling Comets — Stand Inside Comet Circles!' },
        },
      },
    ],
  });
})();
