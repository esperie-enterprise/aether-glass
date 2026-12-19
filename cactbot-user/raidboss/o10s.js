// Actionable strategy-augmented triggers & timeline for Alphascape V2.0 (Savage / O10S, ZoneId: 803)
// Preserves 100% of upstream spin/flip solver & all 9 triggers, and adds actionable Savage callouts
// for Akh Morn, Earth Shaker, Thunderstorm, Northern Cross, Dry Ice, Akh Rhai, Crimson Breath, Hot Tail, and Exaflare.
// All ability and headmarker IDs verified from upstream o10s.ts & o10s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlphascapeV20Savage',
    zoneId: ZoneId.AlphascapeV20Savage ?? 803,
    overrideTimelineFile: true,
    timelineFile: 'o10s.txt',
    initData: () => ({
      lastSpinWasHorizontal: undefined,
    }),
    timelineTriggers: [
      {
        id: 'O10S Exaflare',
        regex: /^Exaflare$/,
        beforeSeconds: 4,
        suppressSeconds: 15,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Exaflare Waves — Watch Arrows & Step Into Cleared Lane!' },
        },
      },
    ],
    triggers: [
      {
        id: 'O10S Tail End',
        type: 'StartsUsing',
        netRegex: { id: '31AA', source: 'Midgardsormr' },
        response: Responses.tankBuster(),
      },
      {
        id: 'O10S Akh Morn',
        type: 'StartsUsing',
        netRegex: { id: '31AB', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Multi-Hit Tank Stack (Akh Morn) — Tanks Share or Invuln!' },
        },
      },
      {
        id: 'O10S Fire Marker',
        type: 'HeadMarker',
        netRegex: { id: '0017' },
        alarmText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.fireOnYou();
        },
        infoText: (data, matches, output) => {
          if (data.me !== matches.target)
            return output.fireOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          fireOnYou: { en: 'Fire Marker on YOU — Grab Arcane Bulwark & Aim Cone Away!' },
          fireOn: { en: 'Fire Marker on ${player} — Pass Bulwark & Stay Clear' },
        },
      },
      {
        id: 'O10S Death From Below',
        type: 'HeadMarker',
        netRegex: { id: '008F' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Death From Below (Purple) — Tank When Flying, Swap When Grounded!' },
        },
      },
      {
        id: 'O10S Death From Above',
        type: 'HeadMarker',
        netRegex: { id: '008E' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Death From Above (Blue) — Tank When Grounded, Swap When Flying!' },
        },
      },
      {
        // Spin Table
        // 31AC + 31AE = 31B2 (horiz + horiz = out)
        // 31AC + 31B0 = 31B4 (horiz + vert = in)
        // 31AD + 31AE = 31B3 (vert + horiz = x)
        // 31AD + 31B0 = 31B5 (vert + vert = +)
        id: 'O10S Spin Cleanup',
        type: 'Ability',
        netRegex: { id: '31B[2345]', source: ['Midgardsormr', ''], capture: false },
        run: (data) => {
          delete data.lastSpinWasHorizontal;
        },
      },
      {
        id: 'O10S Horizontal Spin 1',
        type: 'Ability',
        netRegex: { id: '31AC', source: 'Midgardsormr', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        run: (data) => {
          data.lastSpinWasHorizontal = true;
        },
        outputStrings: {
          text: { en: 'Spin 1 (Coil): Next is IN or OUT' },
        },
      },
      {
        id: 'O10S Vertical Spin 1',
        type: 'Ability',
        netRegex: { id: '31AD', source: 'Midgardsormr', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        run: (data) => {
          data.lastSpinWasHorizontal = false;
        },
        outputStrings: {
          text: { en: 'Flip 1: Next is CARDINALS or CORNERS' },
        },
      },
      {
        id: 'O10S Horizontal Spin 2',
        type: 'Ability',
        netRegex: { id: '31AE', source: 'Midgardsormr', capture: false },
        condition: (data) => data.lastSpinWasHorizontal !== undefined,
        alarmText: (data, _matches, output) => {
          if (data.lastSpinWasHorizontal)
            return output.getOut();
          return output.goToCardinals();
        },
        outputStrings: {
          getOut: { en: 'Get OUT of Boss Hitbox (Coil + Coil)!' },
          goToCardinals: { en: 'Go To CARDINALS — N / S / E / W (X Cleave)!' },
        },
      },
      {
        id: 'O10S Vertical Spin 2',
        type: 'Ability',
        netRegex: { id: '31B0', source: 'Midgardsormr', capture: false },
        condition: (data) => data.lastSpinWasHorizontal !== undefined,
        alarmText: (data, _matches, output) => {
          if (data.lastSpinWasHorizontal)
            return output.getIn();
          return output.goToCorners();
        },
        outputStrings: {
          getIn: { en: 'Get IN Under Boss Hitbox (Coil + Flip)!' },
          goToCorners: { en: 'Go To CORNERS — NE / NW / SE / SW (+ Cleave)!' },
        },
      },
      {
        id: 'O10S Earth Shaker',
        type: 'StartsUsing',
        netRegex: { id: '31B6', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Shaker Cones — Spread to Clock Spots!' },
        },
      },
      {
        id: 'O10S Thunderstorm',
        type: 'StartsUsing',
        netRegex: { id: '31B8', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Thunderstorm — Spread Out (Do Not Overlap Circles)!' },
        },
      },
      {
        id: 'O10S Time Immemorial',
        type: 'StartsUsing',
        netRegex: { id: ['32EF', '31BF'], source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Tank Debuffs — Check Flying/Grounded Swap!' },
        },
      },
      {
        id: 'O10S Northern Cross',
        type: 'StartsUsing',
        netRegex: { id: '3625', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Floor (Northern Cross) — Tap Move Carefully for Spin!' },
        },
      },
      {
        id: 'O10S Akh Rhai',
        type: 'StartsUsing',
        netRegex: { id: '3622', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Akh Rhai Lasers — Spread & Move Out of Pulsing Pillars!' },
        },
      },
      {
        id: 'O10S Dry Ice',
        type: 'StartsUsing',
        netRegex: { id: '3631', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dry Ice — Drop Ice Puddles at Far Edges/Corners!' },
        },
      },
      {
        id: 'O10S Horrid Roar',
        type: 'StartsUsing',
        netRegex: { id: ['31B9', '3414'], source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Horrid Roar — Bait Puddles Together => Step Out Immediately!' },
        },
      },
      {
        id: 'O10S Ancient Dragon Frost Breath',
        type: 'StartsUsing',
        netRegex: { id: '33F1', source: 'Ancient Dragon', capture: false },
        suppressSeconds: 4,
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tank();
          return output.party();
        },
        outputStrings: {
          tank: { en: 'Dragon Frontal Cleave (Frost Breath) — Face Away & Mitigate!' },
          party: { en: 'Ancient Dragon Frontal Cleave — Stay Behind Dragon!' },
        },
      },
      {
        id: 'O10S Protostar',
        type: 'StartsUsing',
        netRegex: { id: '31C3', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Multi-Hit Raidwide (Protostar) — Shield & Mitigate!' },
        },
      },
      {
        id: 'O10S Cauterize',
        type: 'StartsUsing',
        netRegex: { id: '3240', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Divebomb (Cauterize) — Move to Safe Half of Arena!' },
        },
      },
      {
        id: 'O10S Touchdown',
        type: 'StartsUsing',
        netRegex: { id: '31BB', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Landing (Touchdown) — Mitigate & Prepare Bulwark Passes' },
        },
      },
      {
        id: 'O10S Crimson Breath',
        type: 'StartsUsing',
        netRegex: { id: '31BC', source: 'Midgardsormr', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crimson Breath Cone — Bulwark Holder Absorb Away from Party!' },
        },
      },
      {
        id: 'O10S Hot Tail',
        type: 'StartsUsing',
        netRegex: { id: '31BD', source: 'Midgardsormr', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hot Tail Line (Front & Back) — Bulwark Tank Aim Away, Party Dodge Crosses!' },
        },
      },
      {
        id: 'O10S Enrage',
        type: 'StartsUsing',
        netRegex: { id: '3247', source: 'Midgardsormr', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE CASTING — Burn Midgardsormr!' },
        },
      },
    ],
  });
})();
