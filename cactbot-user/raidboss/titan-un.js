// Actionable strategy-augmented triggers & timeline for The Navel (Unreal) (Titan Unreal, ZoneId: 953)
// Preserves all 7 existing triggers (5 timelineTriggers + 2 triggers) + adds Landslide, Weight of the Land,
// Geocrush, Bomb Boulders (pattern callouts), Rock Buster, Gaoler adds/casts, Earthen Fury, and Enrage.
// All ability/tether IDs verified from upstream titan-un.ts and titan-un.txt.

(() => {
  Options.Triggers.push({
    id: 'TheNavelUnreal',
    zoneId: ZoneId.TheNavelUnreal ?? 953,
    overrideTimelineFile: true,
    timelineFile: 'titan-un.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'TitanUn Mountain Buster',
        regex: /Mountain Buster/,
        beforeSeconds: 7,
        response: Responses.tankBuster(),
      },
      {
        id: 'TitanUn Mountain Buster Avoid',
        regex: /Mountain Buster/,
        beforeSeconds: 7,
        condition: (data) => data.role !== 'healer' && data.role !== 'tank',
        response: Responses.tankCleave(),
      },
      {
        id: 'TitanUn Rock Buster',
        regex: /Rock Buster/,
        beforeSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Frontal Tank Cleave (Rock Buster) — Keep Boss Faced Away' },
        },
      },
      {
        id: 'TitanUn Tumult',
        regex: /Tumult/,
        beforeSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Multi-Hit Raidwide (Tumult x4) — Mitigate & Heal' },
        },
      },
      {
        id: 'TitanUn Gaoler Adds',
        regex: /Gaoler Adds/,
        beforeSeconds: 1,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gaoler Adds (E/W) — Off-Tank Grab & Stack Together to Burn!' },
        },
      },
      {
        id: 'TitanUn Double Weight',
        regex: /Weight Of The Land 1/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Plumes Coming — Stack to Bait, Dodge Out Twice!' },
        },
      },
      {
        id: 'TitanUn Bombs One Side',
        regex: /Bury \(one side\)/,
        beforeSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Half-Arena Bombs — Move to Safe Side & Watch Landslide' },
        },
      },
      {
        id: 'TitanUn Bombs Clock',
        regex: /Bury \(clock\)/,
        beforeSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Clock Ring Bombs — Stand on Last Bomb, Step Center After Mid Explodes' },
        },
      },
      {
        id: 'TitanUn Bombs Rows',
        regex: /Bury \(row 1\)/,
        beforeSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '3-Row Bombs — Start Row 3, Move Into Row 1 After First Blast' },
        },
      },
      {
        id: 'TitanUn Bombs All',
        regex: /Bury \(all\)/,
        beforeSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Super Bombs (Full Arena) — Burn One Bomb to Make Safe Spot!' },
        },
      },
    ],
    triggers: [
      {
        // Doesn't seem like this happens twice, but let's be safe.
        id: 'TitanUn Rock Throw',
        type: 'Tether',
        netRegex: { id: '0007' },
        suppressSeconds: 1,
        alertText: (data, matches, output) => {
          if (matches.source === data.me || matches.target === data.me)
            return output.jailOnYou();
        },
        infoText: (data, matches, output) => {
          if (matches.source !== data.me && matches.target !== data.me)
            return output.jails();
        },
        outputStrings: {
          jailOnYou: { en: 'Jail on YOU — Healer Run Back / DPS Stand Behind Boss!' },
          jails: { en: 'Jails — Break DPS First, Hold Healer Until After Landslide!' },
        },
      },
      {
        id: 'TitanUn Upheaval',
        type: 'StartsUsing',
        // Five second cast time.
        netRegex: { source: 'Titan', id: '58F9', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback (Upheaval) — Stack Tight Under Boss or Use Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'TitanUn Landslide',
        type: 'StartsUsing',
        netRegex: { source: 'Titan', id: '58FA', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Landslide Lines (Knockback Off Edge!)' },
        },
      },
      {
        id: 'TitanUn Weight of the Land',
        type: 'StartsUsing',
        netRegex: { source: 'Titan', id: '58FE', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Plumes (Dodge Yellow Circles!)' },
        },
      },
      {
        id: 'TitanUn Geocrush',
        type: 'StartsUsing',
        netRegex: { source: 'Titan', id: '58FF', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Run to Arena Edge (Proximity AoE + Platform Shrinking!)' },
        },
      },
      {
        id: 'TitanUn Bomb Boulders',
        type: 'Ability',
        netRegex: { source: 'Bomb Boulder', id: '5AFB', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bomb Boulders Dropping — Stand by Last Bomb, Step Into First Cleared' },
        },
      },
      {
        id: 'TitanUn Gaoler Landslide',
        type: 'StartsUsing',
        netRegex: { source: 'Granite Gaoler', id: '5902', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Gaoler Add Landslides!' },
        },
      },
      {
        id: 'TitanUn Gaoler Tumult',
        type: 'StartsUsing',
        netRegex: { source: 'Granite Gaoler', id: '5903', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gaoler AoE (Tumult) — Burn Adds & Heal' },
        },
      },
      {
        id: 'TitanUn Earthen Fury',
        type: 'Ability',
        netRegex: { source: 'Titan', id: '5900', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Earthen Fury) — Mitigate & Heal!' },
        },
      },
      {
        id: 'TitanUn Upheaval Enrage',
        type: 'StartsUsing',
        netRegex: { source: 'Titan', id: '5901', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Upheaval) — Burn Boss Immediately!' },
        },
      },
    ],
  });
})();
