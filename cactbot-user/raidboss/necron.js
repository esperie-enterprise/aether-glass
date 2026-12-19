// User triggers and timeline for The Ageless Necropolis (Necron Normal, ZoneId: 1295)
// Auto-loaded by cactbot from cactbot_user/raidboss/

Options.Triggers.push({
  id: 'TheAgelessNecropolis',
  zoneId: ZoneId.TheAgelessNecropolis ?? 1295,
  overrideTimelineFile: true,
  timelineFile: 'necron.txt',
  initData: () => ({}),
  triggers: [
    {
      id: 'Necron Fear of Death',
      type: 'StartsUsing',
      netRegex: { id: 'ADE9', source: 'Necron', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Necron Cold Grip',
      type: 'StartsUsing',
      // AE43 hits both sides; then ADEE hits West (x=94) after ADED or East (x=106) after ADEC.
      netRegex: { id: ['ADEC', 'ADED'], source: 'Necron' },
      alertText: (_data, matches, output) =>
        output.text({
          mid: output.middle(),
          side: output[matches.id === 'ADED' ? 'east' : 'west'](),
        }),
      outputStrings: {
        middle: Outputs.middle,
        east: Outputs.east,
        west: Outputs.west,
        text: {
          en: '${mid} => ${side}',
        },
      },
    },
    {
      id: 'Necron Blue Shockwave',
      type: 'HeadMarker',
      netRegex: { id: '0267' },
      condition: (data, matches) => {
        if (data.me === data.party?.idToName_?.[matches.data0])
          return true;
        return data.role === 'tank';
      },
      infoText: (_data, _matches, output) => output.tankBuster(),
      outputStrings: {
        tankBuster: Outputs.tankBuster,
      },
    },
    {
      id: 'Necron Memento Mori',
      type: 'StartsUsing',
      netRegex: { id: 'ADF4', source: 'Necron', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Avoid Center Line',
        },
      },
    },
    {
      id: 'Necron Soul Reaping Collect',
      type: 'HeadMarker',
      // 026D => ADF1/B07D (in), 026E => ADF2/B07E (out)
      netRegex: { id: ['026D', '026E'] },
      run: (data, matches) => {
        data.storedReaping = matches.id === '026D' ? 'in' : 'out';
      },
    },
    {
      id: 'Necron Aetherblight',
      type: 'StartsUsing',
      netRegex: { id: 'ADF0', source: 'Necron', capture: false },
      alertText: (data, _matches, output) => {
        const dir = data.storedReaping;
        data.storedReaping = undefined;
        if (dir === 'in')
          return output.in();
        if (dir === 'out')
          return output.out();
        return;
      },
      outputStrings: {
        in: Outputs.in,
        out: Outputs.out,
      },
    },
    {
      id: 'Necron Grand Cross',
      type: 'StartsUsing',
      netRegex: { id: 'ADF5', source: 'Necron', capture: false },
      response: Responses.bigAoe(),
    },
    {
      id: 'Necron Neutron Ring',
      type: 'StartsUsing',
      netRegex: { id: 'ADFA', source: 'Necron', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Necron Darkness of Eternity',
      type: 'StartsUsing',
      netRegex: { id: 'ADFD', source: 'Necron', capture: false },
      response: Responses.bigAoe(),
    },
    {
      id: 'Necron Mass Macabre',
      type: 'StartsUsing',
      netRegex: { id: 'AE04', source: 'Necron', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'Soak Towers',
        },
      },
    },
    {
      id: 'Necron Seasons of Blight',
      type: 'StartsUsing',
      netRegex: { id: 'B06E', source: 'Necron', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: {
        text: {
          en: 'In / Out x4',
        },
      },
    },
  ],
});
