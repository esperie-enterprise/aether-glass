// Supplemental strategy triggers for Storm's Crown (Extreme) (Barbariccia EX, ZoneId: 1072)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream barbariccia-ex.ts and barbariccia-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'StormsCrownExtreme',
    zoneId: ZoneId.StormsCrownExtreme ?? 1072,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'BarbaricciaEx Raging Storm',
        type: 'StartsUsing',
        netRegex: { id: '7572', source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'BarbaricciaEx Teasing Tangles',
        type: 'StartsUsing',
        netRegex: { id: ['75A9', '75AA'], source: 'Barbariccia', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Teasing Tangles — Tethered Hair Circles, Dodge Inside Your Circle!' },
        },
      },
      {
        id: 'BarbaricciaEx Curling Iron',
        type: 'Ability',
        netRegex: { id: '75B3', source: 'Barbariccia', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Curling Iron — Phase Transition, Prepare for Heavy Raidwide!' },
        },
      },
      {
        id: 'BarbaricciaEx Catabasis',
        type: 'Ability',
        netRegex: { id: '7576', source: 'Barbariccia', capture: false },
        suppressSeconds: 10,
        response: Responses.bigAoe(),
      },
      {
        id: 'BarbaricciaEx Iron Out',
        type: 'Ability',
        netRegex: { id: '7455', source: 'Barbariccia', capture: false },
        suppressSeconds: 10,
        response: Responses.aoe(),
      },
      {
        id: 'BarbaricciaEx Winding Gale',
        type: 'StartsUsing',
        netRegex: { id: '7486', source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Winding Gale — Dodge Curved Spiral Wind AoEs!' },
        },
      },
      {
        id: 'BarbaricciaEx Tornado Chain',
        type: 'StartsUsing',
        netRegex: { id: '758C', source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        response: Responses.getOutThenIn(),
      },
      {
        id: 'BarbaricciaEx Blustery Ruler',
        type: 'StartsUsing',
        netRegex: { id: '7591', source: 'Barbariccia', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blustery Ruler — Watch Wind AoEs & Rapid Dry Blows Quakes!' },
        },
      },
      {
        id: 'BarbaricciaEx Maelstrom Enrage',
        type: 'StartsUsing',
        netRegex: { id: '75BE', source: 'Barbariccia', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Maelstrom Enrage — Burn Barbariccia Now!' },
        },
      },
    ],
  });
})();
