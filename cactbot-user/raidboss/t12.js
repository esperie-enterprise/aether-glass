// Actionable strategy-augmented triggers & timeline for The Final Coil of Bahamut - Turn 3 (T12, ZoneId: 195)
// Preserves all 7 upstream t12.ts triggers & phase tracking, adding Brand of Purgatory,
// Flames of Unforgiveness pass alert, Redfire intercept, Flames of Rebirth, Rebirth, and Fountain of Fire.
// All ability/effect/headmarker IDs verified from upstream t12.ts & t12.txt.

(() => {
  Options.Triggers.push({
    id: 'TheFinalCoilOfBahamutTurn3',
    zoneId: ZoneId.TheFinalCoilOfBahamutTurn3 ?? 195,
    overrideTimelineFile: true,
    timelineFile: 't12.txt',
    initData: () => ({
      phase: 0,
    }),
    triggers: [
      {
        id: 'T12 Phase 3',
        type: 'Ability',
        netRegex: { id: 'B96', source: 'Phoenix', capture: false },
        sound: 'Long',
        alertText: (data, _matches, output) =>
          data.phase < 3 ? output.phase3() : output.dance(),
        run: (data) => {
          data.phase = 3;
        },
        outputStrings: {
          phase3: { en: 'Phase 3 Adds — Kill Reviving Bennus Apart from Each Other!' },
          dance: { en: 'Dodge Phoenix-Egi Charges & Redfire Plumes!' },
        },
      },
      {
        id: 'T12 Bennu',
        type: 'AddedCombatant',
        netRegex: { name: 'Bennu', capture: false },
        condition: (data) => data.phase <= 2,
        delaySeconds: 55,
        durationSeconds: 4.5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bennu Add Spawning Soon — Pull Away from Previous Corpses!' },
        },
      },
      {
        id: 'T12 Revelation',
        type: 'StartsUsing',
        netRegex: { id: 'B87', source: 'Phoenix' },
        alertText: (data, matches, output) => {
          if (matches.target === data.me)
            return output.revelationOnYou();
        },
        infoText: (data, matches, output) => {
          if (matches.target !== data.me)
            return output.awayFromPlayer({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          awayFromPlayer: { en: 'Revelation on ${player} — Stay Clear & Tank Swap!' },
          revelationOnYou: { en: 'Tankbuster (Revelation) on YOU — Mitigate & Tank Swap!' },
        },
      },
      {
        id: 'T12 Blackfire',
        type: 'StartsUsing',
        netRegex: { id: 'B8C', source: 'Phoenix', capture: false },
        suppressSeconds: 4,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blackfire — Spread Out to Drop Adds Away from Group!' },
        },
      },
      {
        id: 'T12 Whitefire',
        type: 'HeadMarker',
        netRegex: { id: '0020' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Whitefire on YOU — Drop Circle on a Blackfire Add (Shrink It)!' },
        },
      },
      {
        id: 'T12 Bluefire',
        type: 'HeadMarker',
        netRegex: { id: '0021' },
        condition: Conditions.targetIsYou(),
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Bluefire on YOU — Drop Away from Boss, Designated Grab Debuff!' },
        },
      },
      {
        // Chain Of Purgatory
        id: 'T12 Chain',
        type: 'GainsEffect',
        netRegex: { effectId: '24D' },
        alertText: (data, matches, output) => {
          if (matches.target === data.me)
            return output.chainOnYou();
        },
        infoText: (data, matches, output) => {
          if (matches.target !== data.me)
            return output.chainOn({ player: data.party.member(matches.target) });
        },
        outputStrings: {
          chainOn: { en: 'Brand/Chain on ${player} — Prepare to Pass on Unforgiveness' },
          chainOnYou: { en: 'Brand/Chain on YOU — Pass to Partner on Flames of Unforgiveness!' },
        },
      },
      {
        id: 'T12 Brand Of Purgatory',
        type: 'Ability',
        netRegex: { id: 'B88', source: 'Phoenix', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Brand of Purgatory Active — Pass Debuff Before Flames of Unforgiveness' },
        },
      },
      {
        id: 'T12 Flames Of Unforgiveness',
        type: 'StartsUsing',
        netRegex: { id: 'B8B', source: 'Phoenix', capture: false },
        suppressSeconds: 4,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flames of Unforgiveness — PASS Brand of Purgatory Now & Shield!' },
        },
      },
      {
        id: 'T12 Redfire',
        type: 'Ability',
        netRegex: { id: 'B93', source: 'Phoenix', capture: false },
        suppressSeconds: 4,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Redfire Orb — Player with Bluefire Debuff Intercept It!' },
        },
      },
      {
        id: 'T12 Flames Of Rebirth',
        type: 'Ability',
        netRegex: { id: ['B98', 'B99', 'B9A'], source: 'Phoenix', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide (Flames of Rebirth) — Mitigate & Heal!' },
        },
      },
      {
        id: 'T12 Rebirth',
        type: 'StartsUsing',
        netRegex: { id: 'C88', source: 'Phoenix', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 4 Transition (Rebirth) — Heavy Raidwide, Mitigate & Heal!' },
        },
      },
      {
        id: 'T12 Fountain Of Fire',
        type: 'Ability',
        netRegex: { id: 'B9C', source: 'Phoenix', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fountain of Fire — Rotate Standing in Circle to Soak Ticks!' },
        },
      },
    ],
  });
})();
