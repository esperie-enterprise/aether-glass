// Actionable strategy-augmented triggers & timeline for Alexander - The Fist of the Father (Savage) (ZoneId: 449)
// Preserves 100% of upstream a1s.ts Hydrothermal/Hypercompressed collection logic and adds full Oppressor/Faust callouts.
// All ability and headmarker IDs verified from upstream a1s.ts & a1s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheFistOfTheFatherSavage',
    zoneId: ZoneId.AlexanderTheFistOfTheFatherSavage ?? 449,
    overrideTimelineFile: true,
    timelineFile: 'a1s.txt',
    initData: () => ({
      hydro: [],
      hyper: [],
    }),
    timelineTriggers: [
      {
        id: 'A1S Emergency Liftoff',
        regex: /Emergency Liftoff/,
        beforeSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Liftoff Soon — Prepare to Bait Resin Bombs at Edges' },
        },
      },
      {
        id: 'A1S Gunnery Pod',
        regex: /Gunnery Pod/,
        beforeSeconds: 4,
        response: Responses.aoe(),
      },
    ],
    triggers: [
      // ------------------------- Faust --------------------------
      {
        id: 'A1S Faust Pressure Increase',
        type: 'Ability',
        netRegex: { id: 'E3D', source: 'Faust', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Faust Damage Up — Off-Tank Hold Sturm Dolls, Burn Faust!' },
        },
      },
      {
        id: 'A1S Faust Enrage',
        type: 'Ability',
        netRegex: { id: 'E7E', source: 'Faust', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Faust Enrage (16 Stacks) — Burn Now!' },
        },
      },

      // ----------------- Oppressor & Oppressor 0.5 --------------
      {
        id: 'A1S Royal Fount',
        type: 'StartsUsing',
        netRegex: { id: 'E40', source: ['Oppressor', 'Oppressor 0\\.5'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Tank Cleave (Royal Fount) — Face Away' },
        },
      },
      {
        id: 'A1S Photon Spaser',
        type: 'StartsUsing',
        netRegex: { id: 'E42', source: ['Oppressor', 'Oppressor 0\\.5'], capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Laser (Photon Spaser) — Dodge Front of Boss' },
        },
      },
      {
        id: 'A1S Hydrothermal Collect',
        type: 'HeadMarker',
        netRegex: { id: '001E' },
        run: (data, matches) => data.hydro.push(matches.target),
      },
      {
        id: 'A1S Hydrothermal You',
        type: 'HeadMarker',
        netRegex: { id: '001E' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hydrothermal Prey on YOU — Spread Away & Mitigate!' },
        },
      },
      {
        id: 'A1S Hydrothermal Healer',
        type: 'HeadMarker',
        netRegex: { id: '001E', capture: false },
        suppressSeconds: 2,
        infoText: (data, _matches, output) => {
          if (data.hydro.length === 0)
            return;
          return output.text({ players: data.hydro.map((x) => data.party.member(x)) });
        },
        outputStrings: {
          text: { en: 'Hydrothermal Prey on ${players} — Heal & Shield' },
        },
      },
      {
        id: 'A1S Hydrothermal Cleanup',
        type: 'HeadMarker',
        netRegex: { id: '001E', capture: false },
        delaySeconds: 10,
        run: (data) => {
          data.hydro = [];
        },
      },
      {
        id: 'A1S Resin Bomb',
        type: 'StartsUsing',
        netRegex: { id: 'E46', source: 'Oppressor', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bait Resin Puddles Away from Center & Missiles' },
        },
      },
      {
        id: 'A1S Emergency Deployment',
        type: 'StartsUsing',
        netRegex: { id: 'E45', source: ['Oppressor', 'Oppressor 0\\.5'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Alarums Spawning — Pull & Kill Directly Under Missiles!' },
        },
      },
      {
        id: 'A1S Distress Beacon',
        type: 'StartsUsing',
        netRegex: { id: 'E48', source: 'Oppressor', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Oppressor 0.5 Spawning — Split Bosses & Kill Evenly!' },
        },
      },
      {
        id: 'A1S 3000-Tonze Missile',
        type: 'StartsUsing',
        netRegex: { id: 'E4B', source: ['Oppressor', 'Oppressor 0\\.5'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3000-Tonze Missiles — Kill Alarums Under Falling Beams!' },
        },
      },
      {
        id: 'A1S Hypercompressed Collect',
        type: 'StartsUsing',
        netRegex: { id: 'E4A', source: ['Oppressor', 'Oppressor 0\\.5'] },
        run: (data, matches) => data.hyper.push(matches.target),
      },
      {
        id: 'A1S Hypercompressed You',
        type: 'StartsUsing',
        netRegex: { id: 'E4A', source: ['Oppressor', 'Oppressor 0\\.5'] },
        condition: Conditions.targetIsYou(),
        suppressSeconds: 2,
        response: Responses.tankBuster('alarm'),
      },
      {
        id: 'A1S Hypercompressed Other',
        type: 'StartsUsing',
        netRegex: { id: 'E4A', source: ['Oppressor', 'Oppressor 0\\.5'], capture: false },
        delaySeconds: 0.3,
        suppressSeconds: 2,
        alertText: (data, _matches, output) => {
          if (data.hyper.includes(data.me))
            return;
          return output.text();
        },
        outputStrings: {
          text: Outputs.tankBusters,
        },
      },
      {
        id: 'A1S Hypercompressed Delete',
        type: 'StartsUsing',
        netRegex: { id: 'E4A', source: ['Oppressor', 'Oppressor 0\\.5'], capture: false },
        delaySeconds: 10,
        run: (data) => {
          data.hyper = [];
        },
      },
      {
        id: 'A1S Emergency Liftoff Cast',
        type: 'StartsUsing',
        netRegex: { id: 'E4F', source: ['Oppressor', 'Oppressor 0\\.5'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bosses Liftoff — Bait Resin at Edges, Dodge Landing!' },
        },
      },
      {
        id: 'A1S Self-Destruct Enrage',
        type: 'StartsUsing',
        netRegex: { id: 'E49', source: ['Oppressor', 'Oppressor 0\\.5'], capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Self-Destruct Enrage — Kill Surviving Oppressor Now!' },
        },
      },
    ],
  });
})();
