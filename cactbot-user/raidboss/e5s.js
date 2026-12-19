// Actionable gap-fill overlay for Eden's Verse: Fulmination (Savage) (E5S, ZoneId: 906)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e5s.ts and e5s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensVerseFulminationSavage',
    zoneId: ZoneId.EdensVerseFulminationSavage ?? 906,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E5S Impact Knockback Overlay',
        type: 'Ability',
        netRegex: { id: '4E3B', source: 'Ramuh', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stratospear Knockback — Position Safely or Arm\'s Length!' },
        },
      },
      {
        id: 'E5S Judgment Jolt Overlay',
        type: 'Ability',
        netRegex: { id: ['4BA6', '4BA9'], source: ['Ramuh', 'Will Of Ramuh'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Lightning Spear / Edge Line AoEs!' },
        },
      },
      {
        id: 'E5S Executor Summons Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BBC', source: 'Ramuh', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raiden Add Spawning — Check Surge Protection Orb & Tether' },
        },
      },
      {
        id: 'E5S Shock Blast Overlay',
        type: 'Ability',
        netRegex: { id: '4BBE', source: 'Raiden', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raiden Shock Blast — Keep Surge Protection & Mitigate' },
        },
      },
      {
        id: 'E5S Chaos Strike Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BBB', source: 'Ramuh', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chaos Strike — Targeted Players Cleanse With Lightning AoE!' },
        },
      },
      {
        id: 'E5S Gallop Overlay',
        type: 'Ability',
        netRegex: { id: '4BB3', source: 'Will Of Ixion', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ixion Charging — Stand in Open Lane!' },
        },
      },
      {
        id: 'E5S Thunderstorm Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4BBF', source: 'Ramuh', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Thunderstorm — Dodge Lightning Circles & Grab 1 Orb!' },
        },
      },
      {
        id: 'E5S Volt Strike Overlay',
        type: 'Ability',
        netRegex: { id: '4BC3', source: 'Ramuh', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Sequential Lightning Floor Tiles (Volt Strike)!' },
        },
      },
    ],
  });
})();
