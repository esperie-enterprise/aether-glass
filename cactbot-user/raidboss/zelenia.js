// Actionable strategy-augmented triggers & timeline for Recollection (Zelenia Normal, ZoneId: 1270)
// Preserves all 9 existing triggers + adds Shock, Holy Hazard, Thunder Slash, Roseblood Bloom,
// Queen's Crusade, and Roseblood Drop.
// All ability/headmarker IDs verified from zelenia.txt.

(() => {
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
        durationSeconds: 6,
        alertText: (_data, matches, output) => {
          if (matches.id === 'A84C' || matches.id === 'A9B6')
            return output.outThenIn();
          return output.inThenOut();
        },
        outputStrings: {
          outThenIn: { en: 'Out then In (Inner Ring => Donut)' },
          inThenOut: { en: 'In then Out (Donut => Inner Ring)' },
        },
      },
      {
        id: 'Zelenia Shock',
        type: 'StartsUsing',
        netRegex: { id: 'A830', source: 'Zelenia', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out => Step Out of Dropped Puddles!' },
        },
      },
      {
        id: 'Zelenia Power Break Left',
        type: 'StartsUsing',
        netRegex: { id: 'A868', source: 'Zelenia', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Left (Boss Cleaving Right Half)' },
        },
      },
      {
        id: 'Zelenia Power Break Right',
        type: 'StartsUsing',
        netRegex: { id: 'A869', source: 'Zelenia', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Right (Boss Cleaving Left Half)' },
        },
      },
      {
        id: 'Zelenia Holy Hazard',
        type: 'StartsUsing',
        netRegex: { id: ['A870', 'A871', 'A872', 'A873', 'A874', 'A875'], source: 'Zelenia', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '2x 120° Cleaves — Stand Safe => Step Into 1st Cleave!' },
        },
      },
      {
        id: 'Zelenia Thunder Slash',
        type: 'StartsUsing',
        netRegex: { id: ['A846', 'A847'], source: 'Zelenia', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wide Rose Cone Cleave!' },
        },
      },
      {
        id: 'Zelenia Specter of the Lost',
        type: 'StartsUsing',
        netRegex: { id: 'A879', source: 'Zelenia' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.other();
        },
        outputStrings: {
          onYou: { en: 'Conal Tankbuster on YOU — Point Away from Party!' },
          other: { en: 'Tankbuster Cones — Stay Clear of Tanks' },
        },
      },
      {
        id: 'Zelenia Roseblood Bloom',
        type: 'StartsUsing',
        netRegex: { id: ['A855', 'A853'], source: 'Zelenia', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rose Floor Pattern — Stay Off Glowing Rose Tiles!' },
        },
      },
      {
        id: 'Zelenia Queens Crusade',
        type: 'StartsUsing',
        netRegex: { id: 'A854', source: 'Zelenia', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Glowing Rose Tiles!' },
        },
      },
      {
        id: 'Zelenia Roseblood Drop',
        type: 'StartsUsing',
        netRegex: { id: 'A9B2', source: 'Zelenia', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Rose AoEs' },
        },
      },
      {
        id: 'Zelenia Perfumed Quietus',
        type: 'StartsUsing',
        netRegex: { id: 'A856', source: 'Zelenia', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide — Mitigate & Heal!' },
        },
      },
      {
        id: 'Zelenia Stock Break',
        type: 'HeadMarker',
        netRegex: { id: '024E' },
        alertText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.target) }),
        outputStrings: {
          text: { en: 'Multi-Hit Stack on ${player} — Stay Stacked!' },
        },
      },
      {
        id: 'Zelenia Alexandrian Thunder III',
        type: 'HeadMarker',
        netRegex: { id: '0245' },
        condition: Conditions.targetIsYou(),
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Keep Moving — Drop Chasing Lightning Away from Party!' },
        },
      },
      {
        id: 'Zelenia Valorous Ascension',
        type: 'StartsUsing',
        netRegex: { id: 'A83E', source: 'Zelenia', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Watch Sequential Thorn Lines' },
        },
      },
      {
        id: 'Zelenia Thorned Catharsis',
        type: 'StartsUsing',
        netRegex: { id: 'A877', source: 'Zelenia', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Thorned Catharsis) — Mitigate' },
        },
      },
    ],
  });
})();
