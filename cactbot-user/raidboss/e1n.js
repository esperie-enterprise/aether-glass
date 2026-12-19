// Actionable strategy-augmented triggers & timeline for Eden's Gate: Resurrection (E1N Eden Prime, ZoneId: 849)
// Preserves all 8 existing triggers + adds Vice of Vanity/Apathy raid alerts, Delta Attack, Pure Beam,
// Paradise Lost, Guardian add mechanics (Paradisal Dive, Mana Slice, Mana Burst, Unto Dust), and Eternal Breath.
// All ability/headmarker/tether IDs verified from upstream e1n.ts and e1n.txt.

(() => {
  Options.Triggers.push({
    id: 'EdensGateResurrection',
    zoneId: ZoneId.EdensGateResurrection ?? 849,
    overrideTimelineFile: true,
    timelineFile: 'e1n.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'E1N Eden\'s Gravity',
        type: 'StartsUsing',
        netRegex: { id: '3D94', source: 'Eden Prime', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Gravity Raidwide (Drops Party to Half HP) — Heal Up!' },
        },
      },
      {
        id: 'E1N Fragor Maximus',
        type: 'StartsUsing',
        netRegex: { id: '3DA4', source: 'Eden Prime', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate & Prepare for Guardian Adds!' },
        },
      },
      {
        id: 'E1N Dimensional Shift',
        type: 'StartsUsing',
        netRegex: { id: '3D9C', source: 'Eden Prime', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Arena Shift Raidwide — Mitigate & Watch Floor Hazards' },
        },
      },
      {
        id: 'E1N Eden\'s Flare',
        type: 'StartsUsing',
        netRegex: { id: '3D97', source: 'Eden Prime', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get IN Under Boss (Donut AoE!)' },
        },
      },
      {
        id: 'E1N Vice of Vanity',
        type: 'StartsUsing',
        netRegex: { id: '44E4', source: 'Eden Prime', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Lasers Coming — Party Stay Clear of Tanks' },
        },
      },
      {
        id: 'E1N Vice of Vanity You',
        type: 'Tether',
        netRegex: { id: '0011', target: 'Eden Prime' },
        condition: (data, matches) => data.me === matches.source,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tank Laser on YOU — Point Away From Party & Other Tank!' },
        },
      },
      {
        id: 'E1N Spear Of Paradise',
        type: 'StartsUsing',
        netRegex: { id: '3DA1', source: 'Eden Prime' },
        response: Responses.tankBuster(),
      },
      {
        id: 'E1N Vice of Apathy',
        type: 'StartsUsing',
        netRegex: { id: '44E5', source: 'Eden Prime', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Puddle Markers Coming — Drop Outside, Then Run Under Boss' },
        },
      },
      {
        id: 'E1N Vice of Apathy Mark',
        type: 'HeadMarker',
        netRegex: { id: '001C' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Puddle on YOU — Drop on Outer Edge, Then Run Middle!' },
        },
      },
      {
        // 10.5 second cast, warn 6 seconds ahead so folks bait outside then move behind.
        id: 'E1N Pure Light',
        type: 'StartsUsing',
        netRegex: { id: '3DA3', source: 'Eden Prime', capture: false },
        delaySeconds: 4.5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get BEHIND Boss in Corner (Room-Wide Frontal Cleave!)' },
        },
      },
      {
        id: 'E1N Delta Attack',
        type: 'StartsUsing',
        netRegex: { id: '44EA', source: 'Eden Prime', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get OUT to Safe Corners & Spread (Point-Blank + Cross + Spread!)' },
        },
      },
      {
        id: 'E1N Pure Beam',
        type: 'StartsUsing',
        netRegex: { id: '3D9D', source: 'Eden Prime', capture: false },
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Orb Lasers — Bait Away From Party & Watch Electric Edge!' },
        },
      },
      {
        id: 'E1N Paradise Lost',
        type: 'StartsUsing',
        netRegex: { id: '3D9F', source: 'Eden Prime', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dropping Puddles — Keep Moving & Dodge Beams' },
        },
      },
      {
        id: 'E1N Paradisal Dive',
        type: 'StartsUsing',
        netRegex: { id: '3DA9', source: 'Guardian of Paradise', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Guardian Adds Landing — Tanks Separate & Face Outward!' },
        },
      },
      {
        id: 'E1N Mana Slice',
        type: 'StartsUsing',
        netRegex: { id: '3DA6', source: 'Guardian of Paradise', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Tank Cleave (Mana Slice) — Mitigate & Keep Facing Out' },
        },
      },
      {
        id: 'E1N Mana Burst',
        type: 'StartsUsing',
        netRegex: { id: '3DA7', source: 'Guardian of Paradise', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Raidwide (Mana Burst) — Mitigate & Heal' },
        },
      },
      {
        id: 'E1N Unto Dust',
        type: 'StartsUsing',
        netRegex: { id: '3DA8', source: 'Guardian of Paradise', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'ADD ENRAGE (Unto Dust) — Burn Guardians Immediately!' },
        },
      },
      {
        id: 'E1N Eternal Breath',
        type: 'StartsUsing',
        netRegex: { id: '3DA5', source: 'Eden Prime', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Phase Raidwide (Eternal Breath) — Shield & Mitigate!' },
        },
      },
    ],
  });
})();
