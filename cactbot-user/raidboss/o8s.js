// Supplemental strategy triggers for Sigmascape V4.0 (Savage) (O8S - Kefka / God Kefka, ZoneId: 755)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream o8s.ts and o8s.txt.

(() => {
  Options.Triggers.push({
    id: 'SigmascapeV40Savage',
    zoneId: ZoneId.SigmascapeV40Savage ?? 755,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'O8S Graven Image',
        type: 'Ability',
        netRegex: { id: '28D7', source: 'Kefka', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Graven Image — Watch Statue Eyes & Mechanics!' },
        },
      },
      {
        id: 'O8S Statue Will Tethers',
        type: 'Ability',
        netRegex: { id: ['28DA', '28D9'], source: 'Graven Image', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Statue Tethers — Spread & Aim Tether AoEs Safely!' },
        },
      },
      {
        id: 'O8S Statue Wave Cannon',
        type: 'Ability',
        netRegex: { id: '28DC', source: 'Graven Image', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wave Cannon — Dodge Statue Line Beam!' },
        },
      },
      {
        id: 'O8S Timely Teleport',
        type: 'Ability',
        netRegex: { id: '28D3', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Timely Teleport — Watch Portal Facing for Revolting Ruin!' },
        },
      },
      {
        id: 'O8S Light Of Judgment',
        type: 'Ability',
        netRegex: { id: ['28D8', '28ED', '2A51'], source: 'Kefka', capture: false },
        suppressSeconds: 8,
        response: Responses.bigAoe(),
      },
      {
        id: 'O8S Gravitas Vitrophyre',
        type: 'Ability',
        netRegex: { id: ['28E0', '28E2'], source: 'Graven Image', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gravitas / Vitrophyre — Dodge Statue AoEs & Tethers!' },
        },
      },
      {
        id: 'O8S Aero Assault',
        type: 'Ability',
        netRegex: { id: '28D6', source: 'Kefka', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aero Assault — Center Knockback, Stand Close or Use Knockback Immunity!' },
        },
      },
      {
        id: 'O8S Heartless Angel',
        type: 'StartsUsing',
        netRegex: { id: '28FA', source: 'Kefka', capture: false },
        suppressSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heartless Angel (1 HP) — Healers Top Party Immediately!' },
        },
      },
      {
        id: 'O8S Heartless Archangel',
        type: 'Ability',
        netRegex: { id: '28FB', source: 'Kefka', capture: false },
        suppressSeconds: 8,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heartless Archangel (1 HP + Heal Debuff) — Heavy Healing Now!' },
        },
      },
      {
        id: 'O8S Celestriad',
        type: 'Ability',
        netRegex: { id: '2907', source: 'Kefka', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Celestriad — Fire / Blizzard / Thunder Sequence Incoming!' },
        },
      },
      {
        id: 'O8S Forsaken',
        type: 'StartsUsing',
        netRegex: { id: '28E9', source: 'Kefka', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forsaken — Heavy Raidwide + Major Mechanic Sequence!' },
        },
      },
      {
        id: 'O8S Light Of Consecration Soak',
        type: 'Ability',
        netRegex: { id: '28EA', source: 'Light Of Consecration', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Light Towers!' },
        },
      },
      {
        id: 'O8S Trine',
        type: 'Ability',
        netRegex: { id: '290D', source: 'Kefka', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Trine — Stand on 3rd Triangle, Then Step Into 1st!' },
        },
      },
      {
        id: 'O8S Starstrafe',
        type: 'Ability',
        netRegex: { id: '2902', source: 'Kefka', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Starstrafe — Move to Safe Quadrant Between Cross Lasers!' },
        },
      },
      {
        id: 'O8S All Things Ending Meteor',
        type: 'Ability',
        netRegex: { id: ['28F6', '2905'], source: 'Kefka', capture: false },
        suppressSeconds: 6,
        response: Responses.bigAoe(),
      },
      {
        id: 'O8S Enrage',
        type: 'StartsUsing',
        netRegex: { id: '2A52', source: 'Kefka', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn God Kefka Now!' },
        },
      },
    ],
  });
})();
