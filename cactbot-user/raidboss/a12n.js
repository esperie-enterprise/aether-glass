// Actionable strategy-augmented triggers & timeline for Alexander - The Soul of the Creator (ZoneId: 583)
// Preserves 100% of upstream a12n.ts Aggravated Assault/Stack tracking and adds full mechanic callouts.
// All ability, headmarker, and tether IDs verified from upstream a12n.ts & a12n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheSoulOfTheCreator',
    zoneId: ZoneId.AlexanderTheSoulOfTheCreator ?? 583,
    overrideTimelineFile: true,
    timelineFile: 'a12n.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'A12N Tank Limit Break',
        regex: /Divine Judgment/,
        beforeSeconds: 5,
        suppressSeconds: 9999,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Limit Break 3 Now!' },
        },
      },
      {
        id: 'A12N Divine Spear',
        regex: /Divine Spear/,
        beforeSeconds: 5,
        response: Responses.tankCleave(),
      },
    ],
    triggers: [
      {
        id: 'A12N Punishing Heat',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '1AE4' },
        response: Responses.tankBuster(),
      },
      {
        id: 'A12N Blazing Scourge',
        type: 'HeadMarker',
        netRegex: { id: '001E' },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },
      {
        id: 'A12N Mega Holy',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '1AE7', capture: false },
        response: Responses.aoe(),
      },
      {
        id: 'A12N Divine Judgment',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander', id: '1AEF', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Divine Judgment — Tank LB3 & Heavy Mitigation!' },
        },
      },
      {
        id: 'A12N Chronofoil',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '19FA', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Time Mechanics Starting — Prepare for Temporal Stasis' },
        },
      },
      {
        id: 'A12N Temporal Stasis',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '1AF0', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Time Stop Soon — Position for Spread or Stack Markers' },
        },
      },
      {
        id: 'A12N Aggravated Assault',
        type: 'HeadMarker',
        netRegex: { id: '0010' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        run: (data) => {
          data.assault = true;
        },
        outputStrings: {
          text: { en: 'Spread Away (Do NOT Stack!)' },
        },
      },
      {
        id: 'A12N Heat And Solidarity',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        delaySeconds: 0.5,
        alertText: (data, matches, output) => {
          if (data.assault)
            return;
          if (data.me === matches.target)
            return output.stackOnYou();
          return output.stackOn({ player: data.party.member(matches.target) });
        },
        run: (data) => {
          delete data.assault;
        },
        outputStrings: {
          stackOnYou: Outputs.stackOnYou,
          stackOn: Outputs.stackOnPlayer,
        },
      },
      {
        id: 'A12N Laser Sacrament',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '1AE5', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Cross Lasers (Sacrament) — Stand Diagonal to Boss!' },
        },
      },
      {
        id: 'A12N Timegate',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '1A03', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4 Players Enter Timegates — Kill Adds Inside!' },
        },
      },
      {
        id: 'A12N Gravitational Anomaly',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '1AEB', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Black Gravity Puddles' },
        },
      },
      {
        id: 'A12N Incinerating Heat',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '1AF3', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Together (Incinerating Heat)' },
        },
      },
      {
        id: 'A12N Summon Alexander',
        type: 'StartsUsing',
        netRegex: { source: 'Alexander Prime', id: '1A0A', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Alexander Summoned — Watch Communion Puddle Tethers' },
        },
      },
      {
        id: 'A12N Communion Tether',
        type: 'Tether',
        netRegex: { source: 'Alexander', id: '0036' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Puddle Tether on YOU — Bait Along Outer Edge!' },
        },
      },
    ],
  });
})();
