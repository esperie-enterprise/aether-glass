// Actionable strategy-augmented triggers & timeline for Alexander - The Cuff of the Father (Savage) (ZoneId: 450)
// Preserves 100% of upstream a2s.ts triggers and adds Breakblock, Carpet Bomb, Jagd Doll, Wave & Enrage callouts.
// All ability IDs and combatant names verified from upstream a2s.ts & a2s.txt.

(() => {
  Options.Triggers.push({
    id: 'AlexanderTheCuffOfTheFatherSavage',
    zoneId: ZoneId.AlexanderTheCuffOfTheFatherSavage ?? 450,
    overrideTimelineFile: true,
    timelineFile: 'a2s.txt',
    initData: () => ({}),
    timelineTriggers: [
      {
        id: 'A2S Breakblock',
        regex: /(?:Brainhurt|Bodyhurt) Breakblock/,
        beforeSeconds: 10,
        suppressSeconds: 1,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stun Hardmind/Hardhelm Soon (Stop Defense Buff)' },
        },
      },
    ],
    triggers: [
      {
        id: 'A2S Brainhurt Breakblock',
        type: 'StartsUsing',
        netRegex: { source: 'Gordian Hardmind', id: 'FCC', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stun Gordian Hardmind Now (Magic Defense Buff)!' },
        },
      },
      {
        id: 'A2S Bodyhurt Breakblock',
        type: 'StartsUsing',
        netRegex: { source: 'Gordian Hardhelm', id: 'FCB', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stun Gordian Hardhelm Now (Physical Defense Buff)!' },
        },
      },
      {
        id: 'A2S Carpet Bomb',
        type: 'StartsUsing',
        netRegex: { source: 'King Gobtank G-IV', id: 'FDA', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Carpet Bomb — Move Away from Falling Bombs' },
        },
      },
      {
        id: 'A2S Bomb',
        type: 'AddedCombatant',
        netRegex: { name: 'Bomb', capture: false },
        suppressSeconds: 3,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bomb Dropped — Gobwalker Pull Away / Dodge Blast!' },
        },
      },
      {
        id: 'A2S Prey',
        type: 'Ability',
        netRegex: { source: 'Magitek Gobwidow G-IX', id: '1413' },
        condition: (data) => data.role === 'healer' || data.job === 'BLU',
        suppressSeconds: 10,
        infoText: (data, matches, output) =>
          output.text({ player: data.party.member(matches.target) }),
        outputStrings: {
          text: { en: 'Boomcannon Prey — Keep ${player} Topped & Shielded!' },
        },
      },
      {
        id: 'A2S Prey You',
        type: 'Ability',
        netRegex: { source: 'Magitek Gobwidow G-IX', id: '1413' },
        condition: Conditions.targetIsYou(),
        suppressSeconds: 10,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boomcannon on YOU — Stay High HP & Away from Party!' },
        },
      },
      {
        id: 'A2S Boomcannon',
        type: 'StartsUsing',
        netRegex: { source: 'Magitek Gobwidow G-IX', id: 'FD8', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Boomcannon Firing — Mitigate & Heal Prey Target' },
        },
      },
      {
        id: 'A2S Soldier Spawn',
        type: 'AddedCombatant',
        netRegex: { name: 'Gordian Soldier', capture: false },
        run: (data) => {
          delete data.bangyzoom;
        },
      },
      {
        id: 'A2S Bangyzoom',
        type: 'Ability',
        netRegex: { id: 'FD9', target: 'Gordian Soldier', capture: false },
        condition: (data) => !data.bangyzoom,
        suppressSeconds: 1,
        infoText: (_data, _matches, output) => output.text(),
        run: (data) => {
          data.bangyzoom = true;
        },
        outputStrings: {
          text: { en: 'Stun Gordian Soldier (Stop Charge)!' },
        },
      },
      {
        id: 'A2S Jagd Doll Kaltstrahl',
        type: 'StartsUsing',
        netRegex: { source: 'Jagd Doll', id: 'FD4', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Jagd Doll Cleave (Kaltstrahl) — Face Away from Party' },
        },
      },
      {
        id: 'A2S Jagd Doll Blitzstrahl',
        type: 'StartsUsing',
        netRegex: { source: 'Jagd Doll', id: 'FD6', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line AoE (Blitzstrahl) — Step Out of Path' },
        },
      },
      {
        id: 'A2S Gobwalker Spawn',
        type: 'AddedCombatant',
        netRegex: { name: 'Boomtype Magitek Gobwalker G-VII', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gobwalker Spawned — Pick Up & Drain/Burn!' },
        },
      },
      {
        id: 'A2S Gobwidow Spawn',
        type: 'AddedCombatant',
        netRegex: { name: 'Magitek Gobwidow G-IX', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Gobwidow(s) Spawned — Split Tanks & Watch Prey' },
        },
      },
      {
        id: 'A2S Jagd Doll Spawn',
        type: 'AddedCombatant',
        netRegex: { name: 'Jagd Doll', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Jagd Doll(s) Spawned — Pick Up & Burn Down' },
        },
      },
      {
        id: 'A2S Giant Bomb Enrage',
        type: 'AddedCombatant',
        netRegex: { name: 'Giant Bomb', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Giant Bomb Enrage — Burn Remaining Adds Now!' },
        },
      },
    ],
  });
})();
