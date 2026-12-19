// Supplemental triggers for Asphodelos: The Third Circle (Savage) (P3S, ZoneId: 1007)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p3s.txt.

(() => {
  Options.Triggers.push({
    id: 'AsphodelosTheThirdCircleSavage',
    zoneId: ZoneId.AsphodelosTheThirdCircleSavage ?? 1007,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P3S Devouring Brand',
        type: 'StartsUsing',
        netRegex: { id: '66CE', source: 'Phoinix', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Devouring Brand — Cross Arena Split, Pick Quadrant' },
        },
      },
      {
        id: 'P3S Flames of Undeath',
        type: 'Ability',
        netRegex: { id: '66D6', source: 'Phoinix', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'P3S Great Whirlwind Enrage',
        type: 'StartsUsing',
        netRegex: { id: ['66D3', '66D5'], source: 'Sunbird', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Adds Enrage — Kill Sunbirds!' },
        },
      },
      {
        id: 'P3S Fountain of Fire',
        type: 'StartsUsing',
        netRegex: { id: '66E7', source: 'Phoinix', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fountain of Fire — Soak Fountain & Bait Birds' },
        },
      },
      {
        id: 'P3S Flames of Asphodelos',
        type: 'StartsUsing',
        netRegex: { id: '66F1', source: 'Phoinix', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flames of Asphodelos — Dodge 3 Pizza Slices (Step Into First)' },
        },
      },
      {
        id: 'P3S Storms of Asphodelos',
        type: 'StartsUsing',
        netRegex: { id: '66F5', source: 'Phoinix', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Storms of Asphodelos — Tanks Take Fire Tethers, Dodge Tornado Cones' },
        },
      },
      {
        id: 'P3S Darkblaze Twister',
        type: 'StartsUsing',
        netRegex: { id: '66F8', source: 'Phoinix', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Darkblaze Twister — Dark Tornado Knockback Into Fire Donut' },
        },
      },
      {
        id: 'P3S Dark Twister Knockback',
        type: 'StartsUsing',
        netRegex: { id: '66F9', source: 'Darkblaze Twister', capture: false },
        suppressSeconds: 5,
        response: Responses.knockback(),
      },
      {
        id: 'P3S Life\'s Agonies',
        type: 'StartsUsing',
        netRegex: { id: '66EE', source: 'Phoinix', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Life\'s Agonies — Big Raidwide & Heal to Full!' },
        },
      },
      {
        id: 'P3S Final Exaltation Enrage',
        type: 'StartsUsing',
        netRegex: { id: '6C2B', source: 'Phoinix', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
