// Actionable gap-fill overlay for Cinder Drift (Extreme) (Ruby Weapon EX, ZoneId: 912)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream ruby_weapon-ex.ts and ruby_weapon-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'CinderDriftExtreme',
    zoneId: ZoneId.CinderDriftExtreme ?? 912,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'RubyEx Magitek Bit Overlay',
        type: 'Ability',
        netRegex: { id: '4AD1', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ruby Bits Spawning — Watch Edge Laser Lanes' },
        },
      },
      {
        id: 'RubyEx Flexiclaw Overlay',
        type: 'Ability',
        netRegex: { id: '4A92', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Claws Planted — Move to Safe Wedges Between Claws' },
        },
      },
      {
        id: 'RubyEx Helicoclaw Overlay',
        type: 'Ability',
        netRegex: { id: '4A99', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Claw AoEs + Baited Fire Circles — Spread & Dodge!' },
        },
      },
      {
        id: 'RubyEx Ruby Sphere Overlay',
        type: 'Ability',
        netRegex: { id: '4AC9', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ravensclaw & Liquefaction Sequence Incoming' },
        },
      },
      {
        id: 'RubyEx Ravensflight Overlay',
        type: 'Ability',
        netRegex: { id: '4AA1', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Dashing Across Claw Lanes — Dodge Dive Paths!' },
        },
      },
      {
        id: 'RubyEx Ruby Dynamics Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4B09', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        response: Responses.getUnder('alert'),
      },
      {
        id: 'RubyEx Homing Lasers Overlay',
        type: 'Ability',
        netRegex: { id: '4AD6', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Lasers — Keep Spread Away From Party!' },
        },
      },
      {
        id: 'RubyEx Magitek Charge Overlay',
        type: 'Ability',
        netRegex: { id: '4AD4', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magitek Charge — Move Away From Proximity Impact!' },
        },
      },
      {
        id: 'RubyEx Dalamud Impact Overlay',
        type: 'Ability',
        netRegex: { id: ['4B0B', '4E52'], source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        response: Responses.bigAoe(),
      },
      {
        id: 'RubyEx Meteor Mine Overlay',
        type: 'Ability',
        netRegex: { id: '4E89', source: 'The Ruby Weapon', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteor Mines Spawning — Track Numbered Meteors & Safe Gap' },
        },
      },
    ],
  });
})();
