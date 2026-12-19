// Actionable strategy-augmented triggers & timeline for The Crown of the Immaculate (Innocence Normal, ZoneId: 846)
// Preserves all 9 existing triggers + adds Heavenly Host, Daybreak, Guiding Light, Exalted Wing,
// Winged Reprobation, Holy Trinity, Rightful Reprobation, Reprobation, Flaming Sword, and God Ray.
// All ability/headmarker IDs verified from upstream innocence.ts and innocence.txt.

(() => {
  Options.Triggers.push({
    id: 'TheCrownOfTheImmaculate',
    zoneId: ZoneId.TheCrownOfTheImmaculate ?? 846,
    overrideTimelineFile: true,
    timelineFile: 'innocence.txt',
    initData: () => ({}),
    triggers: [
      {
        id: 'Inno Realmrazer',
        type: 'StartsUsing',
        netRegex: { id: '3E9A', source: 'Innocence', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Realmrazer) — Mitigate & Heal' },
        },
      },
      {
        id: 'Inno Heavenly Host',
        type: 'StartsUsing',
        netRegex: { id: '3E95', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Adds Spawning — Tank Grab & Burn Adds' },
        },
      },
      {
        id: 'Inno Daybreak',
        type: 'StartsUsing',
        netRegex: { id: '3E9D', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Ground Circle AoEs!' },
        },
      },
      {
        id: 'Inno Enthrall',
        type: 'StartsUsing',
        netRegex: { id: '3E99', source: 'Innocence', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'LOOK AWAY From Boss + Soak Towers!' },
        },
      },
      {
        id: 'Inno Guiding Light',
        type: 'StartsUsing',
        netRegex: { id: '3E96', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Adds Buffed — Burn Adds & Heal' },
        },
      },
      {
        id: 'Inno Exalted Wing',
        type: 'StartsUsing',
        netRegex: { id: '3E93', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Repeated Raidwide — Mitigate, Heal & Push Phase!' },
        },
      },
      {
        id: 'Inno Righteous Bolt',
        type: 'StartsUsing',
        netRegex: { id: '3EA3', source: 'Innocence' },
        response: Responses.tankBuster(),
      },
      {
        id: 'Inno Winged Reprobation',
        type: 'StartsUsing',
        netRegex: { id: '40BC', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Edge Swords — Dodge Straight Line AoEs!' },
        },
      },
      {
        id: 'Inno Holy Trinity',
        type: 'StartsUsing',
        netRegex: { id: '3EB3', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Sword Lines & Stand in Safe Gaps' },
        },
      },
      {
        id: 'Inno Soul And Body Right',
        type: 'StartsUsing',
        netRegex: { id: '3EB1', source: 'Innocence', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Rotating Lasers — Rotate Clockwise (Right)!' },
        },
      },
      {
        id: 'Inno Rightful Reprobation',
        type: 'StartsUsing',
        netRegex: { id: '3EB5', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Starburst Swords — Stand Between Lines & Watch Return!' },
        },
      },
      {
        id: 'Inno Reprobation',
        type: 'StartsUsing',
        netRegex: { id: '3ECB', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Swords Firing Back — Dodge Returning Line Paths!' },
        },
      },
      {
        id: 'Inno Reprobation Swords 2',
        type: 'StartsUsing',
        netRegex: { id: '3EDC', source: 'Innocence', capture: false },
        // 3 seconds cast time + 9.5 seconds until next sword.
        delaySeconds: 9.5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Returning Swords Soon — Move Out of Sword Lines!' },
        },
      },
      {
        id: 'Inno Shadowreaver',
        type: 'StartsUsing',
        netRegex: { id: '3EEA', source: 'Innocence', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Shadowreaver) — Mitigate & Heal' },
        },
      },
      {
        id: 'Inno Flaming Sword',
        type: 'StartsUsing',
        netRegex: { id: '4708', source: 'Innocence', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Ultimate Raidwide — Shield & Mitigate!' },
        },
      },
      {
        id: 'Inno God Ray',
        type: 'StartsUsing',
        netRegex: { id: '3EBE', source: 'Innocence', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Expanding Cone Beams — Stand in Gaps & Step Into Cleared Slices!' },
        },
      },
      {
        id: 'Inno Light Pillar',
        type: 'Ability',
        netRegex: { id: '38FC', source: 'Innocence', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Stack — Stack in Straight Line Together!' },
        },
      },
      {
        id: 'Inno Winged Drop Of Light',
        type: 'HeadMarker',
        netRegex: { id: '008A' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Spread Circle on YOU — Move Away From Party!' },
        },
      },
      {
        id: 'Inno Charge',
        type: 'StartsUsing',
        netRegex: { id: '3EC7', source: 'Innocence', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Beatific Vision — Run Far to Opposite Side of Boss Charge!' },
        },
      },
    ],
  });
})();
