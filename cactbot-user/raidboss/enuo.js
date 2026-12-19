// Actionable strategy-augmented triggers & timeline for The Unmaking (Normal, ZoneId: 1361)
// Preserves 100% of upstream enuo.ts geometry solvers + enriches callouts with actionable strategy guidance.
// All ability/tether/headmarker/MapEffect IDs verified from upstream enuo.ts & enuo.txt.

(() => {
  const center = { x: 100, y: 100 };

  Options.Triggers.push({
    id: 'TheUnmaking',
    zoneId: ZoneId.TheUnmaking ?? 1361,
    overrideTimelineFile: true,
    timelineFile: 'enuo.txt',
    initData: () => ({
      naughtGrowsPositions: [],
      gazeDir: 'CW',
      flareTargets: [],
    }),
    triggers: [
      {
        id: 'Enuo Meteorain',
        type: 'StartsUsing',
        netRegex: { id: 'C333', source: 'Enuo', capture: false },
        durationSeconds: 4.7,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Mitigate' },
        },
      },
      {
        id: 'Enuo Almagest',
        type: 'StartsUsing',
        netRegex: { id: 'C308', source: 'Enuo', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Almagest) — Mitigate & Heal' },
        },
      },
      {
        id: 'Enuo Lightless World',
        type: 'StartsUsing',
        netRegex: { id: 'C327', source: 'Enuo', capture: false },
        durationSeconds: 8.3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Multi-Hit Raidwide — Mitigate & Shield' },
        },
      },
      {
        id: 'Enuo Naught Wakes',
        type: 'StartsUsing',
        netRegex: { id: 'C309', source: 'Enuo', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void Portal Teleporting — Watch New Edge' },
        },
      },
      {
        id: 'Enuo Naught Grows',
        type: 'StartsUsingExtra',
        netRegex: { id: ['C30D', 'C30E'], capture: true },
        preRun: (data, matches) => {
          const x = parseFloat(matches.x);
          const y = parseFloat(matches.y);
          const dir = (Math.abs(x - center.x) < 1 && Math.abs(y - center.y) < 1)
            ? 'middle'
            : Directions.xyTo8DirOutput(x, y, center.x, center.y);
          data.naughtGrowsPositions.push(dir);
        },
        delaySeconds: 0.5,
        durationSeconds: 6,
        alertText: (data, _matches, output) => {
          if (data.naughtGrowsPositions.length === 0)
            return;

          const pos1 = data.naughtGrowsPositions[0];
          const pos2 = data.naughtGrowsPositions[1];
          data.naughtGrowsPositions = [];

          if (pos1 === undefined)
            return;

          if (pos2 === undefined)
            return output.awayFrom({ dir: output[pos1]() });

          if (pos1 === 'middle' || pos2 === 'middle') {
            const awayFromDir = pos1 === 'middle' ? pos2 : pos1;
            return output.awayFromAndOut({ dir: output[awayFromDir]() });
          }

          const dir1Num = Directions.output8Dir.indexOf(pos1);
          const dir2Num = Directions.output8Dir.indexOf(pos2);

          if ((dir1Num % 4) === (dir2Num % 4)) {
            const safe1Dir = Directions.output8Dir[(dir1Num + 2) % 8];
            const safe2Dir = Directions.output8Dir[(dir2Num + 2) % 8];
            if (safe1Dir === undefined || safe2Dir === undefined)
              return;
            return output.goDirections({
              dir1: output[safe1Dir](),
              dir2: output[safe2Dir](),
            });
          }

          const safeDir8Num = ((dir1Num + 3) % 8) === dir2Num ? dir2Num + 2 : dir1Num + 2;
          const safeDir16Num = ((safeDir8Num * 2) + 1) % 16;
          return output.goDir({
            dir: output[Directions.outputFrom16DirNum(safeDir16Num)](),
          });
        },
        outputStrings: {
          ...Directions.outputStrings8Dir,
          ...Directions.outputStrings16Dir,
          middle: Outputs.middle,
          awayFrom: { en: 'Move Away from ${dir} Portal (Big AoE)' },
          awayFromAndOut: { en: 'Away from ${dir} + Out of Center' },
          goDirections: { en: 'Go ${dir1}/${dir2} + Max Melee (Safe Pocket)' },
          goDir: { en: 'Go ${dir} + Max Melee (Safe Pocket)' },
        },
      },
      {
        id: 'Enuo Gaze of the Void CW',
        type: 'StartsUsing',
        netRegex: { id: 'C31F', source: 'Enuo', capture: false },
        run: (data) => {
          data.gazeDir = 'CW';
        },
      },
      {
        id: 'Enuo Gaze of the Void CCW',
        type: 'StartsUsing',
        netRegex: { id: 'C320', source: 'Enuo', capture: false },
        run: (data) => {
          data.gazeDir = 'CCW';
        },
      },
      {
        id: 'Enuo Gaze of the Void',
        type: 'StartsUsingExtra',
        netRegex: { id: 'C321', capture: true },
        delaySeconds: 0.2,
        durationSeconds: 11.3,
        suppressSeconds: 30,
        alertText: (data, matches, output) => {
          const coneDir = Directions.hdgTo8DirNum(parseFloat(matches.heading));
          let startDir;
          let endDir;
          if (data.gazeDir === 'CW') {
            startDir = ((coneDir + 8) - 1) % 8;
            endDir = (coneDir + 2) % 8;
          } else {
            startDir = (coneDir + 1) % 8;
            endDir = ((coneDir + 8) - 2) % 8;
          }
          return output.text({
            rotation: output[data.gazeDir](),
            dir1: output[Directions.output8Dir[startDir] ?? 'unknown'](),
            dir2: output[Directions.output8Dir[endDir] ?? 'unknown'](),
          });
        },
        outputStrings: {
          ...Directions.outputStrings8Dir,
          CW: Outputs.clockwise,
          CCW: Outputs.counterclockwise,
          text: { en: 'Start ${dir1}, Rotate ${rotation} => ${dir2}' },
        },
      },
      {
        id: 'Enuo Deep Freeze',
        type: 'StartsUsing',
        netRegex: { id: 'C32E', source: 'Enuo', capture: true },
        preRun: (data, matches) => {
          data.flareTargets.push(matches.target);
        },
        delaySeconds: 0.1,
        durationSeconds: 6,
        alertText: (data, _matches, output) => {
          if (data.flareTargets.length < 2)
            return;
          if (data.flareTargets.includes(data.me))
            return output.tankFlareOnYou();
          return output.awayFromFlares();
        },
        run: (data) => {
          data.flareTargets = [];
        },
        outputStrings: {
          tankFlareOnYou: { en: 'Tank Flare on YOU — Split to Opposite Edge!' },
          awayFromFlares: { en: 'Away from Tank Flares (Edge Proximity)' },
        },
      },
      {
        id: 'Enuo Shrouded Holy',
        type: 'StartsUsing',
        netRegex: { id: 'C32F', source: 'Enuo', capture: true },
        durationSeconds: 5,
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'Enuo Dimension Zero Headmarker',
        type: 'HeadMarker',
        netRegex: { id: '02CF', data0: '1[0-9A-F]{7}', capture: true },
        durationSeconds: 7.7,
        alertText: (data, matches, output) => {
          const member = data.party.nameFromId(matches.data0);
          return output.stackMarkerOn({ player: data.party.member(member) });
        },
        outputStrings: {
          stackMarkerOn: { en: '3x Line Stack on ${player}' },
        },
      },
      {
        id: 'Enuo Naught Hunts Tether',
        type: 'Tether',
        netRegex: { id: '0194', capture: true },
        condition: Conditions.targetIsYou(),
        durationSeconds: 13.8,
        countdownSeconds: 13.8,
        alarmText: (_data, _matches, output) => output.chasingPuddle(),
        outputStrings: {
          chasingPuddle: { en: 'Chasing Puddle on YOU — Kite Along Outer Edge!' },
        },
      },
      {
        id: 'Enuo Naught Hunts Another Tether',
        type: 'Tether',
        netRegex: { id: '0195', capture: true },
        condition: Conditions.targetIsYou(),
        durationSeconds: 13.3,
        countdownSeconds: 13.3,
        alarmText: (_data, _matches, output) => output.chasingPuddle(),
        outputStrings: {
          chasingPuddle: { en: 'Chasing Puddle on YOU — Kite Along Outer Edge!' },
        },
      },
      {
        id: 'Enuo Meltdown',
        type: 'StartsUsing',
        netRegex: { id: 'C32A', source: 'Enuo', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait Puddles Together => Spread Out' },
        },
      },
      {
        id: 'Enuo Vacuum',
        type: 'StartsUsing',
        netRegex: { id: 'C316', source: 'Enuo', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void Lines Spawning — Avoid Line Endpoints' },
        },
      },
      {
        id: 'Enuo Silent Torrent',
        type: 'StartsUsingExtra',
        netRegex: { id: 'C317', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.avoid(),
        outputStrings: {
          avoid: { en: 'Avoid Line Ends (Exploding Puddles)' },
        },
      },
      {
        id: 'Enuo Looming Emptiness',
        type: 'StartsUsing',
        netRegex: { id: 'C33D', source: 'Looming Shadow', capture: false },
        alertText: (_data, _matches, output) => output.away(),
        outputStrings: {
          away: { en: 'Move Away from Proximity Marker' },
        },
      },
      {
        id: 'Enuo Add Spawn',
        type: 'NameToggle',
        netRegex: { name: 'Looming Shadow', toggle: '01', capture: false },
        suppressSeconds: 9999,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Adds & Dodge Line Attacks' },
        },
      },
      {
        id: 'Enuo Beacon Spawn',
        type: 'MapEffect',
        netRegex: { flags: '00020001', location: '03', capture: false },
        suppressSeconds: 9999,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Light Beacon Immediately!' },
        },
      },
    ],
  });
})();
