// Actionable strategy-augmented triggers & timeline for Hell on Rails (Normal, ZoneId: 1307)
// Preserves 100% of upstream doomtrain.ts geometry solvers (Hail of Thunder, Add Train predictor)
// and replaces cryptic "Up"/"Down" & terse calls with clear, actionable instructions.
// All ability/headmarker/BNpc IDs verified from upstream doomtrain.ts & doomtrain.txt.

(() => {
  const arenas = {
    '1': { x: 100, y: 100 },
    '2': { x: 100, y: 150 },
    '3': { x: 100, y: 200 },
    'add': { x: -400, y: -400 },
    '4': { x: 100, y: 250 },
    '5': { x: 100, y: 300 },
  };

  const normalizeDelta = (a) => {
    const TAU = Math.PI * 2;
    a = (a + Math.PI) % TAU;
    if (a < 0)
      a += TAU;
    return a - Math.PI;
  };

  Options.Triggers.push({
    id: 'HellOnRails',
    zoneId: ZoneId.HellOnRails ?? 1307,
    overrideTimelineFile: true,
    timelineFile: 'doomtrain.txt',
    initData: () => ({
      actorPositions: {},
      addTrainId: '',
      phase: 'car1',
      hailLastPos: 'dirN',
      hailMoveCount: -1,
      hailActorId: '',
      hailNeedMotion: true,
    }),
    triggers: [
      {
        id: 'Doomtrain Phase Tracker 1',
        type: 'StartsUsing',
        netRegex: { id: 'B237', capture: false },
        run: (data) => {
          if (data.phase === 'car1')
            data.phase = 'car2';
          else if (data.phase === 'car2')
            data.phase = 'car3';
          else if (data.phase === 'car3')
            data.phase = 'car4';
        },
      },
      {
        id: 'Doomtrain Phase Tracker Add Phase Start',
        type: 'StartsUsing',
        netRegex: { id: 'B246', capture: false },
        run: (data) => {
          data.phase = 'add';
        },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Burn Aether Spheres & Dodge Train Cleaves!' },
        },
      },
      {
        id: 'Doomtrain Aether Surge',
        type: 'StartsUsing',
        netRegex: { id: 'B24A', source: 'Aether', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Central Aether Cones & Watch Ghost Train Cleave!' },
        },
      },
      {
        id: 'Doomtrain Phase Tracker Add Phase End',
        type: 'Ability',
        netRegex: { id: 'B24C', capture: false },
        suppressSeconds: 1,
        run: (data) => {
          data.phase = 'car4';
        },
      },
      {
        id: 'Doomtrain Phase Tracker Car5',
        type: 'StartsUsing',
        netRegex: { id: 'B253', capture: false },
        run: (data) => {
          data.phase = 'car5';
        },
      },
      {
        id: 'Doomtrain ActorMove Tracker',
        type: 'ActorMove',
        netRegex: { id: '4[0-9A-Fa-f]{7}', capture: true },
        run: (data, matches) => {
          data.actorPositions[matches.id] = {
            x: parseFloat(matches.x),
            y: parseFloat(matches.y),
            heading: parseFloat(matches.heading),
            time: new Date(matches.timestamp).getTime(),
          };
        },
      },
      {
        id: 'Doomtrain ActorSetPos Tracker',
        type: 'ActorSetPos',
        netRegex: { id: '4[0-9A-Fa-f]{7}', capture: true },
        run: (data, matches) => {
          data.actorPositions[matches.id] = {
            x: parseFloat(matches.x),
            y: parseFloat(matches.y),
            heading: parseFloat(matches.heading),
            time: new Date(matches.timestamp).getTime(),
          };
        },
      },
      {
        id: 'Doomtrain AddedCombatant Tracker',
        type: 'AddedCombatant',
        netRegex: { id: '4[0-9A-Fa-f]{7}', capture: true },
        run: (data, matches) => {
          data.actorPositions[matches.id] = {
            x: parseFloat(matches.x),
            y: parseFloat(matches.y),
            heading: parseFloat(matches.heading),
            time: new Date(matches.timestamp).getTime(),
          };
        },
      },
      {
        id: 'Doomtrain Lightning Express',
        type: 'StartsUsing',
        netRegex: { id: 'B232', capture: false },
        durationSeconds: 6.7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Back + Dodge Laser Lanes (Do Not Fall Off Sides!)' },
        },
      },
      {
        id: 'Doomtrain Windpipe',
        type: 'StartsUsing',
        netRegex: { id: 'B239', capture: false },
        durationSeconds: 6.7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Draw-In to Front => Run to Back Immediately (Front Explodes!)' },
        },
      },
      {
        id: 'Doomtrain Tankbuster',
        type: 'HeadMarker',
        netRegex: { id: '0157', capture: true },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Splash Tankbuster on YOU — Move Away from Party & Mitigate' },
        },
      },
      {
        id: 'Doomtrain Turret Side',
        type: 'StartsUsing',
        netRegex: { id: ['B23D'], capture: true },
        suppressSeconds: 1,
        alertText: (_data, matches, output) =>
          output.avoid({
            safeDir: output[parseFloat(matches.x) < arenas[1].x ? 'east' : 'west'](),
            turretDir: output[parseFloat(matches.x) < arenas[1].x ? 'west' : 'east'](),
          }),
        outputStrings: {
          avoid: { en: 'Move ${safeDir} (Avoid ${turretDir} Turret Lasers)' },
          east: Outputs.east,
          west: Outputs.west,
        },
      },
      {
        id: 'Doomtrain Add Actor Finder',
        type: 'ActorMove',
        netRegex: { moveType: '0096' },
        suppressSeconds: 9999,
        run: (data, matches) => {
          data.addTrainId = matches.id;
        },
      },
      {
        id: 'Doomtrain Add Train Direction Predictor',
        type: 'HeadMarker',
        netRegex: { id: '0282', data0: '1[0-9A-F]{7}', capture: true },
        condition: (data, matches) => data.me === data.party?.idToName_?.[matches.data0],
        durationSeconds: 7.6,
        countdownSeconds: 7.6,
        alarmText: (data, matches, output) => {
          const actor = data.actorPositions[data.addTrainId];
          if (actor === undefined)
            return;

          let addCleaveDir = Math.atan2(actor.x - arenas.add.x, actor.y - arenas.add.y);
          const slowMoveBase = 2.022;
          const slowMoveDelta = 0.000367;
          const deltaMs = new Date(matches.timestamp).getTime() - actor.time;
          addCleaveDir -= slowMoveBase + (slowMoveDelta * deltaMs);
          if (addCleaveDir < -Math.PI)
            addCleaveDir += Math.PI * 2;

          const dirNum = Directions.hdgTo16DirNum(addCleaveDir);
          const addTrainDir = dirNum !== undefined
            ? Directions.outputFrom16DirNum(dirNum)
            : 'unknown';

          return output.text({ dir: output[addTrainDir]() });
        },
        outputStrings: {
          ...Directions.outputStrings16Dir,
          text: { en: 'Tank Cleave on YOU from ${dir} — Point Away from Party!' },
        },
      },
      {
        id: 'Doomtrain Derailment Siege',
        type: 'StartsUsing',
        netRegex: { id: 'B250', capture: false },
        durationSeconds: 19.7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Tower x3 => Jump to Next Train Car!' },
        },
      },
      {
        id: 'Doomtrain Headlight',
        type: 'StartsUsing',
        netRegex: { id: 'B244', capture: false },
        durationSeconds: 6.7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'STAY LOW (Ground Level — High Beam)' },
        },
      },
      {
        id: 'Doomtrain Thunderous Breath',
        type: 'StartsUsing',
        netRegex: { id: 'B242', capture: false },
        durationSeconds: 6.7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'GET UP on Elevated Platform (Low Breath)' },
        },
      },
      {
        id: 'Doomtrain Arcane Revelation',
        type: 'StartsUsing',
        netRegex: { id: 'B9A7', capture: false },
        run: (data) => {
          data.hailActorId = 'need';
          data.hailLastPos = 'dirN';
          data.hailMoveCount = 4;
        },
      },
      {
        id: 'Doomtrain Hail of Thunder First',
        type: 'Ability',
        netRegex: { id: 'B258', capture: false },
        durationSeconds: 8,
        suppressSeconds: 9999,
        countdownSeconds: 8,
        alertText: (_data, _matches, output) => output.south(),
        outputStrings: {
          south: { en: 'Safe Side: South / Back (Hail of Thunder)' },
        },
      },
      {
        id: 'Doomtrain Hail of Thunder Move Count Collector',
        type: 'Ability',
        netRegex: { id: ['B258', 'B259', 'B25A'], capture: true },
        run: (data, matches) => {
          let moveCount = 2;
          if (matches.id === 'B259')
            moveCount = 3;
          else if (matches.id === 'B25A')
            moveCount = 4;
          data.hailMoveCount = moveCount;
        },
      },
      {
        id: 'Doomtrain Hail of Thunder Actor Finder',
        type: 'CombatantMemory',
        netRegex: {
          change: 'Add',
          id: '4[0-9A-F]{7}',
          pair: [{ key: 'BNpcID', value: '4A36' }],
          capture: true,
        },
        condition: (data) => data.hailActorId === 'need',
        run: (data, matches) => {
          data.hailActorId = matches.id;
        },
      },
      {
        id: 'Doomtrain Hail of Thunder Reset',
        type: 'StartsUsing',
        netRegex: { id: 'B25B', capture: false },
        delaySeconds: 1,
        run: (data) => {
          data.hailNeedMotion = true;
        },
      },
      {
        id: 'Doomtrain Hail of Thunder Motion Detector',
        type: 'ActorMove',
        netRegex: { capture: true },
        condition: (data, matches) => data.hailActorId === matches.id && data.hailNeedMotion,
        preRun: (data) => {
          data.hailNeedMotion = false;
        },
        durationSeconds: (data) => {
          if (data.hailMoveCount === 2)
            return 7.5;
          if (data.hailMoveCount === 3)
            return 10.5;
          return 13.5;
        },
        suppressSeconds: (data) => {
          if (data.hailMoveCount === 2)
            return 7.5;
          if (data.hailMoveCount === 3)
            return 10.5;
          return 13.5;
        },
        countdownSeconds: (data) => {
          if (data.hailMoveCount === 2)
            return 7.5;
          if (data.hailMoveCount === 3)
            return 10.5;
          return 13.5;
        },
        alertText: (data, _matches, output) => {
          const oldIdx = Directions.outputCardinalDir.indexOf(data.hailLastPos);

          if (data.hailMoveCount === 2) {
            data.hailLastPos = Directions.outputCardinalDir[(oldIdx + 2) % 4] ?? 'unknown';
          } else if (data.hailMoveCount === 3) {
            const actor = data.actorPositions[data.hailActorId];
            if (actor === undefined)
              return;
            const arena = data.phase === 'car4' ? 4 : 5;
            const oldAngle = Math.PI - (oldIdx / 4) * (Math.PI * 2);
            const newAngle = Math.atan2(actor.x - arenas[arena].x, actor.y - arenas[arena].y);
            const delta = normalizeDelta(newAngle - oldAngle);
            if (delta > 0)
              data.hailLastPos = Directions.outputCardinalDir[(oldIdx + 1) % 4] ?? 'unknown';
            else
              data.hailLastPos = Directions.outputCardinalDir[(oldIdx - 1 + 4) % 4] ?? 'unknown';
          }

          const idx = (Directions.outputCardinalDir.indexOf(data.hailLastPos) + 2) % 4;
          const safeKey = Directions.outputCardinalDir[idx] ?? 'unknown';
          return output.safe({ dir: output[safeKey]() });
        },
        outputStrings: {
          dirN: Outputs.front,
          dirE: Outputs.right,
          dirS: Outputs.back,
          dirW: Outputs.left,
          unknown: Outputs.unknown,
          safe: { en: 'Safe Side: ${dir} (Hail of Thunder)' },
        },
      },
      {
        id: 'Doomtrain Shockwave',
        type: 'Ability',
        netRegex: { id: 'B24E', capture: false },
        delaySeconds: 2.7,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Shockwave) — Mitigate' },
        },
      },
      {
        id: 'Doomtrain Unlimited Express',
        type: 'StartsUsing',
        netRegex: { id: 'B237', capture: false },
        delaySeconds: 2.7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Car Transition Raidwide — Heal & Mitigate!' },
        },
      },
      {
        id: 'Doomtrain Battering Arms',
        type: 'StartsUsing',
        netRegex: { id: 'B9A9', capture: false },
        durationSeconds: 9.1,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Tower x3 Together!' },
        },
      },
    ],
  });
})();
