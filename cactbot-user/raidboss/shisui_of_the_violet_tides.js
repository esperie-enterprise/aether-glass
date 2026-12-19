// Actionable strategy-augmented triggers & timeline for Shisui of the Violet Tides (ZoneId: 1367)
// Preserves all 6 upstream triggers and adds actionable callouts for Amikiri, Ruby Princess, and Shisui Yohi.
// All ability, headmarker, and NPC IDs verified from upstream shisui_of_the_violet_tides.ts & .txt.

(() => {
  Options.Triggers.push({
    id: 'ShisuiOfTheVioletTides',
    zoneId: ZoneId.ShisuiOfTheVioletTides ?? 1367,
    overrideTimelineFile: true,
    timelineFile: 'shisui_of_the_violet_tides.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'Shisui Amikiri Sharp Strike',
        regex: /Sharp Strike/,
        beforeSeconds: 3,
        condition: (data) => data.role === 'tank',
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster (Sharp Strike) — Mitigate!' },
        },
      },
    ],
    triggers: [
      // -------------------------- Amikiri --------------------------
      {
        id: 'Shisui Amikiri Kamikiri Add',
        type: 'AddedCombatant',
        netRegex: { npcNameId: '6238' },
        suppressSeconds: 4,
        alertText: (_data, matches, output) => output.kill({ name: matches.name }),
        outputStrings: {
          kill: { en: 'Kill ${name} Add Quickly' },
        },
      },
      {
        id: 'Shisui Amikiri Digestive Fluid',
        type: 'HeadMarker',
        netRegex: { id: '000E' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread — Drop Water Puddle Away from Party' },
        },
      },
      {
        id: 'Shisui Amikiri Mucal Glob',
        type: 'Ability',
        netRegex: { source: 'Amikiri', id: '1F73', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Focus Amikiri Leg — Free Bound Player!' },
        },
      },
      {
        id: 'Shisui Amikiri Shuck',
        type: 'StartsUsing',
        netRegex: { source: 'Amikiri', id: '1F75', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Amikiri Leg Now (Interrupt Shuck)!' },
        },
      },

      // ----------------------- Ruby Princess -----------------------
      {
        id: 'Shisui Ruby Princess Seduce',
        type: 'StartsUsing',
        netRegex: { source: 'Ruby Princess', id: '1F7A', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get In Closed Box — Turn Old to Avoid Seduce!' },
        },
      },
      {
        id: 'Shisui Ruby Princess Coriolis Kick',
        type: 'StartsUsing',
        netRegex: { source: 'Ruby Princess', id: '1F7B', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Out of Boss Melee Range (Coriolis Kick)' },
        },
      },
      {
        id: 'Shisui Ruby Princess Abyssal Volcano',
        type: 'StartsUsing',
        netRegex: { source: 'Ruby Princess', id: '1F7C', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Away from Boss — Chasing AoEs Incoming' },
        },
      },
      {
        id: 'Shisui Ruby Princess Geothermal Flatulence',
        type: 'HeadMarker',
        netRegex: { id: '0001' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chasing AoE on YOU — Kite Cleanly Along Edge!' },
        },
      },
      {
        id: 'Shisui Ruby Princess Tornadogenesis',
        type: 'StartsUsing',
        netRegex: { source: 'Ruby Princess', id: '1F7F' },
        condition: (data, matches) => data.me === matches.target || data.role === 'healer',
        suppressSeconds: 5,
        response: Responses.tankBuster(),
      },

      // ------------------------ Shisui Yohi ------------------------
      {
        id: 'Shisui Shisui Yohi Naishi-No-Kami',
        type: 'AddedCombatant',
        netRegex: { npcNameId: '6244', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Naishi-No-Kami Adds Quickly!' },
        },
      },
      {
        id: 'Shisui Shisui Yohi Mad Stare',
        type: 'StartsUsing',
        netRegex: { source: 'Shisui Yohi', id: '1F82', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Look Away from Boss (Mad Stare)!' },
        },
      },
      {
        id: 'Shisui Shisui Yohi Thick Fog',
        type: 'StartsUsing',
        netRegex: { source: 'Shisui Yohi', id: '1F80', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Thick Fog — Dodge Moving Water Ripples & Dive!' },
        },
      },
      {
        id: 'Shisui Shisui Yohi Black Tide',
        type: 'StartsUsing',
        netRegex: { source: 'Shisui Yohi', id: '1F81', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Boss Line Dive (Black Tide)!' },
        },
      },
      {
        id: 'Shisui Shisui Yohi Foul Nail',
        type: 'StartsUsing',
        netRegex: { source: 'Shisui Yohi', id: '1F87' },
        condition: (data, matches) => data.me === matches.target || data.role === 'healer',
        suppressSeconds: 5,
        response: Responses.tankBuster(),
      },
    ],
  });
})();
