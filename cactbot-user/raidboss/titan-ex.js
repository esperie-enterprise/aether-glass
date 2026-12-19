// Actionable strategy-augmented triggers & timeline for The Navel (Titan Extreme, ZoneId: 296)
// Preserves all upstream titan-ex.ts triggers & timelineTriggers, adding Geocrush, Landslide,
// Weight of the Land, Mountain Buster, Tumult, Bomb Boulders, Gaoler Adds, Earthen Fury, and Enrage.
// All ability/tether IDs verified from upstream titan-ex.ts & titan-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'TheNavelExtreme',
    zoneId: ZoneId.TheNavelExtreme ?? 296,
    overrideTimelineFile: true,
    timelineFile: 'titan-ex.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'TitanEx Mountain Buster',
        regex: /Mountain Buster/,
        beforeSeconds: 7,
        condition: (data) => data.role === 'healer' || data.role === 'tank',
        response: Responses.tankBuster(),
      },
      {
        id: 'TitanEx Mountain Buster Avoid',
        regex: /Mountain Buster/,
        beforeSeconds: 7,
        condition: (data) => data.role !== 'healer' && data.role !== 'tank',
        response: Responses.tankCleave(),
      },
      {
        id: 'TitanEx Tumult',
        regex: /Tumult/,
        beforeSeconds: 5,
        response: Responses.aoe(),
      },
      {
        id: 'TitanEx Gaoler Adds',
        regex: /Gaoler Adds/,
        beforeSeconds: 1,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gaoler Adds (E/W) — OT Grab & Burn Near Edge!' },
        },
      },
      {
        id: 'TitanEx Double Weight',
        regex: /Weight Of The Land 1/,
        beforeSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Double Weight of the Land — Dodge Twice!' },
        },
      },
    ],
    triggers: [
      {
        id: 'TitanEx Rock Throw',
        type: 'Tether',
        netRegex: { id: '0007' },
        suppressSeconds: 2,
        alertText: (data, matches, output) => {
          if (matches.source === data.me || matches.target === data.me)
            return output.jailOnYou();
        },
        infoText: (data, matches, output) => {
          if (matches.source !== data.me && matches.target !== data.me)
            return output.jails();
        },
        outputStrings: {
          jailOnYou: { en: 'Gaol on YOU — Healer Behind Titan, DPS to Back Edge!' },
          jails: { en: 'Granite Gaols — Break Healer Gaol First After Upheaval!' },
        },
      },
      {
        id: 'TitanEx Upheaval',
        type: 'StartsUsing',
        // Five second cast time.
        netRegex: { source: 'Titan', id: '5BA', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback (Upheaval) — Stack Tight Under Titan or Use Immunity!' },
        },
      },
      {
        id: 'TitanEx Geocrush',
        type: 'StartsUsing',
        netRegex: { id: '5C0', source: 'Titan', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Geocrush — Stand Near Edge (Inside Red Ring), Arena Shrinking!' },
        },
      },
      {
        id: 'TitanEx Landslide',
        type: 'StartsUsing',
        netRegex: { id: '5BB', source: 'Titan', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Multi-Way Landslide — Knockback Off Edge!' },
        },
      },
      {
        id: 'TitanEx Weight Of The Land',
        type: 'StartsUsing',
        netRegex: { id: '5BE', source: 'Titan', capture: false },
        suppressSeconds: 2,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Plumes (Weight of the Land) — Watch for Double!' },
        },
      },
      {
        id: 'TitanEx Mountain Buster Cleave',
        type: 'Ability',
        netRegex: { id: '5B8', source: 'Titan', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Buster Cleave (Mountain Buster) — Tank Swap at 2 Stacks!' },
        },
      },
      {
        id: 'TitanEx Tumult Stomps',
        type: 'Ability',
        netRegex: { id: '5B9', source: 'Titan', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Multi-Hit Raidwide (Tumult x4) — Heal Party' },
        },
      },
      {
        id: 'TitanEx Bomb Boulders',
        type: 'Ability',
        netRegex: { id: '41B', source: 'Bomb Boulder', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bomb Boulders — Stand on Last Bomb, Move into First Exploded!' },
        },
      },
      {
        id: 'TitanEx Gaoler Adds Spawn',
        type: 'AddedCombatant',
        netRegex: { name: 'Granite Gaoler', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gaoler Adds (E/W) — OT Grab & Kill Near Edge!' },
        },
      },
      {
        id: 'TitanEx Earthen Fury',
        type: 'Ability',
        netRegex: { id: '5C1', source: 'Titan', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Phase Raidwide (Earthen Fury) — Heal & Prepare for Adds!' },
        },
      },
      {
        id: 'TitanEx Upheaval Enrage',
        type: 'StartsUsing',
        netRegex: { id: '5C2', source: 'Titan', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ENRAGE (Upheaval) — Burn Titan!' },
        },
      },
    ],
  });
})();
