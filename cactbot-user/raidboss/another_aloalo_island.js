// Supplemental strategy triggers for Another Aloalo Island (Criterion, ZoneId: 1179)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream another_aloalo_island.ts and .txt.

(() => {
  Options.Triggers.push({
    id: 'AnotherAloaloIsland',
    zoneId: ZoneId.AnotherAloaloIsland ?? 1179,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'AAI Ketuduke Fluke Gale',
        type: 'StartsUsing',
        netRegex: { id: '8AB1', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fluke Gale — Watch Wind Gust Directions (1 => 2) & Safe Tiles!' },
        },
      },
      {
        id: 'AAI Ketuduke Blowing Bubbles',
        type: 'StartsUsing',
        netRegex: { id: '8ABD', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blowing Bubbles — Avoid Airy Bubbles & Bait 3x Hydrobomb Puddles!' },
        },
      },
      {
        id: 'AAI Ketuduke Strewn Bubbles',
        type: 'StartsUsing',
        netRegex: { id: '8ABB', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Strewn Bubbles — Find Safe Lane from Moving Bubble Arches!' },
        },
      },
      {
        id: 'AAI Ketuduke Updraft',
        type: 'StartsUsing',
        netRegex: { id: '8AC7', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Updraft — Watch Bubbled Zaratans & Dodge Cone Cleaves!' },
        },
      },
      {
        id: 'AAI Ketuduke Fluke Typhoon',
        type: 'StartsUsing',
        netRegex: { id: '8AAF', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        response: Responses.knockback(),
      },
      {
        id: 'AAI Ketuduke Tidal Roar Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8AD6', source: 'Ketuduke', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tidal Roar Enrage — Burn Ketuduke Now!' },
        },
      },
      {
        id: 'AAI Lala Arcane Array',
        type: 'StartsUsing',
        netRegex: { id: ['8890', '889F'], source: 'Lala', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arcane Array — Track Moving Blue Squares & Dodge Font Lasers!' },
        },
      },
      {
        id: 'AAI Lala Symmetric Surge',
        type: 'StartsUsing',
        netRegex: { id: '88A1', source: 'Lala', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Symmetric Surge — Dodge Golem Lines, Spread, Then Partner Stack!' },
        },
      },
      {
        id: 'AAI Lala Explosive Theorem',
        type: 'StartsUsing',
        netRegex: { id: '88A7', source: 'Lala', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Explosive Theorem — Spread Wide & Dodge Large Puddles!' },
        },
      },
      {
        id: 'AAI Lala Inferno Theorem Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8C25', source: 'Lala', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Inferno Theorem Enrage — Burn Lala Now!' },
        },
      },
      {
        id: 'AAI Statice Ring a Ring o Explosions',
        type: 'StartsUsing',
        netRegex: { id: '895C', source: 'Statice', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring a Ring o\' Explosions — Watch Glowing Bombs & Dodge in Order!' },
        },
      },
      {
        id: 'AAI Statice Faerie Ring',
        type: 'StartsUsing',
        netRegex: { id: '8956', source: 'Surprising Staff', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Faerie Ring — Get Inside a Staff Donut Safe Zone!' },
        },
      },
      {
        id: 'AAI Statice Fire Spread',
        type: 'Ability',
        netRegex: { id: '8952', source: 'Statice', capture: false },
        suppressSeconds: 12,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fire Spread — Rotate With Safe Slice!' },
        },
      },
      {
        id: 'AAI Statice Aero IV Enrage',
        type: 'StartsUsing',
        netRegex: { id: '8C23', source: 'Statice', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Aero IV Enrage — Burn Statice Now!' },
        },
      },
    ],
  });
})();
