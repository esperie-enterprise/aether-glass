// Actionable strategy-augmented triggers & timeline for The Navel (Titan Hard, ZoneId: 293)
// Preserves all upstream titan-hm.ts triggers & timelineTriggers, adding Geocrush, Landslide,
// Weight of the Land, Rock Throw, Bomb Boulders, Mountain Buster, Rock Buster, Tumult, and Earthen Fury.
// All ability/effect IDs verified from upstream titan-hm.ts & titan-hm.txt.

(() => {
  Options.Triggers.push({
    id: 'TheNavelHard',
    zoneId: ZoneId.TheNavelHard ?? 293,
    overrideTimelineFile: true,
    timelineFile: 'titan-hm.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'TitanHm Mountain Buster',
        regex: /Mountain Buster/,
        beforeSeconds: 7,
        condition: (data) => data.role === 'healer' || data.role === 'tank',
        response: Responses.tankBuster(),
      },
      {
        id: 'TitanHm Mountain Buster Avoid',
        regex: /Mountain Buster/,
        beforeSeconds: 7,
        condition: (data) => data.role !== 'healer' && data.role !== 'tank',
        response: Responses.tankCleave(),
      },
      {
        id: 'TitanHm Rock Buster',
        regex: /Rock Buster/,
        beforeSeconds: 6,
        response: Responses.tankCleave(),
      },
      {
        id: 'TitanHm Tumult',
        regex: /Tumult/,
        beforeSeconds: 5,
        response: Responses.aoe(),
      },
    ],
    triggers: [
      {
        id: 'TitanHm Damage Down',
        type: 'GainsEffect',
        netRegex: { effectId: '3E' },
        condition: (data) => data.CanCleanse(),
        infoText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.target) }),
        outputStrings: {
          text: { en: 'Esuna / Cleanse ${player} (Damage Down)' },
        },
      },
      {
        id: 'TitanHm Geocrush',
        type: 'StartsUsing',
        netRegex: { id: '555', source: 'Titan', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Geocrush — Stand Near Edge (Inside Red Ring), Arena Shrinking!' },
        },
      },
      {
        id: 'TitanHm Landslide',
        type: 'StartsUsing',
        netRegex: { id: '554', source: 'Titan', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line AoE (Landslide) — Knockback Off Edge!' },
        },
      },
      {
        id: 'TitanHm Weight Of The Land',
        type: 'StartsUsing',
        netRegex: { id: '552', source: 'Titan', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Ground Puddles (Weight of the Land)!' },
        },
      },
      {
        id: 'TitanHm Rock Throw',
        type: 'Ability',
        netRegex: { id: '285', source: 'Titan', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Granite Gaol — Burn Rock Immediately to Free Teammate!' },
        },
      },
      {
        id: 'TitanHm Bomb Boulders',
        type: 'Ability',
        netRegex: { id: '41B', source: 'Bomb Boulder', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bomb Boulders — Watch Drop Order & Move into First Exploded!' },
        },
      },
      {
        id: 'TitanHm Mountain Buster Cleave',
        type: 'Ability',
        netRegex: { id: '283', source: 'Titan', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Tank Buster Cleave (Mountain Buster) — Mitigate & Stay Behind!' },
        },
      },
      {
        id: 'TitanHm Rock Buster Cleave',
        type: 'Ability',
        netRegex: { id: '550', source: 'Titan', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Tank Cleave (Rock Buster) — Stay Behind Titan' },
        },
      },
      {
        id: 'TitanHm Tumult Stomps',
        type: 'Ability',
        netRegex: { id: '551', source: 'Titan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Multi-Hit Raidwide (Tumult) — Heal Party' },
        },
      },
      {
        id: 'TitanHm Earthen Fury',
        type: 'Ability',
        netRegex: { id: '556', source: 'Titan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Phase Raidwide (Earthen Fury) — Mitigate & Heal!' },
        },
      },
    ],
  });
})();
