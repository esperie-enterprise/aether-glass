// Actionable gap-fill overlay for The Weapon's Refrain (Ultimate) (ZoneId: 777)
// Uses mergeWithUpstream: true so ALL upstream triggers, solvers, and timeline remain untouched.
// All ability IDs verified directly from upstream ultima_weapon_ultimate.txt.

(() => {
  Options.Triggers.push({
    id: 'TheWeaponsRefrainUltimate',
    zoneId: ZoneId.TheWeaponsRefrainUltimate ?? 777,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'UWU Garuda Mistral Shriek Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2B54', source: 'Garuda', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate (Mistral Shriek)' },
        },
      },
      {
        id: 'UWU Garuda Friction Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2B48', source: 'Garuda', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Behind Garuda (Friction)' },
        },
      },
      {
        id: 'UWU Ifrit Incinerate Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2B56', source: 'Ifrit', capture: false },
        suppressSeconds: 12,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Frontal Tankbuster Cleave — Mitigate / Invuln (Incinerate)' },
        },
      },
      {
        id: 'UWU Titan Earthen Fury Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2B90', source: 'Titan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Earthen Fury)' },
        },
      },
      {
        id: 'UWU Titan Rock Buster Into Mountain Buster Overlay',
        type: 'Ability',
        netRegex: { id: '2B62', source: 'Titan', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster Cleave Incoming — Mitigate / Avoid Front (Mountain Buster)' },
        },
      },
      {
        id: 'UWU Titan Upheaval Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2B67', source: 'Titan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Under Boss — Knockback (Upheaval)' },
        },
      },
      {
        id: 'UWU Ultima Tank Purge Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2B87', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Tank Purge)' },
        },
      },
      {
        id: 'UWU Ultima Homing Lasers Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2B7B', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster on 2nd Aggro — Mitigate (Homing Lasers)' },
        },
      },
      {
        id: 'UWU Ultima Aetheric Boom Overlay',
        type: 'StartsUsing',
        netRegex: { id: '2B88', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Knockback -> Pop Orbs (Aetheric Boom)' },
        },
      },
      {
        id: 'UWU Ultima Enrage Sequence Overlay',
        type: 'Ability',
        netRegex: { id: '2B8C', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage Sequence — Burn Boss!' },
        },
      },
    ],
  });
})();
