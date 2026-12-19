// Actionable strategy-augmented triggers & timeline for Hells' Kier (Normal, ZoneId: 810)
// Preserves all 7 upstream triggers and adds actionable callouts for Phase 1 birds/DDR,
// Phantom Flurry cleave, Well of Flame, Hotspots, Incandescent Interlude, and Swoop.
// All ability, effect, and headmarker IDs verified from upstream suzaku.ts & suzaku.txt.

(() => {
  Options.Triggers.push({
    id: 'HellsKier',
    zoneId: ZoneId.HellsKier ?? 810,
    overrideTimelineFile: true,
    timelineFile: 'suzaku.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'Suzaku Cremate',
        type: 'StartsUsing',
        netRegex: { id: '3220', source: 'Suzaku' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Suzaku Screams Of The Damned',
        type: 'StartsUsing',
        netRegex: { id: '3221', source: 'Suzaku', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Screams of the Damned) — Mitigate' },
        },
      },
      {
        id: 'Suzaku Eternal Flame',
        type: 'StartsUsing',
        netRegex: { id: '3222', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Eternal Flame — Handle Birds / Prepare for DDR Dance Pads' },
        },
      },
      {
        id: 'Suzaku Fleeting Summer',
        type: 'StartsUsing',
        netRegex: { id: '3223', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wide Frontal Cone (Fleeting Summer)!' },
        },
      },
      {
        id: 'Suzaku Phoenix Down',
        type: 'StartsUsing',
        netRegex: { id: '3224', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Tail Feathers & Dodge Plume Circle AoEs!' },
        },
      },
      {
        id: 'Suzaku Wing And A Prayer',
        type: 'StartsUsing',
        netRegex: { id: '3225', source: 'Scarlet Plume', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Plumes Exploding — Dodge Circle AoEs!' },
        },
      },
      {
        id: 'Suzaku Primary Target',
        type: 'GainsEffect',
        netRegex: { effectId: '699' },
        condition: Conditions.targetIsYou(),
        suppressSeconds: 1,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bird Tether on YOU — Keep Away from Other Birds!' },
        },
      },
      {
        id: 'Suzaku Scarlet Fever',
        type: 'StartsUsing',
        netRegex: { id: '322C', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide — Mitigate (Center Hole Opens!)' },
        },
      },
      {
        id: 'Suzaku Southron Star',
        type: 'StartsUsing',
        netRegex: { id: '3234', source: 'Suzaku', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Southron Star) — Mitigate' },
        },
      },
      {
        id: 'Suzaku Phantom Flurry',
        type: 'StartsUsing',
        netRegex: { id: '3231', source: 'Suzaku' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Suzaku Phantom Flurry Behind',
        type: 'Ability',
        netRegex: { id: '3231', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss Now (180° Frontal Cleave)!' },
        },
      },
      {
        id: 'Suzaku Rekindle',
        type: 'HeadMarker',
        netRegex: { id: '3230' },
        condition: Conditions.targetIsYou(),
        response: Responses.spread(),
      },
      {
        id: 'Suzaku Rekindle Cast',
        type: 'StartsUsing',
        netRegex: { id: '3235', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Out for Fire Circles (Rekindle)!' },
        },
      },
      {
        id: 'Suzaku Ruthless Refrain',
        type: 'StartsUsing',
        netRegex: { id: '3230', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Push — Stand Near Inner Hole or Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'Suzaku Well Of Flame',
        type: 'StartsUsing',
        netRegex: { id: '3236', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wide Line Laser (Well of Flame)!' },
        },
      },
      {
        id: 'Suzaku Scarlet Hymn',
        type: 'StartsUsing',
        netRegex: { id: '3237', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Glowing Floor Quadrants (Hotspots Incoming)!' },
        },
      },
      {
        id: 'Suzaku Hotspot',
        type: 'StartsUsing',
        netRegex: { id: '3238', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Step Off Glowing Floor Quadrant (Hotspot)!' },
        },
      },
      {
        id: 'Suzaku Incandescent Interlude',
        type: 'StartsUsing',
        netRegex: { id: '323C', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Soak Towers (1 Player Each) — Marked Players Spread Out!' },
        },
      },
      {
        id: 'Suzaku Swoop',
        type: 'StartsUsing',
        netRegex: { id: '323B', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Boss Line Dive (Swoop)!' },
        },
      },
    ],
  });
})();
