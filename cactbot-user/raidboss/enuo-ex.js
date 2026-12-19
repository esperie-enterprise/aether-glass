// Actionable strategy-augmented triggers & timeline for The Unmaking (Extreme, ZoneId: 1362)
// Preserves 100% of upstream enuo-ex.ts geometry solvers & strategies, fixes missing Deep Freeze move alert,
// and enriches callouts with actionable Extreme raid guidance.
// All ability/tether/headmarker IDs verified from upstream enuo-ex.ts & enuo-ex.txt.

(() => {
  const center = { x: 100, y: 100 };

  const getEmptyAddPhaseData = () => {
    const ret = [];
    for (let i = 0; i < 8; ++i)
      ret[i] = 'empty';
    return ret;
  };

  const adjustDirNum = (pos, by, max) => (pos + max + by) % max;

  Options.Triggers.push({
    id: 'TheUnmakingExtreme',
    zoneId: ZoneId.TheUnmakingExtreme ?? 1362,
    overrideTimelineFile: true,
    timelineFile: 'enuo-ex.txt',
    config: [
      {
        id: 'gazeOrbStrat',
        name: { en: 'Gaze of the Void Strategy' },
        type: 'select',
        options: {
          en: {
            'Tank': 'tank',
            '1 (tank)': '1',
            '2 (healer)': '2',
            '3 (melee)': '3',
            '4 (ranged)': '4',
          },
        },
        default: 'tank',
      },
      {
        id: 'addPhaseStrat',
        name: { en: 'Add Phase Strategy' },
        type: 'select',
        options: {
          en: {
            'None': 'none',
            '1 (NE)': '1',
            '2 (SE)': '2',
            '3 (SW)': '3',
            '4 (NW)': '4',
          },
        },
        default: 'none',
      },
    ],
    initData: () => ({
      gazeDir: 'CW',
      gazeOrbs: [],
      returnToNothingType: 'unknown',
      naughtGrowsPositions: [],
      passageOfNaughtPositions: [],
      passageOfNaughtCounter: 0,
      flareTargets: [],
      actorPositions: {},
      addPhasePositions: getEmptyAddPhaseData(),
      addPhaseConeTargets: [],
    }),
    triggers: [
      {
        id: 'EnuoEx AddedCombatant Tracker',
        type: 'AddedCombatant',
        netRegex: { id: '4[0-9A-Fa-f]{7}', capture: true },
        run: (data, matches) => {
          data.actorPositions[matches.id] = {
            x: parseFloat(matches.x),
            y: parseFloat(matches.y),
          };
        },
      },
      {
        id: 'EnuoEx Meteorain',
        type: 'StartsUsing',
        netRegex: { id: 'C381', source: 'Enuo', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Meteorain) — Mitigate' },
        },
      },
      {
        id: 'EnuoEx Almagest',
        type: 'StartsUsing',
        netRegex: { id: 'C334', source: 'Enuo', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Almagest) — Mitigate & Heal' },
        },
      },
      {
        id: 'EnuoEx Almagest Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'C382', source: 'Enuo', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE CASTING — Burn Boss!' },
        },
      },
      {
        id: 'EnuoEx Lightless World',
        type: 'StartsUsing',
        netRegex: { id: 'C36D', source: 'Enuo', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide (x6) — Shield & Mitigate' },
        },
      },
      {
        id: 'EnuoEx Naught Grows Collector',
        type: 'StartsUsingExtra',
        netRegex: { id: ['C339', 'C33A', 'C33B', 'C33C'], capture: true },
        preRun: (data, matches) => {
          const x = parseFloat(matches.x);
          const y = parseFloat(matches.y);
          const type = ['C339', 'C33B'].includes(matches.id) ? 'aoe' : 'donut';
          const dir = (Math.abs(x - center.x) < 1 && Math.abs(y - center.y) < 1)
            ? 'middle'
            : Directions.xyTo8DirOutput(x, y, center.x, center.y);
          data.naughtGrowsPositions.push({ pos: dir, type: type });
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

          const mech = output[data.returnToNothingType] ? output[data.returnToNothingType]() : '';

          if (pos2 === undefined) {
            if (pos1.type === 'aoe')
              return output.awayFrom({ dir: output[pos1.pos](), mech: mech });
            return output.under({ dir: output[pos1.pos](), mech: mech });
          }

          const middleDir = pos2.pos === 'middle' ? pos2 : pos1;
          const voidDir = pos1.pos === 'middle' ? pos2 : pos1;
          if (middleDir.type === 'donut') {
            return output.underBossAndAway({
              dir: output[voidDir.pos](),
              mech: mech,
            });
          }
          return output.underPortalAndAway({
            dir: output[voidDir.pos](),
            mech: mech,
          });
        },
        outputStrings: {
          ...Directions.outputStrings8Dir,
          middle: Outputs.middle,
          unknown: Outputs.unknown,
          healerStacks: Outputs.healerGroups,
          stack: Outputs.stackMarker,
          awayFrom: { en: 'Away from ${dir} + ${mech}' },
          under: { en: 'Under ${dir} Donut + ${mech}' },
          underBossAndAway: { en: 'Under Boss + Away from ${dir} + ${mech}' },
          underPortalAndAway: { en: 'Under ${dir} Portal + Away from Boss + ${mech}' },
        },
      },
      {
        id: 'EnuoEx Return to Nothing Headmarker',
        type: 'HeadMarker',
        netRegex: { id: '02BD', capture: false },
        run: (data) => {
          data.returnToNothingType = 'healerStacks';
        },
      },
      {
        id: 'EnuoEx Greater Return to Nothing Headmarker',
        type: 'HeadMarker',
        netRegex: { id: '02BE', capture: false },
        run: (data) => {
          data.returnToNothingType = 'stack';
        },
      },
      {
        id: 'EnuoEx Meltdown',
        type: 'StartsUsing',
        netRegex: { id: 'C378', source: 'Enuo', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait Puddles => STOP MOVING (Pyretic) => Spread' },
        },
      },
      {
        id: 'EnuoEx Meltdown Chains of Condemnation',
        type: 'Ability',
        netRegex: { id: 'C378', source: 'Enuo', capture: false },
        durationSeconds: 5,
        suppressSeconds: 5,
        countdownSeconds: 2,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'STOP MOVING (Pyretic 2s) => Spread!' },
        },
      },
      {
        id: 'EnuoEx Airy Emptiness',
        type: 'StartsUsing',
        netRegex: { id: 'C370', source: 'Enuo', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Partner Stacks (2-Player Pairs)' },
        },
      },
      {
        id: 'EnuoEx Dense Emptiness',
        type: 'StartsUsing',
        netRegex: { id: 'C371', source: 'Enuo', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Healer Light Party Stacks (4/4)' },
        },
      },
      {
        id: 'EnuoEx Gaze of the Void CW',
        type: 'StartsUsing',
        netRegex: { id: 'C353', source: 'Enuo', capture: false },
        run: (data) => {
          data.gazeDir = 'CW';
        },
      },
      {
        id: 'EnuoEx Gaze of the Void CCW',
        type: 'StartsUsing',
        netRegex: { id: 'C354', source: 'Enuo', capture: false },
        run: (data) => {
          data.gazeDir = 'CCW';
        },
      },
      {
        id: 'EnuoEx Gaze of the Void',
        type: 'StartsUsingExtra',
        netRegex: { id: 'C355', capture: true },
        delaySeconds: 0.2,
        durationSeconds: 11.3,
        suppressSeconds: 30,
        alertText: (data, matches, output) => {
          const coneDir = Directions.hdgTo8DirNum(parseFloat(matches.heading));
          let startDir;
          let endDir;
          data.gazeOrbs = [];
          for (let i = 0; i < 8; ++i)
            data.gazeOrbs.push({ color: 'light', tankOrb: i === coneDir });
          if (data.gazeDir === 'CW') {
            startDir = ((coneDir + 8) - 1) % 8;
            endDir = (coneDir + 2) % 8;
            const orb = data.gazeOrbs[(coneDir + 1) % 8];
            if (orb === undefined)
              return;
            orb.tankOrb = true;
          } else {
            startDir = (coneDir + 1) % 8;
            endDir = ((coneDir + 8) - 2) % 8;
            const orb = data.gazeOrbs[((coneDir + 8) - 1) % 8];
            if (orb === undefined)
              return;
            orb.tankOrb = true;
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
        id: 'EnuoEx Gaze Orb Tether Collector',
        type: 'Tether',
        netRegex: { id: '0196', capture: true },
        preRun: (data, matches) => {
          const actor = data.actorPositions[matches.sourceId];
          if (actor === undefined)
            return;
          const dirNum = Directions.xyTo8DirNum(actor.x, actor.y, center.x, center.y);
          const orb = data.gazeOrbs[dirNum];
          if (orb === undefined)
            return;
          orb.color = 'dark';
        },
        infoText: (data, _matches, output) => {
          if (data.gazeOrbs.filter((orb) => orb.color === 'dark').length < 4)
            return;

          const strategy = (data.triggerSetConfig && data.triggerSetConfig.gazeOrbStrat) || 'tank';
          const orbs = [...data.gazeOrbs, ...data.gazeOrbs];

          let firstTankOrb = 0;
          for (let i = 0; i < orbs.length; ++i) {
            if (orbs[i]?.tankOrb === true && orbs[i + 1]?.tankOrb === true) {
              firstTankOrb = i;
              break;
            }
          }

          if (strategy === 'tank') {
            return output.tankOrbsDir({
              dir: output[Directions.output16Dir[(firstTankOrb * 2) + 1] ?? 'unknown'](),
            });
          }

          const indexes = { light: 0, dark: 0 };
          const dirs = { light: -1, dark: -1 };
          for (let dir = firstTankOrb; dir < firstTankOrb + 8; dir++) {
            const color = orbs[dir].color;
            indexes[color]++;
            if (indexes[color].toString() === strategy)
              dirs[color] = dir % 8;
          }
          return output.orbSoaks({
            dir1: output[Directions.output8Dir[dirs.light] ?? 'unknown'](),
            dir2: output[Directions.output8Dir[dirs.dark] ?? 'unknown'](),
          });
        },
        outputStrings: {
          ...Directions.outputStrings16Dir,
          unknown: Outputs.unknown,
          tankOrbsDir: { en: 'Tank Orbs ${dir} (Soak Light => Dark)' },
          orbSoaks: { en: 'Soak Orbs: ${dir1} => ${dir2}' },
        },
      },
      {
        id: 'EnuoEx Silent Torrent',
        type: 'StartsUsingExtra',
        netRegex: { id: 'C34B', capture: true },
        alertText: (_data, matches, output) => {
          const x = parseFloat(matches.x);
          const y = parseFloat(matches.y);
          const dangerDirNum = Directions.xyTo16DirNum(x, y, center.x, center.y);
          const closeDirNum = Directions.output16Dir[(dangerDirNum + 9) % 16] ?? 'unknown';
          return output.text({ dir3: output[closeDirNum]() });
        },
        outputStrings: {
          ...Directions.outputStrings8Dir,
          ...Directions.outputStrings16Dir,
          text: { en: 'Safe Pocket: ${dir3} Close (Avoid Line Ends)' },
        },
      },
      {
        id: 'EnuoEx Deep Freeze',
        type: 'StartsUsing',
        netRegex: { id: 'C37C', source: 'Enuo', capture: true },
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
          tankFlareOnYou: { en: 'Tank Flare on YOU — Edge + Keep Moving!' },
          awayFromFlares: { en: 'Away from Tank Flares — Keep Moving!' },
        },
      },
      {
        id: 'EnuoEx Deep Freeze Move Reminder',
        type: 'StartsUsing',
        netRegex: { id: 'C37B', source: 'Enuo', capture: true },
        delaySeconds: (_data, matches) => Math.max(0, parseFloat(matches.castTime) - 1.5),
        durationSeconds: 3,
        alarmText: (_data, _matches, output) => output.move(),
        outputStrings: {
          move: { en: 'KEEP MOVING (Deep Freeze)!' },
        },
      },
      {
        id: 'EnuoEx Looming Emptiness',
        type: 'StartsUsing',
        netRegex: { id: 'C33E', source: 'Looming Shadow', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback — Arm\'s Length / Surecast or Position Close!' },
        },
      },
      {
        id: 'EnuoEx Empty Shadow Collector',
        type: 'StartsUsingExtra',
        netRegex: { id: 'C35D', capture: true },
        run: (data, matches) => {
          const dirNum = Directions.xyTo16DirNum(
            parseFloat(matches.x),
            parseFloat(matches.y),
            center.x,
            center.y,
          );
          data.addPhasePositions[Math.floor(dirNum / 2)] = 'tower';
        },
      },
      {
        id: 'EnuoEx Voidal Turbulence Headmarker Collector',
        type: 'HeadMarker',
        netRegex: { id: '02D1', capture: true },
        run: (data, matches) => {
          data.addPhaseConeTargets.push(matches.target);
        },
      },
      {
        id: 'EnuoEx Voidal Turbulence',
        type: 'StartsUsing',
        netRegex: { id: 'C374', source: 'Looming Shadow', capture: false },
        delaySeconds: 0.1,
        alertText: (data, _matches, output) => {
          const strategy = (data.triggerSetConfig && data.triggerSetConfig.addPhaseStrat) || 'none';
          const cone = data.addPhaseConeTargets.includes(data.me);

          if (strategy === 'none')
            return cone ? output.cone() : output.tower();

          const used = [];
          const findNext = (val) => {
            const idx = data.addPhasePositions.findIndex((p, i) => p === val && !used.includes(i));
            used.push(idx);
            return idx;
          };
          const towers = [];
          const cones = [];
          for (let k = 0; k < 4; ++k) {
            towers.push(findNext('tower'));
            cones.push(findNext('empty'));
          }
          const idx = parseInt(strategy, 10) - 1;
          if (idx >= 0 && idx < 4) {
            if (cone) {
              return output.conePos({
                dir: output[Directions.output16Dir[cones[idx] * 2 + 1] ?? 'unknown'](),
              });
            }
            return output.towerPos({
              dir: output[Directions.output16Dir[towers[idx] * 2 + 1] ?? 'unknown'](),
            });
          }
          return output.unknown();
        },
        run: (data) => {
          data.addPhaseConeTargets = [];
          data.addPhasePositions = getEmptyAddPhaseData();
        },
        outputStrings: {
          ...Directions.outputStrings16Dir,
          unknown: Outputs.unknown,
          cone: { en: 'Cone on YOU — Aim Out Between Towers!' },
          tower: { en: 'Soak Your Tower (Role Add Spawns)' },
          conePos: { en: 'Aim Cone ${dir} (Between Towers)' },
          towerPos: { en: 'Soak Tower ${dir}' },
        },
      },
      {
        id: 'EnuoEx Curse of the Flesh',
        type: 'Ability',
        netRegex: { id: 'C369', source: 'Soothing Shadow', capture: true },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.cleanse(),
        outputStrings: {
          cleanse: { en: 'Esuna / Cleanse Debuff Now!' },
        },
      },
      {
        id: 'EnuoEx Drain Touch',
        type: 'StartsUsing',
        netRegex: { id: 'C362', source: 'Protective Shadow', capture: true },
        condition: (data) => data.role === 'tank',
        suppressSeconds: 1,
        response: Responses.interrupt(),
      },
      {
        id: 'EnuoEx Weight of Nothing',
        type: 'StartsUsing',
        netRegex: { id: 'C365', source: 'Protective Shadow', capture: true },
        condition: Conditions.targetIsYou(),
        response: Responses.tankCleave(),
      },
      {
        id: 'EnuoEx Demon Eye',
        type: 'StartsUsing',
        netRegex: { id: 'C366', source: 'Aggressive Shadow', capture: false },
        suppressSeconds: 1,
        alarmText: (_data, _matches, output) => output.lookMiddle(),
        outputStrings: {
          lookMiddle: { en: 'Look Middle (Avoid Add Gaze!)' },
        },
      },
      {
        id: 'EnuoEx Passage of Naught',
        type: 'StartsUsingExtra',
        netRegex: { id: ['C341', 'C342', 'C343'], capture: true },
        preRun: (data, matches) => {
          const x = parseFloat(matches.x);
          const y = parseFloat(matches.y);
          const heading = parseFloat(matches.heading);
          const size = matches.id === 'C341' ? 'big' : 'small';
          data.passageOfNaughtPositions.push({ x: x, y: y, heading: heading, type: size });
          data.passageOfNaughtCounter += size === 'big' ? 2 : 1;
        },
        alertText: (data, _matches, output) => {
          if (data.passageOfNaughtCounter < 4)
            return;

          const line1 = data.passageOfNaughtPositions[0];
          const line2 = data.passageOfNaughtPositions[1];
          const line3 = data.passageOfNaughtPositions[2];
          const line4 = data.passageOfNaughtPositions[3];
          data.passageOfNaughtPositions = [];
          data.passageOfNaughtCounter = 0;

          if (line1 === undefined || line2 === undefined)
            return;

          if (line3 === undefined) {
            if (Directions.hdgTo8DirNum(line1.heading) % 2 === 0)
              return output.intercards();
            return output.cardinals();
          }

          if (line4 !== undefined)
            return output.middle();

          const big = line1.type === 'big' ? line1 : (line2.type === 'big' ? line2 : line3);
          const bigDirNum = Directions.xyTo8DirNum(big.x, big.y, center.x, center.y);
          const safe1 = adjustDirNum(bigDirNum, 2, 8);
          const safe2 = adjustDirNum(bigDirNum, 6, 8);
          const safe1Sorted = safe1 > safe2 ? safe2 : safe1;
          const safe2Sorted = safe1 === safe1Sorted ? safe2 : safe1;

          return output.go({
            dir1: output[Directions.output8Dir[safe1Sorted] ?? 'unknown'](),
            dir2: output[Directions.output8Dir[safe2Sorted] ?? 'unknown'](),
          });
        },
        outputStrings: {
          ...Directions.outputStrings8Dir,
          intercards: { en: 'Intercardinals Safe (Passage Lines)' },
          cardinals: { en: 'Cardinals Safe (Passage Lines)' },
          middle: { en: 'Get Into Middle (4 Outer Lines)' },
          go: { en: 'Go ${dir1}/${dir2} Max Melee (Safe Pocket)' },
        },
      },
      {
        id: 'EnuoEx Shrouded Holy',
        type: 'StartsUsing',
        netRegex: { id: 'C37D', source: 'Enuo', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Healer Light Party Stacks (4/4)' },
        },
      },
      {
        id: 'EnuoEx Dimension Zero',
        type: 'StartsUsing',
        netRegex: { id: 'C37F', source: 'Enuo', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Party Line Stack (Multi-Hit — Mitigate)' },
        },
      },
      {
        id: 'EnuoEx Naught Hunts Tether',
        type: 'Tether',
        netRegex: { id: ['0194', '0195'], capture: true },
        condition: Conditions.targetIsYou(),
        durationSeconds: 13.8,
        suppressSeconds: 8,
        countdownSeconds: 13.8,
        alarmText: (_data, _matches, output) => output.chasingPuddle(),
        outputStrings: {
          chasingPuddle: { en: '12x Chasing Puddle on YOU — Kite Cleanly Along Edge!' },
        },
      },
      {
        id: 'EnuoEx Nothingness',
        type: 'StartsUsing',
        netRegex: {
          id: 'C361',
          source: ['Aggressive Shadow', 'Soothing Shadow', 'Protective Shadow'],
          capture: false,
        },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Shadow Add Line AoEs & Burn Remaining Adds' },
        },
      },
    ],
  });
})();
