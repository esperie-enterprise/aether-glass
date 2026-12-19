// Actionable strategy-augmented triggers & timeline for AAC Cruiserweight M1 Normal (Dancing Green, ZoneId: 1256)
// Preserves all 7 existing upstream triggers + adds 2-snap/4-snap Twist + Swap alerts, Funky Floor checkerboard
// tiles, Ride the Waves, Ensemble Assemble, Arcady Night Fever, Let's Dance!, Let's Pose!, Frogtourage, Moonburn.
// All ability/headmarker/MapEffect IDs verified from upstream r5n.ts and r5n.txt.

(() => {
  const headMarkerData = {
    stackMarker: '013D',
    spread: '0178',
    tankLaser: '01D7',
    danceCountdown: '0259',
  };

  Options.Triggers.push({
    id: 'AacCruiserweightM1',
    zoneId: ZoneId.AacCruiserweightM1 ?? 1256,
    overrideTimelineFile: true,
    timelineFile: 'r5n.txt',
    initData: () => ({
      deepCutTargets: [],
    }),
    triggers: [
      {
        id: 'R5N Do the Hustle West Safe',
        type: 'StartsUsing',
        netRegex: { id: 'A6C9', source: 'Dancing Green', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go West (Half-Room Cleave East!)' },
        },
      },
      {
        id: 'R5N Do the Hustle East Safe',
        type: 'StartsUsing',
        netRegex: { id: 'A6CA', source: 'Dancing Green', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go East (Half-Room Cleave West!)' },
        },
      },
      {
        id: 'R5N 2-snap Twist',
        type: 'StartsUsing',
        netRegex: { id: ['A4D5', 'A6CC', 'A6CD', 'A6D0'], source: 'Dancing Green', capture: false },
        suppressSeconds: 5,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '2-Snap Twist — Safe Side x2 => Then SWAP Opposite!' },
        },
      },
      {
        id: 'R5N 2-snap Twist Swap',
        type: 'Ability',
        netRegex: { id: 'A6D1', source: 'Dancing Green', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'SWAP Sides NOW! (Opposite Cleave)' },
        },
      },
      {
        id: 'R5N 4-snap Twist',
        type: 'StartsUsing',
        netRegex: { id: ['A6DC', 'A6DE', 'A6E1'], source: 'Dancing Green', capture: false },
        suppressSeconds: 5,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4-Snap Twist — Safe Side x4 => Then SWAP Opposite!' },
        },
      },
      {
        id: 'R5N 4-snap Twist Swap',
        type: 'Ability',
        netRegex: { id: 'A6E4', source: 'Dancing Green', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'SWAP Sides NOW! (Opposite Cleave)' },
        },
      },
      {
        // cast is self-targeted on boss
        id: 'R5N Deep Cut',
        type: 'HeadMarker',
        netRegex: { id: headMarkerData.tankLaser, capture: true },
        infoText: (data, matches, output) => {
          data.deepCutTargets.push(matches.target);
          if (data.deepCutTargets.length < 2)
            return;

          if (data.deepCutTargets.includes(data.me))
            return output.cleaveOnYou();
          return output.avoidCleave();
        },
        run: (data) => {
          if (data.deepCutTargets.length >= 2)
            data.deepCutTargets = [];
        },
        outputStrings: {
          cleaveOnYou: Outputs.tankCleaveOnYou,
          avoidCleave: Outputs.avoidTankCleave,
        },
      },
      {
        id: 'R5N Funky Floor',
        type: 'StartsUsing',
        netRegex: { id: 'A6F5', source: 'Dancing Green', capture: false },
        suppressSeconds: 15,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Funky Floor — Stand on Dark (Non-Glowing) Checkerboard Tiles!' },
        },
      },
      {
        id: 'R5N Funky Floor Checkerboard Shift',
        type: 'MapEffect',
        netRegex: { location: '03', flags: ['00020001', '00200010'], capture: true },
        suppressSeconds: 3,
        infoText: (_data, matches, output) =>
          matches.flags === '00020001' ? output.nwDanger() : output.neDanger(),
        outputStrings: {
          nwDanger: { en: 'Checkerboard: NW Tile Dangerous — Step to Safe Dark Tiles' },
          neDanger: { en: 'Checkerboard: NE Tile Dangerous — Step to Safe Dark Tiles' },
        },
      },
      {
        id: 'R5N Full Beat',
        type: 'StartsUsing',
        netRegex: { id: 'A6FF', source: 'Dancing Green', capture: true },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'R5N Disco Infernal',
        type: 'StartsUsing',
        netRegex: { id: 'A6F9', source: 'Dancing Green', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Stand Inside Moving Spotlight When Debuff Ends!' },
        },
      },
      {
        id: 'R5N Celebrate Good Times',
        type: 'StartsUsing',
        netRegex: { id: 'A6C8', source: 'Dancing Green', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Celebrate Good Times) — Mitigate & Heal' },
        },
      },
      {
        id: 'R5N Ride the Waves',
        type: 'StartsUsing',
        netRegex: { id: 'A6F7', source: 'Dancing Green', capture: false },
        suppressSeconds: 10,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ride the Waves — Find Safe Column Between Moving Floor Waves!' },
        },
      },
      {
        id: 'R5N Ensemble Assemble',
        type: 'StartsUsing',
        netRegex: { id: '9A30', source: 'Dancing Green', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frogtourage Lining Up — Watch Their Raised Arms!' },
        },
      },
      {
        id: 'R5N Arcady Night Fever',
        type: 'StartsUsing',
        netRegex: { id: 'A705', source: 'Dancing Green', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Frog Arm Sequence — Dodge Left/Right Half-Room Cleaves!' },
        },
      },
      {
        id: 'R5N Let\'s Dance!',
        type: 'StartsUsing',
        netRegex: { id: 'A714', source: 'Dancing Green', capture: false },
        suppressSeconds: 15,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Let\'s Dance! — Dodge Half-Room Cleaves in Frog Order!' },
        },
      },
      {
        id: 'R5N Let\'s Pose!',
        type: 'StartsUsing',
        netRegex: { id: ['A719', 'A71A'], source: 'Dancing Green', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Let\'s Pose!) — Mitigate & Heal' },
        },
      },
      {
        id: 'R5N Frogtourage',
        type: 'StartsUsing',
        netRegex: { id: 'A704', source: 'Dancing Green', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frogtourage — Watch Edge Frogs & Avoid Their Slide Lanes!' },
        },
      },
      {
        id: 'R5N Moonburn',
        type: 'StartsUsing',
        netRegex: { id: ['A71F', 'A720'], source: 'Dancing Green', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Moonburn — Move Out of Glowing Frog Slide Columns!' },
        },
      },
      {
        id: 'R5N Eighth Beats',
        type: 'StartsUsing',
        netRegex: { id: ['A702', 'A703'], source: 'Dancing Green', capture: false },
        suppressSeconds: 5,
        response: Responses.spread(),
      },
    ],
  });
})();
