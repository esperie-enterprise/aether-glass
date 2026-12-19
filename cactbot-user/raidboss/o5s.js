// Actionable strategy-augmented triggers & timeline for Sigmascape V1.0 Savage (O5S - Phantom Train, ZoneId: 752)
// Preserves all 7 upstream triggers and adds actionable Whistle, Saintly Beam, Acid Rain, Encumber, Add/Chimney, and Enrage callouts.
// All ability, headmarker, and combatant IDs verified from upstream o5s.ts & o5s.txt.

(() => {
  Options.Triggers.push({
    id: 'SigmascapeV10Savage',
    zoneId: ZoneId.SigmascapeV10Savage ?? 752,
    overrideTimelineFile: true,
    timelineFile: 'o5s.txt',
    resetWhenOutOfCombat: false,
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'O5S Knockback Whistle',
        regex: /Knockback Whistle/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Whistle — Stand Behind Ghost Box or Use Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'O5S Crossing Whistle',
        regex: /Crossing Whistle/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crossing Whistle — Watch Ghost Lanes & Dodge Across!' },
        },
      },
      {
        id: 'O5S Tether Whistle',
        regex: /Tether Whistle/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tether Whistle — Bait Tethered Ghost into Saintly Beam Light!' },
        },
      },
      {
        id: 'O5S Saintly Beam',
        regex: /Saintly Beam/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Saintly Beam — Aim Light on Extra Ghost Boxes (Keep Front Safe Box)!' },
        },
      },
      {
        id: 'O5S Acid Rain',
        regex: /Acid Rain/,
        beforeSeconds: 4,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Acid Rain) — Mitigate & Heal!' },
        },
      },
    ],
    triggers: [
      {
        id: 'O5S Stop Combat',
        type: 'RemovedCombatant',
        netRegex: { name: 'Phantom Train', capture: false },
        run: (data) => data.StopCombat(),
      },
      {
        id: 'O5S Doom Strike',
        type: 'StartsUsing',
        netRegex: { id: '28B1', source: 'Phantom Train' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Tankbuster (Doom Strike) on YOU — Mitigate & Stay Close!' },
          onOther: { en: 'Tankbuster on ${player} — Mitigate / Heal!' },
        },
      },
      {
        id: 'O5S Head On',
        type: 'StartsUsing',
        netRegex: { id: '28A4', source: 'Phantom Train', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity + Knockback (Head On) — Run to Back of Train!' },
        },
      },
      {
        id: 'O5S Diabolic Headlamp',
        type: 'StartsUsing',
        netRegex: { id: '28B2', source: 'Phantom Train', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Stack Center + Knockback — Stack Middle & Use Arm\'s Length!' },
        },
      },
      {
        id: 'O5S Diabolic Light',
        type: 'HeadMarker',
        netRegex: { id: '0001' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diabolic Light on YOU — Drop Proximity Marker at Back Corner!' },
        },
      },
      {
        id: 'O5S Diabolic Wind',
        type: 'HeadMarker',
        netRegex: { id: '0046' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diabolic Wind on YOU — Spread Away from Party!' },
        },
      },
      {
        id: 'O5S Remorse',
        type: 'AddedCombatant',
        netRegex: { name: 'Remorse', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Knockback Ghost (Remorse) — Hide Behind Box or Arm\'s Length / Surecast!' },
        },
      },
      {
        id: 'O5S Encumber',
        type: 'Ability',
        netRegex: { id: '28B6', source: 'Wroth Ghost', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ghost Boxes Dropped — Dodge Landing & Keep Front Box for Knockback!' },
        },
      },
      {
        id: 'O5S Add Phase',
        type: 'Ability',
        netRegex: { id: '28A7', source: 'Phantom Train', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Tanks Grab Ghosts & Burn Adds!' },
        },
      },
      {
        id: 'O5S Chimney Phase',
        type: 'Ability',
        netRegex: { id: '28B3', source: 'Phantom Train', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Train Cars Phase — Enter Assigned Car & Kill Your Ghost!' },
        },
      },
      {
        id: 'O5S Agony Ghost',
        type: 'AddedCombatant',
        netRegex: { name: 'Agony', capture: false },
        condition: (data) => data.role === 'tank' || data.role === 'healer',
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'T/H Ghost (Agony) — Kill Ghost & Exit Car!' },
        },
      },
      {
        id: 'O5S Malice Ghost',
        type: 'AddedCombatant',
        netRegex: { name: 'Malice', capture: false },
        condition: (data) => data.role === 'dps',
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'DPS Ghost (Malice) — Kill Ghost & Exit Car!' },
        },
      },
      {
        id: 'O5S Enrage',
        type: 'StartsUsing',
        netRegex: { id: '2A87', source: 'Phantom Train', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage (Saintly Beam) — Burn Boss Now!' },
        },
      },
    ],
  });
})();
