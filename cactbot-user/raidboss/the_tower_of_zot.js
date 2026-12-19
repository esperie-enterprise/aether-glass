// Actionable strategy-augmented triggers & timeline for The Tower of Zot (ZoneId: 952)
// Preserves all 10 existing upstream triggers (including Minduruva Transmute orb solver) + adds
// Dhrupad raidwide/DoTs, Sanduruva Prapti Siddhi, Explosive Force, Prakamya Siddhi, Manusya Stop,
// and Magus Sisters Manusya Faith / Delta Attack.
// All ability IDs verified from upstream the_tower_of_zot.ts and the_tower_of_zot.txt.

(() => {
  Options.Triggers.push({
    id: 'TheTowerOfZot',
    zoneId: ZoneId.TheTowerOfZot ?? 952,
    overrideTimelineFile: true,
    timelineFile: 'the_tower_of_zot.txt',
    initData: () => ({
      orbCount: 0,
      orbs: new Map(),
    }),
    triggers: [
      {
        id: 'Zot Minduruva Bio',
        type: 'StartsUsing',
        // 62A0 in Boss 1, 62CA in final phase, 62A9 preserved from upstream.
        netRegex: { id: ['62A0', '62A9', '62CA'], source: 'Minduruva', capture: true },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.other({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Tankbuster + Poison on YOU — Mitigate (Esuna Poison!)' },
          other: { en: 'Tankbuster on ${player} — Esuna Poison!' },
        },
      },
      {
        id: 'Zot Minduruva Transmute Counter',
        type: 'StartsUsing',
        // 629A = Transmute Fire III
        // 631B = Transmute Blizzard III
        // 631C = Transmute Thunder III
        // 631D = Transmute Bio III
        netRegex: { id: ['629A', '631[BCD]'], source: 'Minduruva', capture: true },
        run: (data, matches) => {
          const transmuteFire = '629A';
          const transmuteBio = '631D';

          data.orbCount++;

          // We only expect one of these at once
          if (matches.id === transmuteFire)
            data.orbs.set('Fire', data.orbCount);
          else if (matches.id === transmuteBio)
            data.orbs.set('Bio', data.orbCount);
        },
      },
      {
        id: 'Zot Minduruva Manusya III',
        type: 'StartsUsing',
        // 6291 = Manusya Fire III
        // 6292 = Manusya Blizzard III
        // 6293 = Manusya Thunder III
        // 6294 = Manusya Bio III
        netRegex: { id: ['629[1-4]'], source: 'Minduruva', capture: true },
        durationSeconds: (data) => {
          if (data.orbs.size > 0)
            return 12;
        },
        alertText: (data, matches, output) => {
          const fire = '6291';
          const blizzard = '6292';
          const thunder = '6293';
          const bio = '6294';

          if (matches.id === blizzard || matches.id === thunder) {
            if (data.orbs.has('Fire'))
              return output.fireOrb({ num: data.orbs.get('Fire') });
            else if (data.orbs.has('Bio'))
              return output.bioOrb({ num: data.orbs.get('Bio') });
            return matches.id === blizzard ? output.dodgeIceCones() : output.dodgeThunderCircles();
          } else if (matches.id === fire) {
            if (data.orbs.has('Bio'))
              return output.fireThenBio({ num: data.orbs.get('Bio') });

            return output.getUnder();
          } else if (matches.id === bio) {
            if (data.orbs.has('Fire'))
              return output.bioThenFire({ num: data.orbs.get('Fire') });

            return output.getBehind();
          }
        },
        outputStrings: {
          fireOrb: { en: 'Dodge Spell => Stand Under Orb ${num} (Donut!)' },
          bioOrb: { en: 'Dodge Spell => Go Behind Orb ${num} (Cone!)' },
          fireThenBio: { en: 'Get Under Boss => Then Behind Orb ${num}' },
          bioThenFire: { en: 'Get Behind Boss => Then Under Orb ${num}' },
          dodgeIceCones: { en: 'Stand Between Ice Cones' },
          dodgeThunderCircles: { en: 'Dodge Traveling Lightning Circles (Stand Diagonal)' },
          getUnder: Outputs.getUnder,
          getBehind: Outputs.getBehind,
        },
      },
      {
        id: 'Zot Minduruva Dhrupad Reset',
        type: 'StartsUsing',
        netRegex: { id: '629C', source: 'Minduruva', capture: false },
        // There's a Dhrupad cast after every transmute sequence.
        run: (data) => {
          data.orbCount = 0;
          data.orbs = new Map();
        },
      },
      {
        id: 'Zot Minduruva Dhrupad',
        type: 'StartsUsing',
        netRegex: { id: ['629C', '62C1'], source: 'Minduruva', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Party Burn DoTs (Dhrupad) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Zot Sanduruva Isitva Siddhi',
        type: 'StartsUsing',
        // 62A9 is 2nd boss, 62C0 is 3rd boss.
        netRegex: { id: ['62A9', '62C0'], source: 'Sanduruva', capture: true },
        response: Responses.tankBuster(),
      },
      {
        id: 'Zot Sanduruva Prapti Siddhi',
        type: 'StartsUsing',
        netRegex: { id: ['62A8', '62BB'], source: 'Sanduruva', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Dodge Targeted Line AoEs!' },
        },
      },
      {
        id: 'Zot Sanduruva Manusya Berserk',
        type: 'Ability',
        // 62A1 is 2nd boss, 62BC in the 3rd boss.
        netRegex: { id: ['62A1', '62BC'], source: 'Sanduruva', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Behind Empty Orb Gap (Hug Outer Wall!)' },
        },
      },
      {
        id: 'Zot Sanduruva Explosive Force',
        type: 'StartsUsing',
        netRegex: { id: '62A2', source: 'Sanduruva', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Orbs Exploding — Stay Tight Against Wall in Safe Gap!' },
        },
      },
      {
        id: 'Zot Sanduruva Prakamya Siddhi',
        type: 'StartsUsing',
        netRegex: { id: '62A3', source: 'Sanduruva', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT from Boss (Point-Blank AoE!)' },
        },
      },
      {
        id: 'Zot Sanduruva Manusya Stop',
        type: 'StartsUsing',
        netRegex: { id: '62A7', source: 'Sanduruva', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out Before Freeze (Line AoEs Follow!)' },
        },
      },
      {
        id: 'Zot Sanduruva Manusya Confuse',
        type: 'StartsUsing',
        netRegex: { id: '62A5', source: 'Sanduruva', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Behind Still Clone (Not Dancing) & Hug Wall!' },
        },
      },
      {
        id: 'Zot Cinduruva Samsara',
        type: 'StartsUsing',
        netRegex: { id: '62B9', source: 'Cinduruva', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Samsara) — Mitigate & Heal' },
        },
      },
      {
        id: 'Zot Cinduruva Isitva Siddhi',
        type: 'StartsUsing',
        netRegex: { id: '62A9', source: 'Cinduruva', capture: true },
        response: Responses.tankBuster(),
      },
      {
        id: 'Zot Magus Sisters Manusya Faith',
        type: 'StartsUsing',
        netRegex: { id: '62AA', source: 'Sanduruva', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Cinduruva First (She Revives Sisters) — Prepare for Delta Attack' },
        },
      },
      {
        id: 'Zot Magus Sisters Delta Attack',
        type: 'StartsUsing',
        netRegex: { id: '62A[CDE]', source: 'Minduruva', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Delta Attack — Dodge Elemental Cones, Donuts & Floor AoEs!' },
        },
      },
      {
        id: 'Zot Cinduruva Delta Thunder III Stack',
        type: 'StartsUsing',
        netRegex: { id: '62B8', source: 'Cinduruva', capture: true },
        response: Responses.stackMarkerOn(),
      },
    ],
  });
})();
