// Actionable gap-fill overlay for Futures Rewritten (Ultimate) (ZoneId: 1238)
// Uses mergeWithUpstream: true so ALL upstream P1-P4 triggers, solvers, and timeline remain untouched.
// Plugs P1-P4 missing raidwides/tankbusters/enrages plus complete Phase 5 (Pandora) coverage.
// All ability IDs verified directly from upstream futures_rewritten.txt.

(() => {
  Options.Triggers.push({
    id: 'FuturesRewrittenUltimate',
    zoneId: ZoneId.FuturesRewrittenUltimate ?? 1238,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'FRU P1 Burnished Glory Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9CC0', source: 'Fatebreaker', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 1 Enrage — Burn Fatebreaker!' },
        },
      },
      {
        id: 'FRU P2 Hallowed Ray Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D12', source: 'Usurper of Frost', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Party Line Stack — Mitigate (Hallowed Ray)' },
        },
      },
      {
        id: 'FRU P2 Light Rampant Raidwide Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D14', source: 'Usurper of Frost', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Light Rampant)' },
        },
      },
      {
        id: 'FRU P2 Absolute Zero Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D8D', source: 'Usurper of Frost', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 2 Enrage — Burn Usurper of Frost!' },
        },
      },
      {
        id: 'FRU Intermission Endless Ice Age Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D43', source: 'Ice Veil', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Intermission Enrage — Burn Ice Veil Below 50%!' },
        },
      },
      {
        id: 'FRU P3 Hells Judgment Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D49', source: 'Oracle of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '1 HP Drop — Heal to Full (Hell\'s Judgment)' },
        },
      },
      {
        id: 'FRU P3 Shell Crusher Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D5E', source: 'Oracle of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stack Middle (Shell Crusher)' },
        },
      },
      {
        id: 'FRU P4 Somber Dance Tankbuster Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['9D5B', '9D5C'], source: 'Oracle of Darkness', capture: false },
        suppressSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Tankbuster Bait — Furthest Then Closest (Somber Dance)' },
        },
      },
      {
        id: 'FRU P4 Quietus Raidwide Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D59', source: 'Oracle of Darkness', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Quietus)' },
        },
      },
      {
        id: 'FRU P4 Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['9D71', '9D35'], capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 4 Enrage — Burn Both Bosses!' },
        },
      },
      // --- Phase 5: Pandora ---
      {
        id: 'FRU P5 Fulgent Blade Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D72', source: 'Pandora', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Physical Raidwide -> Dodge Exalines (Fulgent Blade)' },
        },
      },
      {
        id: 'FRU P5 Akh Morn Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D76', source: 'Pandora', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light Party Stacks — Mitigate (Akh Morn)' },
        },
      },
      {
        id: 'FRU P5 Paradise Regained Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D7F', source: 'Pandora', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Paradise Regained — Prepare Wing Cleaves & Towers' },
        },
      },
      {
        id: 'FRU P5 Wings Dark and Light Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['9D29', '9D79'], source: 'Pandora', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Wing Cleave + Tank Swap + Towers (Wings Dark and Light)' },
        },
      },
      {
        id: 'FRU P5 Polarizing Strikes Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D7C', source: 'Pandora', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Light Party Line Stacks — Rotate Front (Polarizing Strikes)' },
        },
      },
      {
        id: 'FRU P5 Pandoras Box LB3 Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D86', source: 'Pandora', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pandora\'s Box — TANK LB3 + Heavy Mitigation!' },
        },
      },
      {
        id: 'FRU P5 Paradise Lost Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: '9D88', source: 'Pandora', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Enrage — Burn Pandora!' },
        },
      },
    ],
  });
})();
