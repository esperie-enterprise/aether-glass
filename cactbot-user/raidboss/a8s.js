// Supplemental strategy triggers for Alexander - The Burden of the Son (Savage) (A8S, ZoneId: 532)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream a8s.ts and a8s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheBurdenOfTheSonSavage',
    zoneId: ZoneId.AlexanderTheBurdenOfTheSonSavage ?? 532,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'A8S Seed Of The Sky',
        type: 'Ability',
        netRegex: { id: '162D', source: 'Onslaughter', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Seed of the Sky — Dodge Falling Circle AoEs!' },
        },
      },
      {
        id: 'A8S Legislation',
        type: 'Ability',
        netRegex: { id: '1631', source: 'Onslaughter', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Legislation — Burn Steam Regulators & Watch Execution Orbs!' },
        },
      },
      {
        id: 'A8S 100-Megatonze Shock',
        type: 'Ability',
        netRegex: { id: '1635', source: 'Onslaughter', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '100-Megatonze Shock — Move Away from Proximity Marker!' },
        },
      },
      {
        id: 'A8S Brawler Attachment',
        type: 'Ability',
        netRegex: { id: '163C', source: 'Brawler', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Attachment — 1 Cannon: Solo, 2 Cannons: Stack, 1 Drill: Far, 2 Drills: Close+Far!' },
        },
      },
      {
        id: 'A8S Brawler Auxiliary Power',
        type: 'Ability',
        netRegex: { id: '164B', source: 'Brawler', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Brawler Orbs — Stun/Heavy Green Orbs & Intercept Away from Boss!' },
        },
      },
      {
        id: 'A8S Ballistic Missile',
        type: 'Ability',
        netRegex: { id: '1650', source: 'Vortexer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ballistic Missile — Dodge Ground Circle AoEs!' },
        },
      },
      {
        id: 'A8S Earth Missile',
        type: 'Ability',
        netRegex: { id: '1651', source: 'Vortexer', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Missile — Move Out of Fire Puddles!' },
        },
      },
      {
        id: 'A8S Apocalyptic Ray',
        type: 'Ability',
        netRegex: { id: '1666', source: 'Brute Justice', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Apocalyptic Ray — Get Behind/Beside Brute Justice!' },
        },
      },
      {
        id: 'A8S J Kick',
        type: 'Ability',
        netRegex: { id: '166D', source: 'Brute Justice', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'A8S Eye Of The Chakram',
        type: 'Ability',
        netRegex: { id: '1654', source: 'Steam Chakram', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Eye of the Chakram — Dodge Edge Chakram Line AoEs!' },
        },
      },
      {
        id: 'A8S Ultra Flash',
        type: 'Ability',
        netRegex: { id: '1656', source: 'Vortexer', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ultra Flash — Hide Behind Ice Pillar!' },
        },
      },
      {
        id: 'A8S Justice',
        type: 'StartsUsing',
        netRegex: { id: '166E', source: 'Brute Justice', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Justice — Heavy Phase Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'A8S Gavel',
        type: 'Ability',
        netRegex: { id: '1670', source: 'Brute Justice', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gavel — Final Judgment Resolution Check!' },
        },
      },
      {
        id: 'A8S J Storm J Wave',
        type: 'Ability',
        netRegex: { id: ['1674', '1675'], source: 'Brute Justice', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'J Storm / J Wave Enrage — Heavy Raidwide Spam, Burn Boss!' },
        },
      },
    ],
  });
})();
