// User triggers and timeline for AAC Cruiserweight M3 Normal (ZoneId: 1260)
// Auto-loaded by cactbot from cactbot_user/raidboss/

Options.Triggers.push({
  id: 'AacCruiserweightM3',
  zoneId: ZoneId.AacCruiserweightM3 ?? 1260,
  overrideTimelineFile: true,
  timelineFile: 'r7n.txt',
  triggers: [
    {
      id: 'R7N Brutal Impact',
      type: 'StartsUsing',
      netRegex: { id: 'A518', source: 'Brute Abombinator', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'R7N Brutish Swing Out',
      type: 'StartsUsing',
      netRegex: { id: ['A51C', 'A534', 'A54D'], source: 'Brute Abombinator', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'R7N Brutish Swing In',
      type: 'StartsUsing',
      netRegex: { id: ['A51D', 'A539', 'A53D', 'A54F'], source: 'Brute Abombinator', capture: false },
      response: Responses.getIn(),
    },
    {
      id: 'R7N Brutal Smash',
      type: 'HeadMarker',
      netRegex: { id: '0258' },
      response: Responses.sharedTankBuster(),
    },
    {
      id: 'R7N Pulp Smash',
      type: 'HeadMarker',
      netRegex: { id: '00A1' },
      response: Responses.stackMarkerOn(),
    },
    {
      id: 'R7N Quarry Swamp',
      type: 'StartsUsing',
      netRegex: { id: 'A52D', source: 'Brute Abombinator', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Line of Sight Boss Behind Add',
        },
      },
    },
    {
      id: 'R7N Neo Bombarian Special',
      type: 'StartsUsing',
      netRegex: { id: 'A52F', source: 'Brute Abombinator', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Big AoE + Knockback North',
        },
      },
    },
    {
      id: 'R7N Glower Power',
      type: 'StartsUsing',
      netRegex: { id: 'A546', source: 'Brute Abombinator', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Avoid Front Line + Spread',
        },
      },
    },
    {
      id: 'R7N Abominable Blink',
      type: 'HeadMarker',
      netRegex: { id: '0147' },
      condition: Conditions.targetIsYou(),
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Flare Away from Party',
        },
      },
    },
    {
      id: 'R7N Revenge of the Vines',
      type: 'StartsUsing',
      netRegex: { id: 'A543', source: 'Brute Abombinator', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'R7N Powerslam',
      type: 'StartsUsing',
      netRegex: { id: 'A548', source: 'Brute Abombinator', capture: false },
      response: Responses.bigAoe(),
    },
    {
      id: 'R7N Lashing Lariat',
      type: 'StartsUsing',
      netRegex: { id: ['A551', 'A553'], source: 'Brute Abombinator' },
      alertText: (_data, matches, output) =>
        matches.id === 'A551' ? output.right() : output.left(),
      outputStrings: {
        left: Outputs.left,
        right: Outputs.right,
      },
    },
    {
      id: 'R7N Slaminator',
      type: 'StartsUsing',
      netRegex: { id: 'A557', source: 'Brute Abombinator', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Soak Center Tower',
        },
      },
    },
  ],
});
