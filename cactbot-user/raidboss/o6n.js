// Actionable strategy-augmented triggers & timeline for Sigmascape V2.0 Normal (O6N - Demon Chadarnook, ZoneId: 749)
// Preserves all 4 upstream triggers and adds actionable Painting Duty Action counters (Fire/Earth/Water/Wind), Possession, Materialize, Demonic Spout, Easterly, and Flash Gale.
// All ability, headmarker, tether, and combatant IDs verified from upstream o6n.ts & o6n.txt.

(() => {
  Options.Triggers.push({
    id: 'SigmascapeV20',
    zoneId: ZoneId.SigmascapeV20 ?? 749,
    overrideTimelineFile: true,
    timelineFile: 'o6n.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'O6N Flash Fire Prep',
        regex: /Flash Fire/,
        beforeSeconds: 6,
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fire Painting — Paint Water (Blue) with Duty Action for Fire Resist!' },
        },
      },
      {
        id: 'O6N Earthquake Prep',
        regex: /Earthquake/,
        beforeSeconds: 6,
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Earth Painting — Paint Plane (Black) with Duty Action to Hover!' },
        },
      },
      {
        id: 'O6N Demonic Wave Prep',
        regex: /Demonic Wave/,
        beforeSeconds: 7,
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Water Painting — Paint Rock (Yellow) & Hide Behind Boulder!' },
        },
      },
      {
        id: 'O6N Demonic Typhoon Prep',
        regex: /Demonic Typhoon/,
        beforeSeconds: 6,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wind Painting — Paint Typhon (Pink) to Blow Away Wind Adds!' },
        },
      },
      {
        id: 'O6N Demonic Spout Prep',
        regex: /Demonic Spout/,
        beforeSeconds: 4,
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Demonic Spout — Dodge Water Puddles x2!' },
        },
      },
      {
        id: 'O6N Flash Gale Prep',
        regex: /Flash Gale/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flash Gale — Spread / Dodge Wind AoEs!' },
        },
      },
    ],
    triggers: [
      {
        id: 'O6N Demonic Howl',
        type: 'StartsUsing',
        netRegex: { id: '282C', source: 'Demon Chadarnook', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Demonic Howl) — Mitigate & Heal!' },
        },
      },
      {
        id: 'O6N Demonic Shear',
        type: 'StartsUsing',
        netRegex: { id: '282A', source: 'Demon Chadarnook' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Tankbuster (Demonic Shear) on YOU — Mitigate!' },
          onOther: { en: 'Tankbuster on ${player} — Mitigate / Heal!' },
        },
      },
      {
        id: 'O6N Demonic Pain',
        type: 'Tether',
        // 0001 = far enough, 0039 = too close
        netRegex: { id: ['0001', '0039'] },
        condition: (data, matches) => data.me === matches.target || data.me === matches.source,
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tether on YOU — Stretch Away from Boss!' },
        },
      },
      {
        id: 'O6N Demonic Stone',
        type: 'HeadMarker',
        netRegex: { id: '0001' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Chasing AoE on YOU — Run Away & Drop Along Edge!' },
        },
      },
      {
        id: 'O6N Possession',
        type: 'Ability',
        netRegex: { id: '2803', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boss Possessing Painting — Use Counter-Canvas Duty Action!' },
        },
      },
      {
        id: 'O6N Materialize',
        type: 'Ability',
        netRegex: { id: '282D', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Materialize — Watch Paintings & Dodge Clones!' },
        },
      },
      {
        id: 'O6N Demonic Spout Followup',
        type: 'Ability',
        netRegex: { id: '2835', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Move — Second Water Spout Incoming!' },
        },
      },
      {
        id: 'O6N Easterly Adds',
        type: 'AddedCombatant',
        netRegex: { name: 'Easterly', capture: false },
        suppressSeconds: 8,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Easterly Wind Adds — Dodge Orbs or Blow Away with Typhon!' },
        },
      },
      {
        id: 'O6N Release',
        type: 'Ability',
        netRegex: { id: '2804', source: 'Demon Chadarnook', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Painting Released — Return to Center & Boss!' },
        },
      },
    ],
  });
})();
