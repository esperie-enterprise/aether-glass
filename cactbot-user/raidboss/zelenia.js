// User triggers and timeline for Recollection (Zelenia Normal, ZoneId: 1270)
// Auto-loaded by cactbot from cactbot_user/raidboss/

Options.Triggers.push({
  id: 'Recollection',
  zoneId: ZoneId.Recollection ?? 1270,
  overrideTimelineFile: true,
  timelineFile: 'zelenia.txt',
  triggers: [
    {
      id: 'Zelenia Alexandrian Thunder IV',
      type: 'StartsUsing',
      netRegex: { id: ['A84C', 'A84D', 'A9B6', 'A9B7'], source: 'Zelenia' },
      suppressSeconds: 5,
      alertText: (_data, matches, output) => {
        if (matches.id === 'A84C' || matches.id === 'A9B6')
          return output.outThenIn();
        return output.inThenOut();
      },
      outputStrings: {
        outThenIn: Outputs.outThenIn,
        inThenOut: Outputs.inThenOut,
      },
    },
    {
      id: 'Zelenia Power Break Left',
      type: 'StartsUsing',
      netRegex: { id: 'A868', source: 'Zelenia', capture: false },
      response: Responses.goLeft(),
    },
    {
      id: 'Zelenia Power Break Right',
      type: 'StartsUsing',
      netRegex: { id: 'A869', source: 'Zelenia', capture: false },
      response: Responses.goRight(),
    },
    {
      id: 'Zelenia Specter of the Lost',
      type: 'StartsUsing',
      netRegex: { id: 'A879', source: 'Zelenia' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Zelenia Perfumed Quietus',
      type: 'StartsUsing',
      netRegex: { id: 'A856', source: 'Zelenia', capture: false },
      response: Responses.bigAoe(),
    },
    {
      id: 'Zelenia Stock Break',
      type: 'HeadMarker',
      netRegex: { id: '024E' },
      response: Responses.stackMarkerOn(),
    },
    {
      id: 'Zelenia Alexandrian Thunder III',
      type: 'HeadMarker',
      netRegex: { id: '0245' },
      condition: Conditions.targetIsYou(),
      suppressSeconds: 10,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Move / Drop Lightning',
        },
      },
    },
    {
      id: 'Zelenia Valorous Ascension',
      type: 'StartsUsing',
      netRegex: { id: 'A83E', source: 'Zelenia', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Zelenia Thorned Catharsis',
      type: 'StartsUsing',
      netRegex: { id: 'A877', source: 'Zelenia', capture: false },
      response: Responses.aoe(),
    },
  ],
});
