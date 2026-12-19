// Actionable strategy-augmented triggers & timeline for Alexander - The Eyes of the Creator (Savage) (ZoneId: 584)
// Preserves 100% of upstream a9s.ts Stockpile/Generator/Alarum/Lava quadrant solvers and augments missing mechanics.
// All ability, headmarker, and tether IDs verified from upstream a9s.ts & a9s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheEyesOfTheCreatorSavage',
    zoneId: ZoneId.AlexanderTheEyesOfTheCreatorSavage ?? 584,
    overrideTimelineFile: true,
    timelineFile: 'a9s.txt',
    initData: () => ({
      stockpileCount: 0,
    }),
    timelineTriggers: [
      {
        id: 'A9S Panzerschreck',
        regex: /Panzerschreck/,
        beforeSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'A9S Power Generator',
        regex: /Power Generator/,
        infoText: (data, _matches, output) => {
          const outputs = {
            1: output.oneEachNWSE(),
            2: output.twoNW(),
            4: output.oneNW(),
            5: output.twoSE(),
            6: output.oneNW(),
            7: output.twoSE(),
            8: output.oneNW(),
          };
          return outputs[data.stockpileCount];
        },
        outputStrings: {
          oneEachNWSE: { en: 'Place Power Generators NW / SE' },
          twoNW: { en: 'Place Both Generators NW' },
          oneNW: { en: 'Place Power Generator NW' },
          twoSE: { en: 'Place Both Generators SE' },
        },
      },
      {
        id: 'A9S Alarum',
        regex: /Alarum/,
        delaySeconds: 1,
        infoText: (data, _matches, output) => {
          const outputs = {
            5: output.southeast(),
            6: output.southwest(),
            7: output.southeast(),
            8: output.southwest(),
          };
          return outputs[data.stockpileCount];
        },
        outputStrings: {
          southeast: { en: 'Kill Alarum SE (Leave Safe Purple Puddle)' },
          southwest: { en: 'Kill Alarum SW (Leave Safe Purple Puddle)' },
        },
      },
      {
        id: 'A9S Bomb Explosion',
        regex: /Explosion/,
        beforeSeconds: 7,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bombs Exploding Soon — Dodge Bomb Quadrants' },
        },
      },
    ],
    triggers: [
      // ------------------------ Faust Z -------------------------
      {
        id: 'A9S Faust Z Kaltstrahl',
        type: 'Ability',
        netRegex: { source: 'Faust Z', id: '1A2B', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Faust Z Tank Cleave (Kaltstrahl) — Stay Out of Front!' },
        },
      },
      {
        id: 'A9S Faust Z Enrage',
        type: 'StartsUsing',
        netRegex: { source: 'Faust Z', id: '1A2D', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Faust Z Enrage — Burn Boss Now!' },
        },
      },

      // --------------------- Refurbisher 0 ----------------------
      {
        id: 'A9S Stockpile Count',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1A38', capture: false },
        run: (data) => data.stockpileCount++,
      },
      {
        id: 'A9S Auto',
        type: 'Ability',
        netRegex: { source: 'Refurbisher 0', id: '1AFE' },
        run: (data, matches) => {
          data.mainTank = matches.target;
        },
      },
      {
        id: 'A9S Right Arm Reassembly',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1A2E', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Right Arm Reassembled — Watch Scrapline Cleaves' },
        },
      },
      {
        id: 'A9S Left Arm Reassembly',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1A2F', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Left Arm Reassembled — Use Alarum Puddle for Double Scrapline' },
        },
      },
      {
        id: 'A9S Heat Shielding Reassembly',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1A30', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage Phase (Heat Shielding) — Burn Boss Now!' },
        },
      },
      {
        id: 'A9S Scrap Punch',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1A39', capture: false },
        suppressSeconds: 4,
        infoText: (data, _matches, output) => {
          if (data.mainTank === data.me)
            return output.tank();
          return output.other();
        },
        outputStrings: {
          tank: { en: 'Scrap Tank Cleave on YOU — Mitigate' },
          other: { en: 'Tank Cleave (Scrap) — Stay Behind Boss' },
        },
      },
      {
        id: 'A9S Scrapline',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1A3C', capture: false },
        alertText: (data, _matches, output) => {
          if (data.mainTank === data.me)
            return;
          return output.getBehind();
        },
        infoText: (data, _matches, output) => {
          if (data.mainTank !== data.me)
            return;
          return output.scraplineOnYou();
        },
        outputStrings: {
          scraplineOnYou: { en: 'Scrapline Tankbuster on YOU — Mitigate' },
          getBehind: { en: 'Get Behind Boss (270° Scrapline Cleave)' },
        },
      },
      {
        id: 'A9S Double Scrapline',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1A3D', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand in Purple Alarum Puddle (360° Double Scrapline)' },
        },
      },
      {
        id: 'A9S Scrap Rock',
        type: 'HeadMarker',
        netRegex: { id: '0017' },
        condition: Conditions.targetIsYou(),
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rock on YOU — Drop Away from Boss & Lava' },
        },
      },
      {
        id: 'A9S Scrap Burst',
        type: 'HeadMarker',
        netRegex: { id: '0017', capture: false },
        delaySeconds: 5,
        suppressSeconds: 1,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hide Fully Behind Rock (Line of Sight)' },
        },
      },
      {
        id: 'A9S Scrap Bomb Stack',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'A9S Spread',
        type: 'HeadMarker',
        netRegex: { id: '000E' },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },
      {
        id: 'A9S Acid Rain',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1C0A', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread — Dodge Acid Rain AoEs' },
        },
      },
      {
        id: 'A9S Full-Metal Faust Panzer Vor',
        type: 'StartsUsing',
        netRegex: { source: 'Full-Metal Faust', id: '1C05', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Full-Metal Faust — Kill in Lava Quadrant!' },
        },
      },
      {
        id: 'A9S Scrap Storm',
        type: 'StartsUsing',
        netRegex: { source: 'Refurbisher 0', id: '1A3B', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Scrap Storm) — Mitigate & Heal!' },
        },
      },
      {
        id: 'A9S Power Generator Add Tether',
        type: 'Tether',
        netRegex: { id: '0011', capture: false },
        suppressSeconds: 30,
        infoText: (data, _matches, output) => {
          const outputs = {
            1: output.northeast(),
            2: output.southeast(),
            4: output.southwest(),
            5: output.northwest(),
            6: output.southwest(),
            7: output.northwest(),
            8: output.southwest(),
          };
          return outputs[data.stockpileCount];
        },
        outputStrings: {
          northeast: { en: 'Drag Revived Adds to NE Lava Quadrant' },
          southeast: { en: 'Drag Revived Adds to SE Lava Quadrant' },
          southwest: { en: 'Drag Revived Adds to SW Lava Quadrant' },
          northwest: { en: 'Drag Revived Adds to NW Lava Quadrant' },
        },
      },
    ],
  });
})();
