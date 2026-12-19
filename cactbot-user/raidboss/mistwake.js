// Actionable strategy-augmented triggers & timeline for Mistwake (ZoneId: 1314)
// Preserves all 16 upstream mistwake.ts triggers + adds missing Amdusias & Thundergust Griffin mechanics.
// All ability IDs verified from upstream mistwake.ts & mistwake.txt.

(() => {
  Options.Triggers.push({
    id: 'mistwake',
    zoneId: ZoneId.Mistwake ?? 1314,
    overrideTimelineFile: true,
    timelineFile: 'mistwake.txt',
    initData: () => ({}),
    triggers: [
      // ----------------------- Treno Catoblepas -----------------------
      {
        id: 'Mistwake Treno Catoblepas Earthquake',
        type: 'StartsUsing',
        netRegex: { source: 'Treno Catoblepas', id: 'A93F', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Earthquake) — Mitigate' },
        },
      },
      {
        id: 'Mistwake Treno Catoblepas Thunder II',
        type: 'StartsUsing',
        netRegex: { source: 'Treno Catoblepas', id: 'A943', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Away from Rocks (Do Not Break Pillars!)' },
        },
      },
      {
        id: 'Mistwake Treno Catoblepas Bedeviling Light',
        type: 'StartsUsing',
        netRegex: { source: 'Treno Catoblepas', id: 'A942', capture: false },
        durationSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'HIDE Behind Rock Pillar (Line of Sight!)' },
        },
      },
      {
        id: 'Mistwake Treno Catoblepas Thunder III',
        type: 'StartsUsing',
        netRegex: { source: 'Treno Catoblepas', id: 'A941' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Mistwake Treno Catoblepas Ray of Lightning On You',
        type: 'StartsUsing',
        netRegex: { source: 'Treno Catoblepas', id: 'AF19' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Stack on YOU — Aim Laser Away from Rocks!' },
        },
      },
      {
        id: 'Mistwake Treno Catoblepas Ray of Lightning',
        type: 'StartsUsing',
        netRegex: { source: 'Treno Catoblepas', id: 'AF19' },
        condition: Conditions.targetIsNotYou(),
        alertText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.target) }),
        outputStrings: {
          text: { en: 'Line Stack Behind ${player} (Keep Off Rocks)' },
        },
      },
      {
        id: 'Mistwake Treno Catoblepas Petribreath',
        type: 'StartsUsing',
        netRegex: { source: 'Treno Catoblepas', id: 'A947', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (Untelegraphed Frontal Cone)' },
        },
      },

      // -------------------------- Amdusias --------------------------
      {
        id: 'Mistwake Treno Amdusias Thunderclap Concerto Behind',
        type: 'StartsUsing',
        netRegex: { source: 'Amdusias', id: 'B118', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (Wide Front/Side Cleave)' },
        },
      },
      {
        id: 'Mistwake Treno Amdusias Thunderclap Concerto Front',
        type: 'StartsUsing',
        netRegex: { source: 'Amdusias', id: 'B11D', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Go Front of Boss (Wide Rear/Side Cleave)' },
        },
      },
      {
        id: 'Mistwake Treno Amdusias Bio II',
        type: 'StartsUsing',
        netRegex: { source: 'Amdusias', id: 'B120', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Bio Bubbles Spawning — Watch Dash Paths' },
        },
      },
      {
        id: 'Mistwake Treno Amdusias Galloping Thunder',
        type: 'StartsUsing',
        netRegex: { source: 'Amdusias', id: 'B122', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '5x Boss Dashes — Avoid Charge Lanes & Popping Bubbles!' },
        },
      },
      {
        id: 'Mistwake Treno Amdusias Thunder IV',
        type: 'StartsUsing',
        netRegex: { source: 'Amdusias', id: 'B126', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide + Remaining Bubbles Explode' },
        },
      },
      {
        id: 'Mistwake Treno Amdusias Shockbolt',
        type: 'StartsUsing',
        netRegex: { source: 'Amdusias', id: 'B12C' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Mistwake Treno Amdusias Thunder III',
        type: 'StartsUsing',
        netRegex: { source: 'Amdusias', id: 'B129' },
        alertText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.target) }),
        outputStrings: {
          text: { en: 'Multi-Hit Stack x3 on ${player} — Stay Stacked!' },
        },
      },
      {
        id: 'Mistwake Treno Amdusias Thunder Spread',
        type: 'StartsUsing',
        netRegex: { source: 'Amdusias', id: 'B11F', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out in Safe Zone (Thunder)' },
        },
      },

      // ---------------------- Thundergust Griffin ----------------------
      {
        id: 'Mistwake Thundergust Griffin Thunderspark',
        type: 'StartsUsing',
        netRegex: { source: 'Thundergust Griffin', id: 'B0EB', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Avoid Arena Edge)' },
        },
      },
      {
        id: 'Mistwake Thundergust Griffin High Volts',
        type: 'StartsUsing',
        netRegex: { source: 'Thundergust Griffin', id: 'B0EC', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out (Drops Lightning Orbs)' },
        },
      },
      {
        id: 'Mistwake Thundergust Griffin Thundering Roar',
        type: 'StartsUsing',
        netRegex: { source: 'Thundergust Griffin', id: 'B0EF', capture: false },
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Lightning Orbs Activating — Move Into Safe Grid Pocket!' },
        },
      },
      {
        id: 'Mistwake Thundergust Griffin Storm Surge',
        type: 'StartsUsing',
        netRegex: { source: 'Thundergust Griffin', id: 'B0F3', capture: false },
        durationSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Storm Cloud Spawning on Edge — Watch Moving Lane' },
        },
      },
      {
        id: 'Mistwake Thundergust Griffin Electrifying Flight',
        type: 'StartsUsing',
        netRegex: { source: 'Shock Storm', id: 'B0F4', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Moving Storm Cloud Lane' },
        },
      },
      {
        id: 'Mistwake Thundergust Griffin Fulgurous Fall',
        type: 'StartsUsing',
        netRegex: { source: 'Thundergust Griffin', id: 'B0F5', capture: false },
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Center Knockback — Arm\'s Length / Angle Safe & Dodge Return Line!' },
        },
      },
      {
        id: 'Mistwake Thundergust Griffin Electrogenetic Force',
        type: 'StartsUsing',
        netRegex: { source: 'Thundergust Griffin', id: 'B0F8', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Step Out of Boss Return Line AoE' },
        },
      },
      {
        id: 'Mistwake Thundergust Griffin Golden Talons',
        type: 'StartsUsing',
        netRegex: { source: 'Thundergust Griffin', id: 'B0F9' },
        response: Responses.tankBuster(),
      },
    ],
  });
})();
