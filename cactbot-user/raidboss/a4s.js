// Actionable strategy-augmented triggers & timeline for Alexander - The Burden of the Father (Savage) (ZoneId: 452)
// Preserves 100% of upstream a4s.ts triggers (fixing Discoid infoText condition & Carnage F63 ID) and adds full phase callouts.
// All ability, effect, headmarker IDs and combatant names verified from upstream a4s.ts & a4s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheBurdenOfTheFatherSavage',
    zoneId: ZoneId.AlexanderTheBurdenOfTheFatherSavage ?? 452,
    overrideTimelineFile: true,
    timelineFile: 'a4s.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'A4S Hydrothermal Missile',
        regex: /Hydrothermal Missile/,
        beforeSeconds: 5,
        suppressSeconds: 5,
        response: Responses.tankCleave(),
      },
    ],
    triggers: [
      {
        id: 'A4S Discoid Cast',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: 'F61', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Discoid Orbs Spawning — Intercept Orbs for Marked Player' },
        },
      },
      {
        id: 'A4S Discoid Marker',
        type: 'HeadMarker',
        netRegex: { id: '00AE' },
        alertText: (data, matches, output) => {
          if (data.me === matches.target)
            return output.orbsOnYou();
        },
        infoText: (data, matches, output) => {
          if (data.me !== matches.target)
            return output.orbsOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          orbsOn: { en: 'Intercept Orbs for ${player}!' },
          orbsOnYou: { en: 'Orbs on YOU — Hold Position, Teammates Intercept!' },
        },
      },
      {
        id: 'A4S Seed Of The Sky',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: '13D0', capture: false },
        suppressSeconds: 3,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Falling Ground Circles (Seed of the Sky)' },
        },
      },
      {
        id: 'A4S Stun Leg',
        type: 'LosesEffect',
        netRegex: { effectId: '27' },
        condition: (data) => data.CanStun(),
        alertText: (_data, matches, output) => output.text({ name: matches.target }),
        outputStrings: {
          text: { en: 'Stun ${name} Now (Interrupt Perpetual Ray)!' },
        },
      },
      {
        id: 'A4S Perpetual Ray',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: ['F5F', 'F5D', '13B6'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Tankbuster (Perpetual Ray) — Mitigate & Tank Swap!' },
        },
      },
      {
        id: 'A4S Emergency Quarantine',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: 'F62', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Quarantine Incoming — Kill Add Inside Cage Quickly' },
        },
      },
      {
        id: 'A4S Mortal Revolution',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: '13E7', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Mortal Revolution) — Mitigate & Heal!' },
        },
      },
      {
        id: 'A4S Carnage',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: 'F63', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Laser Tethers (Carnage) — Intercept & Keep Separated' },
        },
      },
      {
        id: 'A4S Dolls Spawn',
        type: 'AddedCombatant',
        netRegex: { name: ['Straf Doll', 'Jagd Doll'], capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Straf & Jagd Dolls Spawned — Burn Straf, Manage Jagd Dolls' },
        },
      },
      {
        id: 'A4S Judgment Nisi A',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: 'F64' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nisi A (Blue) on YOU — Avoid Nisi B & Pass Carefully!' },
        },
      },
      {
        id: 'A4S Judgment Nisi B',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: 'F65' },
        condition: Conditions.targetIsYou(),
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Nisi B (Red) on YOU — Avoid Nisi A & Pass Carefully!' },
        },
      },
      {
        id: 'A4S Carnage Zero',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: 'F5E', capture: false },
        response: Responses.spread('alert'),
      },
      {
        id: 'A4S Royal Pentacle',
        type: 'StartsUsing',
        netRegex: { source: 'The Manipulator', id: 'F66', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Royal Pentacle — Pop Steam Orbs (Nisi Match / Sacrifice)!' },
        },
      },
    ],
  });
})();
