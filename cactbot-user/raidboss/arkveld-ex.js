// Actionable strategy-augmented triggers & timeline for The Windward Wilds (Extreme, ZoneId: 1306)
// Preserves 100% of Limit Cut Diamond solver + Ouroblade heading math + Laser tracking,
// and completes missing Extreme mechanics (Resonance towers/puddles, Rush, Rattle, Chainblade Charge, Enrage).
// All ability/headmarker IDs verified from arkveld-ex.txt.

(() => {
  const limitCutMap = {
    '0194': 1,
    '0195': 2,
    '0196': 3,
    '0197': 4,
    '0198': 5,
    '0199': 6,
    '019A': 7,
    '019B': 8,
  };
  const limitCutIds = Object.keys(limitCutMap);

  const triggerSet = {
    id: 'TheWindwardWildsExtreme',
    zoneId: ZoneId.TheWindwardWildsExtreme ?? 1306,
    overrideTimelineFile: true,
    timelineFile: 'arkveld-ex.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'Arkveld Ex Roar',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'ABA[EF]', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Roar) — Mitigate' },
        },
      },
      {
        id: 'Arkveld Ex Chainblade Blow Left',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['AB6F', 'B019'], capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Left => Cross to Right (Wing Cleaves)' },
        },
      },
      {
        id: 'Arkveld Ex Chainblade Blow Right',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['AB70', 'B01A'], capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Right => Cross to Left (Wing Cleaves)' },
        },
      },
      {
        id: 'Arkveld Ex Guardian Siegeflight',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['AB7B', 'B029'], capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Follow Dash => Out to Sides + Healer Stacks!' },
        },
      },
      {
        id: 'Arkveld Ex Wyvern Siegeflight',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['AB7E', 'B02A'], capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Follow Dash => In to Middle + Healer Stacks!' },
        },
      },
      {
        id: 'Arkveld Ex Wyverns Rattle',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['ABA3', 'ABA7'], capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chain Waves — Dodge Safe Lanes & Watch Crystals' },
        },
      },
      {
        id: 'Arkveld Ex Rush',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'AB85', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3x Boss Charges — Dodge Dash Lanes!' },
        },
      },
      {
        id: 'Arkveld Ex Wyverns Ouroblade Left',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['AB8B', 'B031'], capture: true },
        suppressSeconds: 1,
        alertText: (_data, matches, output) => {
          const bossDirNum = Directions.hdgTo8DirNum(parseFloat(matches.heading));
          const safeDirNum = (bossDirNum + 2) % 8;
          const safeDir = Directions.outputFrom8DirNum(safeDirNum);
          return output.text({ dir: output[safeDir]() });
        },
        outputStrings: {
          ...Directions.outputStrings8Dir,
          text: { en: '${dir} (Boss Right) + Spread — Never Overlap!' },
        },
      },
      {
        id: 'Arkveld Ex Wyverns Ouroblade Right',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['AB8D', 'B032'], capture: true },
        suppressSeconds: 1,
        alertText: (_data, matches, output) => {
          const bossDirNum = Directions.hdgTo8DirNum(parseFloat(matches.heading));
          const safeDirNum = (bossDirNum + 6) % 8;
          const safeDir = Directions.outputFrom8DirNum(safeDirNum);
          return output.text({ dir: output[safeDir]() });
        },
        outputStrings: {
          ...Directions.outputStrings8Dir,
          text: { en: '${dir} (Boss Left) + Spread — Never Overlap!' },
        },
      },
      {
        id: 'Arkveld Ex Spread Marker',
        type: 'HeadMarker',
        netRegex: { id: '0065', capture: false },
        suppressSeconds: 1,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Never Overlap (Lethal)!' },
        },
      },
      {
        id: 'Arkveld Ex Steeltail Thrust',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['ABAD', 'B035'], capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Front or Sides (Avoid Rear Tail Swipe!)' },
        },
      },
      {
        id: 'Arkveld Ex Chainblade Charge',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'ABAB', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Together (Chainblade Charge)' },
        },
      },
      {
        id: 'Arkveld Ex Aetheric Resonance',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'AB8F', capture: false },
        durationSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait 3x Puddles (Mid => Edge) => Soak 6 Towers (2 Tank Towers)!' },
        },
      },
      {
        id: 'Arkveld Ex Greater Resonance',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'AB92', capture: false },
        durationSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crystal Exaflares — Dodge Waves & Exploding Crystals!' },
        },
      },
      {
        id: 'Arkveld Ex Wyverns Weal',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'AB60', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Avoid Sweeping Laser + Watch Crystal Chain!' },
        },
      },
      {
        id: 'Arkveld Ex Forged Fury',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['AEF8', 'ABB2'], capture: false },
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'HEAVY 3-Hit Raidwide — Full Mitigate, Shield & Mega Potion!' },
        },
      },
      {
        id: 'Arkveld Ex Enrage',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'AF4E', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE CASTING — Burn Boss!' },
        },
      },
      {
        id: 'Arkveld Ex Limit Cut',
        type: 'HeadMarker',
        netRegex: { id: limitCutIds, capture: true },
        condition: Conditions.targetIsYou(),
        suppressSeconds: 1,
        run: (data, matches) => {
          if (!limitCutIds.includes(matches.id))
            return;
          data.limitCutNumber = limitCutMap[matches.id];
        },
      },
      {
        id: 'Arkveld Ex Roar 2',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'B092', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide — Mitigate & Prepare Limit Cut!' },
        },
      },
      {
        id: 'Arkveld Ex Clamorous Chase',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: ['ABB3', 'ABB6'], capture: true },
        delaySeconds: 0.1,
        durationSeconds: 20,
        alertText: (data, matches, output) => {
          const startEast = {
            1: 'dirE', 2: 'dirS', 3: 'dirW', 4: 'dirN',
            5: 'dirE', 6: 'dirS', 7: 'dirW', 8: 'dirN',
          };
          const startWest = {
            1: 'dirW', 2: 'dirS', 3: 'dirE', 4: 'dirN',
            5: 'dirW', 6: 'dirS', 7: 'dirE', 8: 'dirN',
          };
          const directions = matches.id === 'ABB3' ? startEast : startWest;
          const num = data.limitCutNumber;
          const dir = num === undefined ? directions[1] : directions[num];
          if (dir === undefined) {
            if (num !== undefined)
              return output.number({ num: num });
            return output.unknown();
          }
          const dirStr = output[dir]();
          if (num === undefined)
            return output.first({ dir: dirStr });
          return output.text({ dir: dirStr, num: num });
        },
        outputStrings: {
          ...Directions.outputStringsCardinalDir,
          text: { en: 'Limit Cut #${num}: Go ${dir} (Diamond Pattern)' },
          number: { en: 'Limit Cut #${num}' },
          first: { en: 'Limit Cut: #1 Starts ${dir}' },
          unknown: Outputs.unknown,
        },
      },
      {
        id: 'Arkveld Ex Laser Target',
        type: 'HeadMarker',
        netRegex: { id: '01D6', capture: true },
        suppressSeconds: 1,
        alarmText: (data, matches, output) => {
          if (matches.target === data.me)
            return output.laserOnYou();
          return output.laserOnPlayer({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          laserOnYou: { en: 'Laser on YOU — Aim Away from Party & Crystals!' },
          laserOnPlayer: { en: 'Laser on ${player} — Stay Clear!' },
        },
      },
      {
        id: 'Arkveld Ex White Flash',
        type: 'StartsUsing',
        netRegex: { source: 'Guardian Arkveld', id: 'AB82', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'White Flash — Move to Outer Edges (Center Exploding)' },
        },
      },
    ],
  };

  Options.Triggers.push(triggerSet);
})();
