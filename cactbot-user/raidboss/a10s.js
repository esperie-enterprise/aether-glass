// Supplemental strategy triggers for Alexander - The Breath of the Creator (Savage) (A10S, ZoneId: 585)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a10s.ts and a10s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheBreathOfTheCreatorSavage',
    zoneId: ZoneId.AlexanderTheBreathOfTheCreatorSavage ?? 585,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'A10S Gobsway Rumblerocks',
        type: 'Ability',
        netRegex: { id: '1AA0', source: 'Lamebrix Strikebocks', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'A10S Discharge',
        type: 'Ability',
        netRegex: { id: '1AA7', source: 'Lamebrix Strikebocks', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Discharge — Dodge Arena Trap AoEs!' },
        },
      },
      {
        id: 'A10S Frostbite',
        type: 'Ability',
        netRegex: { id: '1A8E', source: 'Lamebrix Strikebocks', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frostbite — Dodge Frost Laser Trap!' },
        },
      },
      {
        id: 'A10S Gobswish Spraymops',
        type: 'Ability',
        netRegex: { id: '1AA3', source: 'Lameprix Strikedocks', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clone Cleave (Gobswish Spraymops) — Stay Behind/Beside Clone!' },
        },
      },
      {
        id: 'A10S Illuminati Hand Cannon',
        type: 'Ability',
        netRegex: { id: '1AA8', source: 'Lamebrix Strikebocks', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Illuminati Hand Cannon — Dodge Line AoE!' },
        },
      },
      {
        id: 'A10S Steam Roller',
        type: 'Ability',
        netRegex: { id: '1A95', source: 'Gobpress R-VI', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Steam Roller — Burn Gobpress R-VI & Mitigate Crush!' },
        },
      },
    ],
  });
})();
