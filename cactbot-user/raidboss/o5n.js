// Actionable strategy-augmented triggers & timeline for Sigmascape V1.0 Normal (O5N - Phantom Train, ZoneId: 748)
// Preserves all 9 upstream triggers and adds actionable Whistle, Saintly Beam, Encumber, Add Phase, Chimney, and Ghost Beams callouts.
// All ability, effect, headmarker, tether, and combatant IDs verified from upstream o5n.ts & o5n.txt.

(() => {
  Options.Triggers.push({
    id: 'SigmascapeV10',
    zoneId: ZoneId.SigmascapeV10 ?? 748,
    overrideTimelineFile: true,
    timelineFile: 'o5n.txt',
    resetWhenOutOfCombat: false,
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'O5N Crossing Whistle',
        regex: /Crossing Whistle/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Crossing Whistle — Watch Ghost Lanes & Dodge Across!' },
        },
      },
      {
        id: 'O5N Tether Whistle',
        regex: /Tether Whistle/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tether Whistle — Bait Tethered Ghost into Light Circle!' },
        },
      },
      {
        id: 'O5N Saintly Beam',
        regex: /Saintly Beam/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Saintly Beam — Aim Light onto Ghost Blocks / Away from Party!' },
        },
      },
    ],
    triggers: [
      {
        id: 'O5N Stop Combat',
        type: 'RemovedCombatant',
        netRegex: { name: 'Phantom Train', capture: false },
        run: (data) => data.StopCombat(),
      },
      {
        id: 'O5N Acid Rain',
        type: 'StartsUsing',
        netRegex: { source: 'Phantom Train', id: '28BB', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Raidwide (Acid Rain) — Mitigate & Heal!' },
        },
      },
      {
        id: 'O5N Doom Strike',
        type: 'StartsUsing',
        netRegex: { source: 'Phantom Train', id: '28A3' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.onYou();
          return output.onOther({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          onYou: { en: 'Tankbuster (Doom Strike) on YOU — Mitigate!' },
          onOther: { en: 'Tankbuster on ${player} — Mitigate / Heal!' },
        },
      },
      {
        id: 'O5N Head On',
        type: 'StartsUsing',
        netRegex: { id: '28A4', source: 'Phantom Train', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Proximity + Knockback (Head On) — Run to Back of Train!' },
        },
      },
      {
        id: 'O5N Diabolic Headlamp',
        type: 'StartsUsing',
        netRegex: { id: '28A6', source: 'Phantom Train', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Stack in Middle + Knockback — Stack Center!' },
        },
      },
      {
        id: 'O5N Ghost Tether',
        type: 'Tether',
        netRegex: { id: '0001' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ghost Tether on YOU — Bait Ghost into Glowing Light Circle!' },
        },
      },
      {
        id: 'O5N Diabolic Light',
        type: 'HeadMarker',
        netRegex: { id: '0001' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diabolic Light on YOU — Drop Proximity Marker at Back Corner!' },
        },
      },
      {
        id: 'O5N Diabolic Wind',
        type: 'HeadMarker',
        netRegex: { id: '0046' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diabolic Wind on YOU — Spread Away from Party!' },
        },
      },
      {
        id: 'O5N Throttle',
        type: 'GainsEffect',
        netRegex: { effectId: '3AA' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Throttle (Doom) on YOU — Touch a Ghost to Enter Car & Clear!' },
        },
      },
      {
        id: 'O5N Encumber',
        type: 'StartsUsing',
        netRegex: { id: '28AE', source: 'Wroth Ghost', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ghost Blocks Dropping — Dodge Landing Squares!' },
        },
      },
      {
        id: 'O5N Add Phase',
        type: 'Ability',
        netRegex: { id: '28A7', source: 'Phantom Train', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Add Phase — Tanks Grab Ghosts & Burn Adds!' },
        },
      },
      {
        id: 'O5N Diabolic Chimney',
        type: 'Ability',
        netRegex: { id: '28A9', source: 'Phantom Train', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Diabolic Chimney — Destroy Chimney Add Fast!' },
        },
      },
      {
        id: 'O5N Ghost Beams',
        type: 'Ability',
        netRegex: { id: '28AA', source: 'Phantom Train', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Ghost Beams — Dodge Glowing Circles & Clear Blocks!' },
        },
      },
    ],
  });
})();
