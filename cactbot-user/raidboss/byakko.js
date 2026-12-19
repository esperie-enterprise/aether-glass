// Actionable strategy-augmented triggers & timeline for The Jade Stoa (Byakko Normal, ZoneId: 746)
// Preserves all 5 upstream triggers and adds State of Shock/Clutch tracking, Sweep the Leg (standard & skyfall), Distant Clap, Fire and Lightning, Unrelenting Anguish, Hakutei add, Imperial Guard, Fell Swoop, Steel Claw, and Hundredfold Havoc.
// All ability and headmarker IDs verified from upstream byakko.ts & byakko.txt.

(() => {
  Options.Triggers.push({
    id: 'TheJadeStoa',
    zoneId: ZoneId.TheJadeStoa ?? 746,
    overrideTimelineFile: true,
    timelineFile: 'byakko.txt',
    initData: () => ({
      clutchTarget: undefined,
    }),
    timelineTriggers: [
      {
        id: 'Byakko Fell Swoop',
        regex: /Fell Swoop/,
        beforeSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide (Fell Swoop) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Byakko Steel Claw',
        regex: /Steel Claw/,
        beforeSeconds: 4,
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hakutei Frontal Cleave (Steel Claw) — Face Tiger Away!' },
        },
      },
      {
        id: 'Byakko Hundredfold Havoc',
        regex: /Hundredfold Havoc 1/,
        beforeSeconds: 5,
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Lightning Waves — Dodge First Pattern, Then Step In!' },
        },
      },
    ],
    triggers: [
      {
        id: 'Byakko Storm Pulse',
        type: 'StartsUsing',
        netRegex: { source: 'Byakko', id: '2A2F', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Storm Pulse) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Byakko Heavenly Strike',
        type: 'StartsUsing',
        netRegex: { source: 'Byakko', id: '2A2D' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Tankbuster Cleave (Heavenly Strike) on YOU — Mitigate & Face Away!' },
          onOther: { en: 'Tankbuster Cleave on ${player} — Stay Away from Front!' },
        },
      },
      {
        id: 'Byakko State Of Shock',
        type: 'StartsUsing',
        netRegex: { source: 'Byakko', id: ['27E0', '2756'] },
        infoText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          if (data.role === 'tank')
            return output.offTank({ player: data.party.member(matches.target) });
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Boss Grabbing YOU (State of Shock)!' },
          offTank: { en: 'Boss Grabbing ${player} — Provoke / Take Aggro!' },
          onOther: { en: 'Boss Grabbing ${player} — Prep to Stack!' },
        },
      },
      {
        id: 'Byakko Clutch Tracker',
        type: 'Ability',
        netRegex: { source: 'Byakko', id: '27E1' },
        run: (data, matches) => {
          data.clutchTarget = matches.target;
        },
      },
      {
        id: 'Byakko Highest Stakes',
        type: 'StartsUsing',
        netRegex: { source: 'Byakko', id: '27E2', capture: false },
        alertText: (data, _matches, output) => {
          if (data.clutchTarget === data.me)
            return output.grabbed();
          return output.stack();
        },
        outputStrings: {
          grabbed: { en: 'You Are Grabbed — Party Stacks to Catch You!' },
          stack: { en: 'Stack on Marker to Share Slam (Highest Stakes)!' },
        },
      },
      {
        id: 'Byakko Highest Stakes Cleanup',
        type: 'Ability',
        netRegex: { source: 'Byakko', id: '27E2', capture: false },
        run: (data) => {
          data.clutchTarget = undefined;
        },
      },
      {
        id: 'Byakko Sweep The Leg',
        type: 'StartsUsing',
        netRegex: { source: 'Byakko', id: '2A2E', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get BEHIND Boss (270° Front Cleave)!' },
        },
      },
      {
        id: 'Byakko Sweep The Leg Intermission',
        type: 'StartsUsing',
        netRegex: { source: 'Byakko', id: '2A46', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Center (Donut AoE)!' },
        },
      },
      {
        id: 'Byakko Distant Clap',
        type: 'StartsUsing',
        netRegex: { source: 'Byakko', id: '2A30', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get UNDER Boss (Donut AoE)!' },
        },
      },
      {
        id: 'Byakko Fire And Lightning',
        type: 'StartsUsing',
        netRegex: { source: ['Byakko', 'Hakutei'], id: ['2A2C', '2A31'], capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Wide Front Line (Fire and Lightning)!' },
        },
      },
      {
        id: 'Byakko Unrelenting Anguish',
        type: 'Ability',
        netRegex: { source: 'Byakko', id: '27ED', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Red Orbs Spawning — Dodge Swirling Bubbles!' },
        },
      },
      {
        id: 'Byakko Dance Of The Incomplete',
        type: 'Ability',
        netRegex: { source: 'Byakko', id: '25D1', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hakutei Tiger Add — Off-Tank Grab, Face Away & Burn Fast!' },
        },
      },
      {
        id: 'Byakko White Herald',
        type: 'HeadMarker',
        netRegex: { id: '0057' },
        alarmText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Flare on YOU — Run Far Away from Party!' },
          onOther: { en: 'Move Away from ${player} (White Herald Flare)!' },
        },
      },
      {
        id: 'Byakko The Voice Of Thunder',
        type: 'Ability',
        netRegex: { source: 'Hakutei', id: '2A49', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Hakutei Fast Before Roar of Thunder Raidwide!' },
        },
      },
      {
        id: 'Byakko Imperial Guard',
        type: 'StartsUsing',
        netRegex: { source: 'Hakutei', id: '2A43', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Tiger Line Dive (Imperial Guard)!' },
        },
      },
      {
        id: 'Byakko Bombogenesis',
        type: 'HeadMarker',
        netRegex: { id: '0065' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread — Drop Wind Bubble Away from Party!' },
        },
      },
    ],
  });
})();
