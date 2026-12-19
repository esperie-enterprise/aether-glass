// Actionable strategy-augmented triggers & timeline for The Navel (Titan Normal, ZoneId: 1046)
// Preserves all upstream titan-nm.ts triggers & timelineTriggers, adding Geocrush, Landslide,
// Weight of the Land, Rock Buster, Rock Throw, and Earthen Fury callouts.
// All ability/effect IDs verified from upstream titan-nm.ts & titan-nm.txt.

(() => {
  Options.Triggers.push({
    id: 'TheNavel',
    zoneId: ZoneId.TheNavel ?? 1046,
    overrideTimelineFile: true,
    timelineFile: 'titan-nm.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        // Early Callout for Tank Cleave
        id: 'TitanNm Rock Buster',
        regex: /Rock Buster/,
        beforeSeconds: 5,
        response: Responses.tankCleave(),
      },
    ],
    triggers: [
      {
        id: 'TitanNm Tumult',
        type: 'Ability',
        netRegex: { id: '282', source: 'Titan', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide Stomps (Tumult) — Heal Party' },
        },
      },
      {
        // Gaol callout for both yourself and others
        id: 'TitanNm Gaols',
        type: 'GainsEffect',
        netRegex: { effectId: '124' },
        alertText: (data, matches, output) => {
          if (matches.target !== data.me)
            return output.breakGaolOn({ player: data.party.member(matches.target) });
          return output.gaolOnYou();
        },
        outputStrings: {
          breakGaolOn: { en: 'Break Granite Gaol on ${player} Fast!' },
          gaolOnYou: { en: 'Granite Gaol on YOU — Wait for Party to Break' },
        },
      },
      {
        id: 'TitanNm Geocrush',
        type: 'StartsUsing',
        netRegex: { id: '28B', source: 'Titan', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Geocrush — Stand Near Edge (Inside Red Ring), Arena Shrinking!' },
        },
      },
      {
        id: 'TitanNm Landslide',
        type: 'StartsUsing',
        netRegex: { id: '28A', source: 'Titan', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line AoE (Landslide) — Knockback Off Edge!' },
        },
      },
      {
        id: 'TitanNm Weight Of The Land',
        type: 'StartsUsing',
        netRegex: { id: '284', source: 'Titan', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Ground Puddles (Weight of the Land)!' },
        },
      },
      {
        id: 'TitanNm Rock Buster Cleave',
        type: 'Ability',
        netRegex: { id: '281', source: 'Titan', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Tank Cleave (Rock Buster) — Stay Behind Titan' },
        },
      },
      {
        id: 'TitanNm Rock Throw',
        type: 'Ability',
        netRegex: { id: '285', source: 'Titan', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Granite Gaol Incoming — Burn Gaol & Dodge Landslide' },
        },
      },
      {
        id: 'TitanNm Earthen Fury',
        type: 'StartsUsing',
        netRegex: { id: '28C', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Phase Raidwide (Earthen Fury) — Mitigate & Heal!' },
        },
      },
    ],
  });
})();
