// User triggers and timeline for The Windward Wilds (Arkveld Normal, ZoneId: 1300)
// Auto-loaded by cactbot from cactbot_user/raidboss/

Options.Triggers.push({
  id: 'TheWindwardWilds',
  zoneId: ZoneId.TheWindwardWilds ?? 1300,
  overrideTimelineFile: true,
  timelineFile: 'arkveld.txt',
  triggers: [
    {
      id: 'Arkveld Roar',
      type: 'StartsUsing',
      netRegex: { id: ['AB6E', 'B091'], source: 'Guardian Arkveld', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Arkveld Chainblade Blow Left',
      type: 'StartsUsing',
      netRegex: { id: ['AB34', 'AFFC'], source: 'Guardian Arkveld', capture: false },
      response: Responses.goLeftThenRight(),
    },
    {
      id: 'Arkveld Chainblade Blow Right',
      type: 'StartsUsing',
      netRegex: { id: ['AB35', 'AFFD'], source: 'Guardian Arkveld', capture: false },
      response: Responses.goRightThenLeft(),
    },
    {
      id: 'Arkveld Guardian Siegeflight',
      type: 'StartsUsing',
      netRegex: { id: ['AB3A', 'B00B'], source: 'Guardian Arkveld', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Follow Dash => Out',
        },
      },
    },
    {
      id: 'Arkveld Wyvern Siegeflight',
      type: 'StartsUsing',
      netRegex: { id: ['AB3D', 'B00C'], source: 'Guardian Arkveld', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Follow Dash => In',
        },
      },
    },
    {
      id: 'Arkveld Wyverns Ouroblade Right',
      type: 'StartsUsing',
      netRegex: { id: ['AB48', 'B004'], source: 'Guardian Arkveld', capture: false },
      response: Responses.goRight(),
    },
    {
      id: 'Arkveld Wyverns Ouroblade Left',
      type: 'StartsUsing',
      netRegex: { id: ['AB4A', 'B006'], source: 'Guardian Arkveld', capture: false },
      response: Responses.goLeft(),
    },
    {
      id: 'Arkveld Chainblade Charge',
      type: 'HeadMarker',
      netRegex: { id: '0064' },
      response: Responses.stackMarkerOn(),
    },
    {
      id: 'Arkveld Wild Energy',
      type: 'HeadMarker',
      netRegex: { id: '0065' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Arkveld Aetheric Resonance',
      type: 'StartsUsing',
      netRegex: { id: 'AB4C', source: 'Guardian Arkveld', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Soak Towers',
        },
      },
    },
    {
      id: 'Arkveld Forged Fury',
      type: 'StartsUsing',
      netRegex: { id: 'AB5D', source: 'Guardian Arkveld', capture: false },
      response: Responses.bigAoe(),
    },
    {
      id: 'Arkveld Steeltail Thrust',
      type: 'StartsUsing',
      netRegex: { id: 'B008', source: 'Guardian Arkveld', capture: false },
      response: Responses.goFrontOrSides(),
    },
    {
      id: 'Arkveld Wyverns Weal',
      type: 'StartsUsing',
      netRegex: { id: ['AFF6', 'AFF7'], source: 'Guardian Arkveld', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Avoid Sweeping Laser',
        },
      },
    },
  ],
});
