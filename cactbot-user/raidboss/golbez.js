// Actionable strategy-augmented triggers & timeline for The Voidcast Dais (Golbez Normal, ZoneId: 1140)
// Preserves all 9 existing upstream triggers (including 4-direction Gale Sphere solver) + adds
// Arctic Assault, Lingering Spark, Azdaja's Shadow, Burning Shade, Explosion (Towers + Knockback),
// Double Meteor, Gale Sphere prep, and Void Stardust.
// All ability IDs verified from upstream golbez.ts and golbez.txt.

(() => {
  Options.Triggers.push({
    id: 'TheVoidcastDais',
    zoneId: ZoneId.TheVoidcastDais ?? 1140,
    overrideTimelineFile: true,
    timelineFile: 'golbez.txt',
    initData: () => ({
      galeSphereShadows: [],
    }),
    triggers: [
      {
        id: 'Golbez Terrastorm',
        type: 'Ability',
        netRegex: { id: '8463', source: 'Golbez', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Avoid Meteor — Move Away from Meteor Corner!' },
        },
      },
      {
        id: 'Golbez Crescent Blade',
        type: 'StartsUsing',
        netRegex: { id: '846B', source: 'Golbez', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (180° Frontal Cleave!)' },
        },
      },
      {
        id: 'Golbez Arctic Assault',
        type: 'StartsUsing',
        netRegex: { id: '845E', source: 'Golbez', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ice Walls — Move to Safe Quadrant Away from Ice Spikes!' },
        },
      },
      {
        id: 'Golbez Void Meteor',
        type: 'StartsUsing',
        netRegex: { id: '84AC', source: 'Golbez', capture: true },
        response: Responses.tankBuster(),
      },
      {
        id: 'Golbez Lingering Spark',
        type: 'StartsUsing',
        netRegex: { id: '8467', source: 'Golbez', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Baited Puddles — Keep Moving Out of Expanding Circles!' },
        },
      },
      {
        id: 'Golbez Binding Cold',
        type: 'StartsUsing',
        netRegex: { id: '84B2', source: 'Golbez', capture: false },
        response: Responses.bleedAoe(),
      },
      {
        id: 'Golbez Azdaja\'s Shadow Transition',
        type: 'StartsUsing',
        netRegex: { id: '86FE', source: 'Golbez', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase Transition — Prepare for Heavy Raidwide (Black Fang)' },
        },
      },
      {
        id: 'Golbez Black Fang',
        type: 'StartsUsing',
        netRegex: { id: '8471', source: 'Golbez', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Multi-Hit Raidwide (Black Fang) — Mitigate & Heal!' },
        },
      },
      {
        id: 'Golbez Azdaja\'s Shadow Empower',
        type: 'StartsUsing',
        netRegex: { id: '8476', source: 'Golbez', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Empowered — Next Mechanics Gain Extra Follow-Up Hits' },
        },
      },
      {
        id: 'Golbez Shadow Crescent',
        type: 'StartsUsing',
        netRegex: { id: '8487', source: 'Golbez', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss => Then Get OUT (Point-Blank AoE!)' },
        },
      },
      {
        id: 'Golbez Burning Shade',
        type: 'StartsUsing',
        netRegex: { id: '8493', source: 'Golbez', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Burning Shade) — Don\'t Overlap Circles!' },
        },
      },
      {
        id: 'Golbez Explosion Towers',
        type: 'StartsUsing',
        netRegex: { id: ['8499', '849A'], source: 'Golbez', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Into Towers (or Arm\'s Length / Surecast & Soak!)' },
        },
      },
      {
        id: 'Golbez Double Meteor',
        type: 'StartsUsing',
        netRegex: { id: '84B4', source: 'Golbez', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Meteor — Run to Opposite Edge Away from Proximity Meteors!' },
        },
      },
      {
        id: 'Golbez Gale Sphere',
        type: 'StartsUsing',
        netRegex: { id: '844D', source: 'Golbez', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gale Spheres — Watch Clone Order & Dodge Line Volleys' },
        },
      },
      {
        id: 'Golbez Gale Sphere Directions',
        type: 'Ability',
        netRegex: { id: '84(?:4F|50|51|52)', source: 'Golbez\'s Shadow', capture: true },
        durationSeconds: 8,
        infoText: (data, matches, output) => {
          switch (matches.id) {
            case '844F':
              data.galeSphereShadows.push('dirN');
              break;
            case '8450':
              data.galeSphereShadows.push('dirE');
              break;
            case '8451':
              data.galeSphereShadows.push('dirW');
              break;
            case '8452':
              data.galeSphereShadows.push('dirS');
              break;
          }

          if (data.galeSphereShadows.length < 4)
            return;

          const [dir1, dir2, dir3, dir4] = data.galeSphereShadows;
          if (dir1 === undefined || dir2 === undefined || dir3 === undefined || dir4 === undefined)
            return;

          data.galeSphereShadows = [];

          return output.clones({
            dir1: output[dir1]() ?? output.unknown(),
            dir2: output[dir2]() ?? output.unknown(),
            dir3: output[dir3]() ?? output.unknown(),
            dir4: output[dir4]() ?? output.unknown(),
          });
        },
        outputStrings: {
          clones: { en: 'Dodge Clones: ${dir1} -> ${dir2} -> ${dir3} -> ${dir4}' },
          unknown: Outputs.unknown,
          ...Directions.outputStringsCardinalDir,
        },
      },
      {
        id: 'Golbez Void Stardust',
        type: 'StartsUsing',
        netRegex: { id: '84A3', source: 'Golbez', capture: false },
        suppressSeconds: 5,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Void Stardust — Dodge Moving Meteor Lines (Step Into Cleared Spot!)' },
        },
      },
      {
        id: 'Golbez Eventide Fall',
        type: 'StartsUsing',
        netRegex: { id: '8482', source: 'Golbez', capture: false },
        response: Responses.stackMarker(),
      },
      {
        id: 'Golbez Immolating Shade',
        type: 'StartsUsing',
        netRegex: { id: '8495', source: 'Golbez', capture: true },
        alertText: (data, matches, output) => {
          const target = data.party.member(matches.target);
          return output.text({ player: target });
        },
        outputStrings: {
          text: { en: 'Get OUT First => Then Stack with ${player}!' },
        },
      },
    ],
  });
})();
