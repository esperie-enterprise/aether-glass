// Supplemental strategy triggers for The Minstrel's Ballad: Tsukuyomi's Pain (Tsukuyomi EX, ZoneId: 779)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream tsukuyomi-ex.ts and tsukuyomi-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladTsukuyomisPain',
    zoneId: ZoneId.TheMinstrelsBalladTsukuyomisPain ?? 779,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'TsukuyomiEx Nightbloom',
        type: 'StartsUsing',
        netRegex: { id: '2BC7', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nightbloom — Add Phase Transition Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'TsukuyomiEx Concentrativity',
        type: 'Ability',
        netRegex: { id: '2BC8', source: 'Specter of Zenos', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Concentrativity — Heavy Raidwide, Mitigate & Burn Zenos!' },
        },
      },
      {
        id: 'TsukuyomiEx Unmoving Troika',
        type: 'Ability',
        netRegex: { id: '2CA8', source: 'Specter Of Zenos', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Unmoving Troika — Triple Frontal Cleave, Face Zenos Away!' },
        },
      },
      {
        id: 'TsukuyomiEx Dispersivity',
        type: 'Ability',
        netRegex: { id: '2BCC', source: 'Specter', capture: false },
        suppressSeconds: 6,
        response: Responses.aoe(),
      },
      {
        id: 'TsukuyomiEx Lunar Halo',
        type: 'Ability',
        netRegex: { id: '2BD6', source: 'Moonlight', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lunar Halo — Stand Inside Moonlight Orb Donut!' },
        },
      },
      {
        id: 'TsukuyomiEx Tsuki-No-Kakera',
        type: 'Ability',
        netRegex: { id: '2BD0', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Meteors (Tsuki-no-Kakera) — Place on Smaller Moon Color!' },
        },
      },
      {
        id: 'TsukuyomiEx Lunar Rays',
        type: 'Ability',
        netRegex: { id: '2BD3', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lunar Rays — Dodge Line Beams & Meteor Explosions!' },
        },
      },
      {
        id: 'TsukuyomiEx Antitwilight Perilune',
        type: 'Ability',
        netRegex: { id: ['2BD7', '2BD8'], source: 'Tsukuyomi', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Moon Explosion — Stand on Safe Opposite Moon Color & Mitigate!' },
        },
      },
      {
        id: 'TsukuyomiEx Zashiki-Asobi',
        type: 'Ability',
        netRegex: { id: '2BC5', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dancing Fans — Stand at Last Fan, Then Step Into Center!' },
        },
      },
      {
        id: 'TsukuyomiEx Lunacy Enrage',
        type: 'StartsUsing',
        netRegex: { id: '2BE0', source: 'Tsukuyomi', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lunacy Enrage — Burn Tsukuyomi Now!' },
        },
      },
    ],
  });
})();
