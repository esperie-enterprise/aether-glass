// Actionable gap-fill overlay for The Cloud of Darkness (Chaotic) (ZoneId: 1241)
// Uses mergeWithUpstream: true so ALL upstream triggers, preambles, and timeline stay intact.

(() => {
  Options.Triggers.push({
    id: 'TheCloudOfDarknessChaotic',
    zoneId: ZoneId.TheCloudOfDarknessChaotic ?? 1241,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'Cloud Chaotic Flare Raidwide Warning',
        type: 'StartsUsing',
        netRegex: { id: '9E58', source: 'Cloud of Darkness', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Flares — Move Away from Corners / Mitigate',
          },
        },
      },
      {
        id: 'Cloud Chaotic Razing-volley Particle Beam',
        type: 'StartsUsing',
        netRegex: { id: '9E3F', source: 'Cloudlet of Darkness', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Dodge Cloudlet Line AoEs',
          },
        },
      },
      {
        id: 'Cloud Chaotic Evil Seed Raid Warning',
        type: 'StartsUsing',
        netRegex: { id: '9E2A', source: 'Stygian Shadow', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Brambles Incoming — Avoid Drop Tiles',
          },
        },
      },
      {
        id: 'Cloud Chaotic Feint Particle Beam Raid Warning',
        type: 'StartsUsing',
        netRegex: { id: '9E1D', source: 'Cloud of Darkness', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Chasing AoEs — Watch Tile Edges',
          },
        },
      },
      {
        id: 'Cloud Chaotic Deluge of Darkness Enrage',
        type: 'StartsUsing',
        netRegex: { id: '9E55', source: 'Cloud of Darkness', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: {
            en: 'Enrage — Burn Boss!',
          },
        },
      },
    ],
  });
})();
