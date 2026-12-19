// Actionable gap-fill overlay for Eden's Verse: Iconoclasm (Savage) (E7S, ZoneId: 908)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream e7s.ts and e7s.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensVerseIconoclasmSavage',
    zoneId: ZoneId.EdensVerseIconoclasmSavage ?? 908,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'E7S Words Of Motion Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C2B', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Portal Birds Spawning — Track Matching Portal Lanes' },
        },
      },
      {
        id: 'E7S Shockwave Overlay',
        type: 'Ability',
        netRegex: { id: '4C6C', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback From Boss — Stand Close or Use Arm\'s Length!' },
        },
      },
      {
        id: 'E7S Words Of Spite Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C2F', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Portal Birds + Teleport — Align Away With Thee Arrow to Safe Lane' },
        },
      },
      {
        id: 'E7S False Moonlight Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C98', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Dark Puddles — Move to Safe Corner!' },
        },
      },
      {
        id: 'E7S Silver Sword Scourge Overlay',
        type: 'Ability',
        netRegex: { id: ['4C8E', '4C93'], source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Portal Lasers Firing — Watch Bird Lanes & Spread/Stack' },
        },
      },
      {
        id: 'E7S Overwhelming Force Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C73', source: 'Blasphemy', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'E7S Words Of Unity Entrapment Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['4C2D', '4C2E'], source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light/Dark Bird Wave — Take Opposite Color to Your Debuff!' },
        },
      },
      {
        id: 'E7S Stygian Silver Weapons Overlay',
        type: 'Ability',
        netRegex: { id: ['4C8F', '4C90', '4C91'], source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light/Dark Tank & Party Hits — Match Opposite Color Debuff' },
        },
      },
      {
        id: 'E7S Words Of Fervor Overlay',
        type: 'StartsUsing',
        netRegex: { id: '4C7B', source: 'The Idol Of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tornado Phase — Stand by Opposite Color Tornado & Dodge AoEs!' },
        },
      },
    ],
  });
})();
