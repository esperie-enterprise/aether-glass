// Actionable strategy-augmented triggers & timeline for Ultima's Bane Unreal (ZoneId: 1035)
// Preserves all 3 timelineTriggers + 7 existing upstream triggers (including Aetheroplasm target
// collector and Aetheric Boom orb counter) + adds Mistral Song, Eye of the Storm, Geocrush,
// Ceruleum Vent, Radiant Plume, Weight of the Land, Eruption, Crimson Cyclone, Magitek Ray, Ultima Enrage.
// All ability/effect IDs verified from upstream ultima-un.ts and ultima-un.txt.

(() => {
  Options.Triggers.push({
    id: 'UltimasBaneUnreal',
    zoneId: ZoneId.UltimasBaneUnreal ?? 1035,
    overrideTimelineFile: true,
    timelineFile: 'ultima-un.txt',
    initData: () => ({
      plasmTargets: [],
      boomCounter: 1,
    }),
    timelineTriggers: [
      {
        id: 'Ultima Unreal Homing Lasers',
        regex: /Homing Lasers/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out — Homing Lasers!' },
        },
      },
      {
        id: 'Ultima Unreal Diffractive Laser',
        regex: /Diffractive Laser/,
        beforeSeconds: 4,
        response: Responses.tankCleave(),
      },
      {
        id: 'Ultima Unreal Vulcan Burst',
        regex: /Vulcan Burst/,
        beforeSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Melee Knockback — Arm\'s Length / Surecast or Position Safely' },
        },
      },
    ],
    triggers: [
      {
        id: 'Ultima Unreal Tank Purge',
        type: 'StartsUsing',
        netRegex: { id: '6EF9', source: 'The Ultima Weapon', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Tank Purge) — Mitigate & Heal!' },
        },
      },
      {
        // At 5 stacks of Viscous Aetheroplasm, the target begins taking massive damage.
        id: 'Ultima Unreal Viscous Aetheroplasm',
        type: 'GainsEffect',
        netRegex: { effectId: '171', count: '04', capture: false },
        condition: (data) => data.role === 'tank',
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Swap NOW! (4 Stacks Viscous Aetheroplasm)' },
        },
      },
      {
        id: 'Ultima Unreal Mistral Song',
        type: 'StartsUsing',
        netRegex: { id: '6EFC', source: 'Ultima Garuda', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Mistral Song — Move Behind / Away from Garuda\'s Frontal Cone!' },
        },
      },
      {
        id: 'Ultima Unreal Eye of the Storm',
        type: 'StartsUsing',
        netRegex: { id: '6EFE', source: 'The Ultima Weapon', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Center Safe Zone (Avoid Outer Wind Ring!)' },
        },
      },
      {
        id: 'Ultima Unreal Geocrush',
        type: 'StartsUsing',
        netRegex: { id: '6EFF', source: 'Ultima Titan', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Geocrush — Run to Outer Edge (Proximity AoE!)' },
        },
      },
      {
        id: 'Ultima Unreal Ceruleum Vent',
        type: 'StartsUsing',
        netRegex: { id: '6EEF', source: 'The Ultima Weapon', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT from Boss (Point-Blank AoE!)' },
        },
      },
      {
        id: 'Ultima Unreal Radiant Plume',
        type: 'StartsUsing',
        netRegex: { id: '6F00', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Radiant Plume — Move to Safe Floor Gap!' },
        },
      },
      {
        id: 'Ultima Unreal Weight of the Land',
        type: 'StartsUsing',
        netRegex: { id: '6F01', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Weight of the Land — Step Out of Ground Puddles!' },
        },
      },
      {
        id: 'Ultima Unreal Eruption',
        type: 'StartsUsing',
        netRegex: { id: '6F03', source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Eruption x5 — Keep Moving Out of Chasing Puddles!' },
        },
      },
      {
        id: 'Ultima Unreal Crimson Cyclone',
        type: 'StartsUsing',
        netRegex: { id: '6F04', source: 'Ultima Ifrit', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crimson Cyclone — Watch Ifrit on Edge & Dodge Line Dash!' },
        },
      },
      {
        id: 'Ultima Unreal Magitek Ray',
        type: 'StartsUsing',
        netRegex: { id: ['6EF2', '6EF3', '6EF4'], source: 'The Ultima Weapon', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Magitek Ray — Dodge Boss Line Laser!' },
        },
      },
      {
        id: 'Ultima Unreal Homing Aetheroplasm Collect',
        type: 'Ability',
        netRegex: { id: '6F07', capture: true },
        run: (data, matches) => {
          data.plasmTargets = data.plasmTargets || [];
          data.plasmTargets.push(matches.target);
        },
      },
      {
        // This ability is ARR 2.0's version of headmarkers. No associated 27 lines are present.
        id: 'Ultima Unreal Homing Aetheroplasm Call',
        type: 'Ability',
        netRegex: { id: '6F07', capture: false },
        delaySeconds: 0.5,
        suppressSeconds: 5,
        infoText: (data, _matches, output) => {
          if (data.plasmTargets && data.plasmTargets.includes(data.me))
            return output.target();
          return output.avoid();
        },
        outputStrings: {
          target: { en: 'Homing Aetheroplasm on YOU — Move Away from Party!' },
          avoid: { en: 'Avoid Homing Aetheroplasm Target!' },
        },
      },
      {
        id: 'Ultima Unreal Homing Aetheroplasm Cleanup',
        type: 'Ability',
        netRegex: { id: '6F07', capture: false },
        delaySeconds: 5,
        suppressSeconds: 5,
        run: (data) => {
          data.plasmTargets = [];
        },
      },
      {
        id: 'Ultima Unreal Aetheric Boom Orbs',
        type: 'StartsUsing',
        netRegex: { id: '6EF6', source: 'The Ultima Weapon', capture: false },
        alarmText: (data, _matches, output) => {
          const key = 'boom' + data.boomCounter;
          return output[key] ? output[key]() : output.boomDefault();
        },
        run: (data) => {
          data.boomCounter += 1;
        },
        outputStrings: {
          boom1: { en: 'Orbs: Cardinals — Pop Tethered Orbs Together!' },
          boom2: { en: 'Orbs: Cardinals (N/S First) — Pop Tethered Orbs!' },
          boom3: { en: 'Orbs: Intercardinals — Pop Tethered Orbs Together!' },
          boomDefault: { en: 'Pop Tethered Orbs Together!' },
        },
      },
      {
        id: 'Ultima Unreal Aetheric Boom Knockback',
        type: 'StartsUsing',
        netRegex: { id: '6EF6', source: 'The Ultima Weapon', capture: false },
        response: Responses.knockback(),
      },
      {
        id: 'Ultima Unreal Ultima Enrage',
        type: 'StartsUsing',
        netRegex: { id: '6EFB', source: 'The Ultima Weapon', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Ultima) — Burn Boss Now!' },
        },
      },
    ],
  });
})();
