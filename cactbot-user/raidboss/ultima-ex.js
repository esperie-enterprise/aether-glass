// Actionable strategy-augmented triggers & timeline for The Minstrel's Ballad: Ultima's Bane (ZoneId: 348)
// Preserves all 7 upstream ultima-ex.ts triggers, Aetheroplasm tracking, boomCounter, and timelineTriggers,
// adding Eye of the Storm, Mistral Song, Geocrush, Radiant Plume, Weight of the Land, Eruption,
// Crimson Cyclone, Magitek Ray, and Ultima Enrage callouts.
// All ability/effect IDs verified from upstream ultima-ex.ts & ultima-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheMinstrelsBalladUltimasBane',
    zoneId: ZoneId.TheMinstrelsBalladUltimasBane ?? 348,
    overrideTimelineFile: true,
    timelineFile: 'ultima-ex.txt',
    initData: () => ({
      plasmTargets: [],
      boomCounter: 1,
    }),
    timelineTriggers: [
      {
        id: 'Ultima EX Homing Lasers',
        regex: /Homing Lasers/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Homing Lasers Incoming!' },
        },
      },
      {
        id: 'Ultima EX Diffractive Laser',
        regex: /Diffractive Laser/,
        beforeSeconds: 4,
        response: Responses.tankCleave(),
      },
      {
        id: 'Ultima EX Vulcan Burst',
        regex: /Vulcan Burst/,
        beforeSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Melee Knockback (Vulcan Burst) — Watch Edge' },
        },
      },
    ],
    triggers: [
      {
        id: 'Ultima EX Tank Purge',
        type: 'StartsUsing',
        netRegex: { id: '5EA', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Tank Purge) — Mitigate & Heal!' },
        },
      },
      {
        // At 5 stacks of Viscous Aetheroplasm, the target begins taking massive damage.
        id: 'Ultima EX Viscous Aetheroplasm',
        type: 'GainsEffect',
        netRegex: { effectId: '171', count: '04', capture: false },
        condition: (data) => data.role === 'tank' || data.job === 'BLU',
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Swap Now — 4 Stacks Viscous Aetheroplasm!' },
        },
      },
      {
        id: 'Ultima EX Homing Aetheroplasm Collect',
        type: 'Ability',
        netRegex: { id: '672' },
        run: (data, matches) => {
          data.plasmTargets = data.plasmTargets || [];
          data.plasmTargets.push(matches.target);
        },
      },
      {
        // ARR 2.0 headmarker equivalent sent by unnamed entities.
        id: 'Ultima EX Homing Aetheroplasm Call',
        type: 'Ability',
        netRegex: { id: '672', capture: false },
        delaySeconds: 0.5,
        suppressSeconds: 5,
        infoText: (data, _matches, output) => {
          if (data.plasmTargets && data.plasmTargets.includes(data.me))
            return output.target();
          return output.avoid();
        },
        outputStrings: {
          target: { en: 'Homing Aetheroplasm on YOU — Spread Away from Party!' },
          avoid: { en: 'Avoid Homing Aetheroplasm Targets' },
        },
      },
      {
        id: 'Ultima EX Homing Aetheroplasm Cleanup',
        type: 'Ability',
        netRegex: { id: '672', capture: false },
        delaySeconds: 5,
        suppressSeconds: 5,
        run: (data) => {
          delete data.plasmTargets;
        },
      },
      {
        id: 'Ultima EX Aetheric Boom Orbs',
        type: 'StartsUsing',
        netRegex: { id: '5E7', source: 'The Ultima Weapon', capture: false },
        alarmText: (data, _matches, output) => {
          const key = `boom${data.boomCounter}`;
          return output[key] ? output[key]() : output.boomDefault();
        },
        run: (data) => {
          data.boomCounter += 1;
        },
        outputStrings: {
          boom1: { en: 'Orbs: Cardinals — Pop Tethered Orbs Before They Touch!' },
          boom2: { en: 'Orbs: Cardinals (N/S First) — Pop Before They Touch!' },
          boom3: { en: 'Orbs: Intercardinals — Pop Tethered Orbs Before They Touch!' },
          boomDefault: { en: 'Pop Tethered Orbs Before They Touch!' },
        },
      },
      {
        id: 'Ultima EX Aetheric Boom Knockback',
        type: 'StartsUsing',
        netRegex: { id: '5E7', source: 'The Ultima Weapon', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback from Center — Move In or Use Knockback Immunity!' },
        },
      },
      {
        id: 'Ultima EX Eye of the Storm',
        type: 'StartsUsing',
        netRegex: { id: '5EF', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Center (Eye of the Storm) — Then Move Out for Geocrush!' },
        },
      },
      {
        id: 'Ultima EX Mistral Song',
        type: 'StartsUsing',
        netRegex: { id: '5ED', source: 'Ultima Garuda', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Garuda Frontal Cone (Mistral Song)!' },
        },
      },
      {
        id: 'Ultima EX Geocrush',
        type: 'StartsUsing',
        netRegex: { id: '5F0', source: 'Ultima Titan', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Center (Geocrush Proximity)!' },
        },
      },
      {
        id: 'Ultima EX Radiant Plume',
        type: 'StartsUsing',
        netRegex: { id: '5F1', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Radiant Plume Fire Zones!' },
        },
      },
      {
        id: 'Ultima EX Weight of the Land',
        type: 'StartsUsing',
        netRegex: { id: '5F2', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Ground Puddles (Weight of the Land)!' },
        },
      },
      {
        id: 'Ultima EX Eruption',
        type: 'StartsUsing',
        netRegex: { id: '5F4', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Eruption x5 — Keep Moving Out of Chasing AoEs!' },
        },
      },
      {
        id: 'Ultima EX Crimson Cyclone',
        type: 'StartsUsing',
        netRegex: { id: '5F5', source: 'Ultima Ifrit', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ifrit Dash Lanes (Crimson Cyclone)!' },
        },
      },
      {
        id: 'Ultima EX Magitek Ray',
        type: 'StartsUsing',
        netRegex: { id: ['5E3', '5E4', '5E5'], source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Magitek Line Lasers!' },
        },
      },
      {
        id: 'Ultima EX Ultima Enrage',
        type: 'StartsUsing',
        netRegex: { id: '5EC', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE CASTING (Ultima) — Burn Boss!' },
        },
      },
    ],
  });
})();
