// Actionable strategy-augmented triggers & timeline for Alexander - The Breath of the Creator (ZoneId: 581)
// Preserves 100% of upstream a10n.ts triggers and adds Steam Roller, Hand Cannon, and Add callouts.
// All ability IDs, headmarker IDs, and combatant names verified from upstream a10n.ts & a10n.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheBreathOfTheCreator',
    zoneId: ZoneId.AlexanderTheBreathOfTheCreator ?? 581,
    overrideTimelineFile: true,
    timelineFile: 'a10n.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'A10N Goblin Rush',
        regex: /Goblin Rush/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        response: Responses.miniBuster(),
      },
      {
        id: 'A10N Gobsway Rumblerocks',
        regex: /Gobsway Rumblerocks/,
        beforeSeconds: 4,
        suppressSeconds: 4,
        response: Responses.aoe(),
      },
      {
        id: 'A10N Laceration',
        regex: /Laceration/,
        beforeSeconds: 5,
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Avoid Side Buzzsaws (Stay Center Safe Lanes)' },
        },
      },
    ],
    triggers: [
      {
        id: 'A10N Frost Laser Trap',
        type: 'Ability',
        netRegex: { source: 'Lamebrix Strikebocks', id: '1AB1', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frost Laser Trap — Dodge Horizontal Ice Lines' },
        },
      },
      {
        id: 'A10N Ceiling Weight Trap',
        type: 'Ability',
        netRegex: { source: 'Lamebrix Strikebocks', id: '1AB0', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ceiling Weight Trap — Move Away from Center Impact' },
        },
      },
      {
        id: 'A10N Single Charge In',
        type: 'Ability',
        netRegex: { id: '1AB8', source: 'Lamebrix Strikebocks', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get In Under Boss (Donut Cleave Next)' },
        },
      },
      {
        id: 'A10N Single Charge Out',
        type: 'Ability',
        netRegex: { id: '1AB9', source: 'Lamebrix Strikebocks', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out Away from Boss (Point-Blank AoE Next)' },
        },
      },
      {
        id: 'A10N Gobrush Rushgob',
        type: 'StartsUsing',
        netRegex: { source: 'Lamebrix Strikebocks', id: '1ACF' },
        response: Responses.tankBuster(),
      },
      {
        id: 'A10N Illuminati Hand Cannon',
        type: 'StartsUsing',
        netRegex: { source: 'Lamebrix Strikebocks', id: '1AD2', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line AoE (Hand Cannon) — Step Aside' },
        },
      },
      {
        id: 'A10N Critical Wrath',
        type: 'HeadMarker',
        netRegex: { id: '0019' },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },
      {
        id: 'A10N Bomb Toss',
        type: 'HeadMarker',
        netRegex: { id: '003E' },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'A10N Gobslash Slicetops',
        type: 'HeadMarker',
        netRegex: { id: '0017' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.target();
          return output.avoid();
        },
        outputStrings: {
          target: { en: 'Prey Laser on YOU — Aim Away from Party' },
          avoid: { en: 'Avoid Prey Laser Path' },
        },
      },
      {
        id: 'A10N Gobpress Spawn',
        type: 'StartsUsing',
        netRegex: { source: 'Gobpress R-VI', id: '1AC9', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Steam Roller Active — Burn Gobpress R-VI Down!' },
        },
      },
      {
        id: 'A10N Steam Roller',
        type: 'StartsUsing',
        netRegex: { source: 'Gobpress R-VI', id: '1ACA', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Steam Roller Advancing — Keep Burning Gobpress!' },
        },
      },
      {
        id: 'A10N Goblin of Fortune',
        type: 'AddedCombatant',
        netRegex: { name: 'Goblin of Fortune', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Goblin of Fortune Add Before Gobbieboom!' },
        },
      },
      {
        id: 'A10N Gobbieboom',
        type: 'StartsUsing',
        netRegex: { source: 'Goblin of Fortune', id: '1AD3', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gobbieboom Explosion — Kill Add / Mitigate!' },
        },
      },
    ],
  });
})();
