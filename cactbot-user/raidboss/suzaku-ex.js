// Actionable strategy-augmented triggers & timeline for Hells' Kier (Extreme, ZoneId: 811)
// Preserves all 9 upstream triggers and adds actionable callouts for Phase 1 birds/DDR,
// Phantom Flurry, Well of Flame, Simon Says runes, Close-Quarter Crescendo, and Incandescent Interlude.
// All ability and headmarker IDs verified from upstream suzaku-ex.ts & suzaku-ex.txt.

(() => {
  Options.Triggers.push({
    id: 'HellsKierExtreme',
    zoneId: ZoneId.HellsKierExtreme ?? 811,
    overrideTimelineFile: true,
    timelineFile: 'suzaku-ex.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'SuzakuEx Screams Of The Damned',
        type: 'StartsUsing',
        netRegex: { id: '32D2', source: 'Suzaku', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Screams of the Damned) — Mitigate' },
        },
      },
      {
        id: 'SuzakuEx Rout',
        type: 'StartsUsing',
        netRegex: { id: '32F0', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Line Dive (Rout) — Step Off Center Path!' },
        },
      },
      {
        id: 'SuzakuEx Rekindle',
        type: 'HeadMarker',
        netRegex: { id: '008B', capture: true },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rekindle Spread on YOU — Bait 1 Bird (P1) / Intercardinal (P2)!' },
        },
      },
      {
        id: 'SuzakuEx Fleeting Summer',
        type: 'StartsUsing',
        netRegex: { id: '32D3', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wide Cone AoE (Fleeting Summer)!' },
        },
      },
      {
        id: 'SuzakuEx Cremate',
        type: 'StartsUsing',
        netRegex: { id: '32D1', source: 'Suzaku', capture: true },
        response: Responses.tankBuster(),
      },
      {
        id: 'SuzakuEx Phoenix Down',
        type: 'StartsUsing',
        netRegex: { id: '3224', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Kill Scarlet Tail Feathers Quickly (Avoid Dying Bird AoEs)!' },
        },
      },
      {
        id: 'SuzakuEx Wing And A Prayer',
        type: 'StartsUsing',
        netRegex: { id: '32D4', source: 'Scarlet Tail Feather', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Feathers Exploding — Dodge Circle AoEs!' },
        },
      },
      {
        id: 'SuzakuEx Eternal Flame',
        type: 'StartsUsing',
        netRegex: { id: '3222', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'DDR Transition — Stand on Pads & Face Incoming Arrows!' },
        },
      },
      {
        id: 'SuzakuEx Scarlet Fever',
        type: 'StartsUsing',
        netRegex: { id: '32D9', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Phase Transition Raidwide — Shield & Mitigate (Center Hole Opens!)' },
        },
      },
      {
        id: 'SuzakuEx Southron Star',
        type: 'StartsUsing',
        netRegex: { id: '32DF', source: 'Suzaku', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Southron Star) — Mitigate' },
        },
      },
      {
        // Non-capturing because her initial castbar is self-targeted.
        id: 'SuzakuEx Phantom Flurry Buster',
        type: 'StartsUsing',
        netRegex: { id: '32DC', source: 'Suzaku', capture: false },
        alertText: (data, _matches, output) => {
          if (data.role === 'tank')
            return output.tankSwap();
          return output.party();
        },
        outputStrings: {
          tankSwap: { en: 'Multi-Hit Tank Buster (Phantom Flurry) — Mitigate & Swap!' },
          party: { en: 'Tank Buster Flurry — Stay Behind Boss for Cleave!' },
        },
      },
      {
        id: 'SuzakuEx Phantom Flurry Behind',
        type: 'Ability',
        netRegex: { id: '32DC', source: 'Suzaku', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss Now (180° Frontal Instant-Kill Cleave)!' },
        },
      },
      {
        id: 'SuzakuEx Scathing Net',
        type: 'HeadMarker',
        netRegex: { id: '00A1', capture: true },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'SuzakuEx Mesmerizing Melody',
        type: 'StartsUsing',
        netRegex: { id: '32DA', source: 'Suzaku', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Draw-In Pull — Stand Near Outer Edge or Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'SuzakuEx Ruthless Refrain',
        type: 'StartsUsing',
        netRegex: { id: '32DB', source: 'Suzaku', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Push — Stand Near Inner Hole or Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'SuzakuEx Well Of Flame',
        type: 'StartsUsing',
        netRegex: { id: '32E1', source: 'Suzaku', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wide Line Laser (Well of Flame) + Spread for Rekindle!' },
        },
      },
      {
        id: 'SuzakuEx Scarlet Hymn',
        type: 'StartsUsing',
        netRegex: { id: '3237', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Simon Says Runes — Watch Glowing Tile Order (Hotspots)!' },
        },
      },
      {
        id: 'SuzakuEx Close-Quarter Crescendo',
        type: 'StartsUsing',
        netRegex: { id: '32E4', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced March — Aim Arrow Into Safe Rune (Avoid Hole & Edge)!' },
        },
      },
      {
        id: 'SuzakuEx Incandescent Interlude',
        type: 'StartsUsing',
        netRegex: { id: '323C', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Towers + Knockback: Unmarked Soak Cardinals, Rekindle Intercardinals!' },
        },
      },
    ],
  });
})();
