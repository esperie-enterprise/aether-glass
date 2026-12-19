// Actionable strategy-augmented triggers & timeline for Hells' Kier Unreal (Suzaku, ZoneId: 1272)
// Preserves all 9 existing upstream triggers + adds Rout, Fleeting Summer, Phoenix Down,
// Wing And A Prayer, Eternal Flame, Scarlet Fever, Well Of Flame, Scarlet Hymn (Simon Says),
// Close-Quarter Crescendo, and Incandescent Interlude.
// All ability/headmarker IDs verified from upstream suzaku-un.ts and suzaku-un.txt.

(() => {
  Options.Triggers.push({
    id: 'HellsKierUnreal',
    zoneId: ZoneId.HellsKierUnreal ?? 1272,
    overrideTimelineFile: true,
    timelineFile: 'suzaku-un.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'SuzakuUn Screams Of The Damned',
        type: 'StartsUsing',
        netRegex: { id: 'A7FC', source: 'Suzaku', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Screams Of The Damned) — Mitigate & Heal' },
        },
      },
      {
        id: 'SuzakuUn Rout',
        type: 'StartsUsing',
        netRegex: { id: 'A813', source: 'Suzaku', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Off Center Line (Boss Charge) + Spread' },
        },
      },
      {
        id: 'SuzakuUn Rekindle',
        type: 'HeadMarker',
        netRegex: { id: '008B', capture: true },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread on YOU — Avoid Bird Corpses (Bait Assigned Bird Only)' },
        },
      },
      {
        id: 'SuzakuUn Fleeting Summer',
        type: 'StartsUsing',
        netRegex: { id: 'A7FD', source: 'Suzaku', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Wide Frontal Cone Cleave!' },
        },
      },
      {
        id: 'SuzakuUn Cremate',
        type: 'StartsUsing',
        netRegex: { id: 'A7FB', source: 'Suzaku', capture: true },
        response: Responses.tankBuster(),
      },
      {
        id: 'SuzakuUn Phoenix Down',
        type: 'StartsUsing',
        netRegex: { id: 'A7F0', source: 'Suzaku', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Burn Small Feather for Safe Spot => Revive & Kill Assigned Birds!' },
        },
      },
      {
        id: 'SuzakuUn Wing And A Prayer',
        type: 'StartsUsing',
        netRegex: { id: 'A7FE', source: 'Scarlet Tail Feather', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stand Where Small Feather Died — Avoid Feather Explosions!' },
        },
      },
      {
        id: 'SuzakuUn Eternal Flame',
        type: 'StartsUsing',
        netRegex: { id: 'A7EF', source: 'Suzaku', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'DDR Phase — Claim Pad & Face Arrow Direction When Orb Hits!' },
        },
      },
      {
        id: 'SuzakuUn Scarlet Fever',
        type: 'StartsUsing',
        netRegex: { id: 'A801', source: 'Suzaku', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Transition Raidwide — Mitigate & Heal (Center Pit Opens!)' },
        },
      },
      {
        id: 'SuzakuUn Southron Star',
        type: 'StartsUsing',
        netRegex: { id: 'A807', source: 'Suzaku', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Southron Star) — Mitigate & Heal' },
        },
      },
      {
        // Non-capturing because her initial castbar is self-targeted.
        id: 'SuzakuUn Phantom Flurry Buster',
        type: 'StartsUsing',
        netRegex: { id: 'A804', source: 'Suzaku', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster Flurry — Mitigate & Face Away!' },
        },
      },
      {
        id: 'SuzakuUn Phantom Flurry Behind',
        type: 'Ability',
        netRegex: { id: 'A804', source: 'Suzaku', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Behind Boss (180° Frontal Kick!)' },
        },
      },
      {
        id: 'SuzakuUn Well Of Flame',
        type: 'StartsUsing',
        netRegex: { id: 'A809', source: 'Suzaku', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move Out of Wide Line AoE (Well Of Flame)!' },
        },
      },
      {
        id: 'SuzakuUn Scathing Net',
        type: 'HeadMarker',
        netRegex: { id: '00A1', capture: true },
        response: Responses.stackMarkerOn(),
      },
      {
        id: 'SuzakuUn Mesmerizing Melody',
        type: 'StartsUsing',
        netRegex: { id: 'A802', source: 'Suzaku', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Draw-In — Get OUT to Outer Edge (Avoid Center Pit!)' },
        },
      },
      {
        id: 'SuzakuUn Ruthless Refrain',
        type: 'StartsUsing',
        netRegex: { id: 'A803', source: 'Suzaku', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback — Get IN Near Center (or Arm\'s Length / Surecast!)' },
        },
      },
      {
        id: 'SuzakuUn Scarlet Hymn',
        type: 'StartsUsing',
        netRegex: { id: 'A7F3', source: 'Suzaku', capture: false },
        suppressSeconds: 5,
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Simon Says — Watch Colored Floor Order & Step Into Cleared Tiles!' },
        },
      },
      {
        id: 'SuzakuUn Close-Quarter Crescendo',
        type: 'StartsUsing',
        netRegex: { id: 'A80B', source: 'Suzaku', capture: false },
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Forced March — Position Arrow Over Solid Floor (Avoid Edge & Pit!)' },
        },
      },
      {
        id: 'SuzakuUn Incandescent Interlude',
        type: 'StartsUsing',
        netRegex: { id: 'A7F6', source: 'Suzaku', capture: false },
        durationSeconds: 6,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4 Cardinal Towers + Knockback — Non-Marked Soak Towers, Marked Spread!' },
        },
      },
    ],
  });
})();
