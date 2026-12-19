// Supplemental strategy triggers for Another Aloalo Island (Savage) (ZoneId: 1180)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream another_aloalo_island-savage.ts and .txt.

(() => {
  Options.Triggers.push({
    id: 'AnotherAloaloIslandSavage',
    zoneId: ZoneId.AnotherAloaloIslandSavage ?? 1180,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'AAIS Ketuduke Fluke Gale',
        type: 'StartsUsing',
        netRegex: { id: '8AB1', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fluke Gale — Watch Wind Gust Directions (1 => 2) & Safe Tiles!' },
        },
      },
      {
        id: 'AAIS Ketuduke Blowing Bubbles',
        type: 'StartsUsing',
        netRegex: { id: '8ABD', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blowing Bubbles — Avoid Airy Bubbles & Bait 3x Hydrobomb Puddles!' },
        },
      },
      {
        id: 'AAIS Ketuduke Strewn Bubbles',
        type: 'StartsUsing',
        netRegex: { id: '8ABB', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Strewn Bubbles — Find Safe Lane from Moving Bubble Arches!' },
        },
      },
      {
        id: 'AAIS Ketuduke Updraft',
        type: 'StartsUsing',
        netRegex: { id: '8AC7', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Updraft — Watch Bubbled Zaratans & Dodge Cone Cleaves!' },
        },
      },
      {
        id: 'AAIS Ketuduke Fluke Typhoon',
        type: 'StartsUsing',
        netRegex: { id: '8AAF', source: 'Ketuduke', capture: false },
        suppressSeconds: 6,
        response: Responses.knockback(),
      },
      {
        id: 'AAIS Lala Arcane Array',
        type: 'StartsUsing',
        netRegex: { id: ['8BE7', '8BF6'], source: 'Lala', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arcane Array — Track Moving Blue Squares & Dodge Font Lasers!' },
        },
      },
      {
        id: 'AAIS Lala Symmetric Surge',
        type: 'StartsUsing',
        netRegex: { id: '8BF8', source: 'Lala', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Symmetric Surge — Dodge Golem Lines, Spread, Then Partner Stack!' },
        },
      },
      {
        id: 'AAIS Lala Explosive Theorem',
        type: 'StartsUsing',
        netRegex: { id: '8BFE', source: 'Lala', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Explosive Theorem — Spread Wide & Dodge Large Puddles!' },
        },
      },
      {
        id: 'AAIS Statice Ring a Ring o Explosions',
        type: 'StartsUsing',
        netRegex: { id: '8979', source: 'Statice', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ring a Ring o\' Explosions — Watch Glowing Bombs & Dodge in Order!' },
        },
      },
      {
        id: 'AAIS Statice Faerie Ring',
        type: 'StartsUsing',
        netRegex: { id: '8973', source: 'Surprising Staff', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Faerie Ring — Get Inside a Staff Donut Safe Zone!' },
        },
      },
      {
        id: 'AAIS Statice Fire Spread',
        type: 'Ability',
        netRegex: { id: '8952', source: 'Statice', capture: false },
        suppressSeconds: 12,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fire Spread — Rotate With Safe Slice!' },
        },
      },
    ],
  });
})();
