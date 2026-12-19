// Actionable strategy-augmented triggers & timeline for AAC Heavyweight M1 (Vamp Fatale, ZoneId: 1320)
// Preserves 100% of upstream r9n.ts Bat Tracker & Flail solvers, fixes upstream flail2Dist Y-coord bug,
// and adds Coffinmaker phase (Dead Wake / Coffinfiller) & clearer actionable callouts.
// All ability/headmarker/ActorControl IDs verified from upstream r9n.ts & r9n.txt.

(() => {
  const headMarkerData = {
    'fourHitStack': '0131',
    'tankbusterSmall': '0158',
    'coffinmakerSpread': '0178',
    'tankbusterHuge': '0289',
    'finaleFataleSpread': '028F',
    'coffinmakerHealerStacks': '0290',
  };

  const center = { x: 100, y: 100 };

  Options.Triggers.push({
    id: 'AacHeavyweightM1',
    zoneId: ZoneId.AacHeavyweightM1 ?? 1320,
    overrideTimelineFile: true,
    timelineFile: 'r9n.txt',
    initData: () => ({
      flailPositions: [],
      actorPositions: {},
      bats: { inner: [], middle: [], outer: [] },
    }),
    triggers: [
      {
        id: 'R9N ActorSetPos Tracker',
        type: 'ActorSetPos',
        netRegex: { id: '4[0-9A-Fa-f]{7}', capture: true },
        run: (data, matches) => {
          data.actorPositions[matches.id] = {
            x: parseFloat(matches.x),
            y: parseFloat(matches.y),
            heading: parseFloat(matches.heading),
          };
        },
      },
      {
        id: 'R9N ActorMove Tracker',
        type: 'ActorMove',
        netRegex: { id: '4[0-9A-Fa-f]{7}', capture: true },
        run: (data, matches) => {
          data.actorPositions[matches.id] = {
            x: parseFloat(matches.x),
            y: parseFloat(matches.y),
            heading: parseFloat(matches.heading),
          };
        },
      },
      {
        id: 'R9N Headmarker Party Multi Stack',
        type: 'HeadMarker',
        netRegex: { id: headMarkerData['fourHitStack'], capture: true },
        alertText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.target) }),
        outputStrings: {
          text: { en: 'Multi-Hit Stack (4-5x) on ${player} — Stay Stacked!' },
        },
      },
      {
        id: 'R9N Headmarker Small Tankbuster',
        type: 'HeadMarker',
        netRegex: { id: headMarkerData['tankbusterSmall'], capture: true },
        condition: Conditions.targetIsYou(),
        response: Responses.tankBuster(),
      },
      {
        id: 'R9N Headmarker Huge Tankbuster',
        type: 'HeadMarker',
        netRegex: { id: headMarkerData['tankbusterHuge'], capture: true },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'HUGE Tankbuster on YOU — Heavy Mit & Move Away!' },
        },
      },
      {
        id: 'R9N Finale Fatale Aetherletting Spread',
        type: 'StartsUsing',
        netRegex: { id: 'B348', capture: true },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out => Prepare to Dodge Cross Lines' },
        },
      },
      {
        id: 'R9N Finale Fatale Aetherletting Spread Followup',
        type: 'Ability',
        netRegex: { id: 'B348', capture: false },
        suppressSeconds: 1,
        alertText: (_data, _matches, output) => output.dodge(),
        outputStrings: {
          dodge: { en: 'Dodge Cross Lines!' },
        },
      },
      {
        id: 'R9N Killer Voice',
        type: 'StartsUsing',
        netRegex: { id: 'B361', source: 'Vamp Fatale', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Killer Voice) — Mitigate' },
        },
      },
      {
        id: 'R9N Half Moon Small',
        type: 'StartsUsing',
        netRegex: { id: ['BEB7', 'BEB9'], source: 'Vamp Fatale', capture: true },
        alertText: (_data, matches, output) =>
          output[matches.id === 'BEB7' ? 'rightThenLeft' : 'leftThenRight'](),
        outputStrings: {
          rightThenLeft: { en: 'Start Right => Cross Left (Half-Room Cleaves)' },
          leftThenRight: { en: 'Start Left => Cross Right (Half-Room Cleaves)' },
        },
      },
      {
        id: 'R9N Half Moon Large',
        type: 'StartsUsing',
        netRegex: { id: ['BEB8', 'BEBA'], source: 'Vamp Fatale', capture: true },
        alertText: (_data, matches, output) =>
          output.text({
            dir1: output[matches.id === 'BEB8' ? 'right' : 'left'](),
            dir2: output[matches.id === 'BEB8' ? 'left' : 'right'](),
          }),
        outputStrings: {
          text: { en: 'Large Cleave: ${dir1} Max Melee => ${dir2} Max Melee' },
          left: Outputs.left,
          right: Outputs.right,
        },
      },
      {
        id: 'R9N Vamp Stomp',
        type: 'StartsUsing',
        netRegex: { id: 'B34A', source: 'Vamp Fatale', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Boss Ring => Watch Circling Bats!' },
        },
      },
      {
        id: 'R9N Bat Tracker',
        type: 'ActorControlExtra',
        netRegex: { id: '4[0-9A-Fa-f]{7}', category: '0197', param1: '11D1', capture: true },
        run: (data, matches) => {
          const moveRads = { inner: 1.5128, middle: 1.5513, outer: 1.5608 };
          const actor = data.actorPositions[matches.id];
          if (actor === undefined)
            return;
          const dist = Math.hypot(actor.x - center.x, actor.y - center.y);
          const dLen = dist < 16 ? (dist < 8 ? 'inner' : 'middle') : 'outer';

          const angle = Math.atan2(actor.x - center.x, actor.y - center.y);
          let angleCW = angle - (Math.PI / 2);
          if (angleCW < -Math.PI)
            angleCW += Math.PI * 2;
          let angleDiff = Math.abs(angleCW - actor.heading);
          if (angleDiff > Math.PI * 1.75)
            angleDiff = Math.abs(angleDiff - (Math.PI * 2));

          const cw = angleDiff < (Math.PI / 2) ? 'cw' : 'ccw';
          const adjustRads = moveRads[dLen];
          let endAngle = angle + (adjustRads * ((cw === 'cw') ? -1 : 1));
          if (endAngle < -Math.PI)
            endAngle += Math.PI * 2;
          else if (endAngle > Math.PI)
            endAngle -= Math.PI * 2;

          data.bats[dLen].push(
            Directions.outputFrom16DirNum(Directions.hdgTo16DirNum(endAngle)),
          );
        },
      },
      {
        id: 'R9N Blast Beat Inner',
        type: 'ActorControlExtra',
        netRegex: { id: '4[0-9A-Fa-f]{7}', category: '0197', param1: '11D1', capture: false },
        delaySeconds: 4.1,
        durationSeconds: 5.5,
        suppressSeconds: 1,
        alertText: (data, _matches, output) => {
          const dir1 = data.bats.inner[0];
          const dir2 = data.bats.inner[1];
          return output.away({
            dir1: output[dir1 ?? 'unknown'](),
            dir2: output[dir2 ?? 'unknown'](),
          });
        },
        run: (data) => {
          data.bats.inner = [];
        },
        outputStrings: {
          ...Directions.outputStrings16Dir,
          away: { en: 'Inner Bats Exploding — Away from ${dir1}/${dir2}' },
        },
      },
      {
        id: 'R9N Blast Beat Middle',
        type: 'ActorControlExtra',
        netRegex: { id: '4[0-9A-Fa-f]{7}', category: '0197', param1: '11D1', capture: false },
        delaySeconds: 9.7,
        durationSeconds: 3.4,
        suppressSeconds: 1,
        alertText: (data, _matches, output) => {
          const dir1 = data.bats.middle[0];
          const dir2 = data.bats.middle[1];
          const dir3 = data.bats.middle[2];
          return output.away({
            dir1: output[dir1 ?? 'unknown'](),
            dir2: output[dir2 ?? 'unknown'](),
            dir3: output[dir3 ?? 'unknown'](),
          });
        },
        run: (data) => {
          data.bats.middle = [];
        },
        outputStrings: {
          ...Directions.outputStrings16Dir,
          away: { en: 'Mid Bats Exploding — Away from ${dir1}/${dir2}/${dir3}' },
        },
      },
      {
        id: 'R9N Blast Beat Outer',
        type: 'ActorControlExtra',
        netRegex: { id: '4[0-9A-Fa-f]{7}', category: '0197', param1: '11D1', capture: false },
        delaySeconds: 13.2,
        durationSeconds: 3.4,
        suppressSeconds: 1,
        alertText: (_data, _matches, output) => output.text(),
        run: (data) => {
          data.bats.outer = [];
        },
        outputStrings: {
          text: { en: 'Get Into Middle (Outer Bats Exploding)' },
        },
      },
      {
        id: 'R9N Dead Wake',
        type: 'StartsUsing',
        netRegex: { id: 'B335', source: 'Coffinmaker', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Coffinmaker Advancing — Step Back & Burn Saws!' },
        },
      },
      {
        id: 'R9N Coffinfiller',
        type: 'StartsUsing',
        netRegex: { id: ['B336', 'B337', 'B338'], source: 'Coffinmaker', capture: false },
        suppressSeconds: 2,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Glowing Saw Tile Lanes!' },
        },
      },
      {
        id: 'R9N Flaying Fry',
        type: 'StartsUsing',
        netRegex: { id: ['B362', 'B363'], source: 'Vamp Fatale', capture: true },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },
      {
        id: 'R9N Penetrating Pitch',
        type: 'StartsUsing',
        netRegex: { id: 'B364', source: 'Vamp Fatale', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Healer Light Party Stacks (4/4)' },
        },
      },
      {
        id: 'R9N Crowd Kill',
        type: 'StartsUsing',
        netRegex: { id: 'B33E', source: 'Vamp Fatale', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Crowd Kill) — Mitigate' },
        },
      },
      {
        id: 'R9N Finale Fatale',
        type: 'StartsUsing',
        netRegex: { id: ['B340', 'B341'], source: 'Vamp Fatale', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Circular Arena Phase Starting' },
        },
      },
      {
        id: 'R9N Pulping Pulse',
        type: 'StartsUsing',
        netRegex: { id: 'B346', source: 'Vamp Fatale', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Expanding Ground Rings' },
        },
      },
      {
        id: 'R9N Insatiable Thirst',
        type: 'StartsUsing',
        netRegex: { id: 'B344', source: 'Vamp Fatale', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Arena Restoring)' },
        },
      },
      {
        id: 'R9N Sadistic Screech',
        type: 'StartsUsing',
        netRegex: { id: 'B333', source: 'Vamp Fatale', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide — Arena Shrinking (Stay Inside!)' },
        },
      },
      {
        id: 'R9N Plummet',
        type: 'StartsUsingExtra',
        netRegex: { id: 'B33B', capture: true },
        preRun: (data, matches) => {
          data.flailPositions.push(matches);
        },
        alertText: (data, _matches, output) => {
          const flail1Match = data.flailPositions[0];
          const flail2Match = data.flailPositions[1];
          if (flail1Match === undefined || flail2Match === undefined)
            return;

          const flail1X = parseFloat(flail1Match.x);
          const flail1Y = parseFloat(flail1Match.y);
          const flail2X = parseFloat(flail2Match.x);
          const flail2Y = parseFloat(flail2Match.y);

          const flail1Dir = Directions.xyToIntercardDirOutput(flail1X, flail1Y, center.x, center.y);
          const flail2Dir = Directions.xyToIntercardDirOutput(flail2X, flail2Y, center.x, center.y);

          const flail1Dist = Math.abs(flail1Y - center.y) < 10 ? 'near' : 'far';
          const flail2Dist = Math.abs(flail2Y - center.y) < 10 ? 'near' : 'far';

          return output.text({
            flail1Dir: output[flail1Dir](),
            flail2Dir: output[flail2Dir](),
            flail1Dist: output[flail1Dist](),
            flail2Dist: output[flail2Dist](),
          });
        },
        run: (data) => {
          if (data.flailPositions.length < 2)
            return;
          data.flailPositions = [];
        },
        outputStrings: {
          text: { en: 'Flails Dropping ${flail1Dist} ${flail1Dir} / ${flail2Dist} ${flail2Dir} — Dodge & Burn!' },
          near: { en: 'Near' },
          far: { en: 'Far' },
          ...Directions.outputStringsIntercardDir,
        },
      },
    ],
  });
})();
