// Actionable gap-fill overlay for Dancing Mad (Ultimate) (ZoneId: 1363)
// Uses mergeWithUpstream: true so ALL upstream P1-P4 triggers, solvers, and timeline remain untouched.
// Plugs P1-P4 enrages/raidwides plus complete Phase 5 (Ultima Kefka) mechanic coverage.
// All ability IDs verified directly from upstream dancing_mad.txt.

(() => {
  Options.Triggers.push({
    id: 'DancingMadUltimate',
    zoneId: ZoneId.DancingMadUltimate ?? 1363,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'DMU P1 and P4 Light of Judgment Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BABB', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage — Burn Kefka!' },
        },
      },
      {
        id: 'DMU P2 Light of Judgment Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BAE1', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 2 Enrage — Burn God Kefka!' },
        },
      },
      {
        id: 'DMU P3 Definition of Insanity Transition Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BAE2', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 3 Transition Raidwide — Mitigate (Definition of Insanity)' },
        },
      },
      {
        id: 'DMU P3 Earthquake Raidwide Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'C571', source: 'Chaos', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate & Prepare Accretion Heals (Earthquake)' },
        },
      },
      {
        id: 'DMU P3 Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['C258', 'C259', 'C61E', 'C61F'], source: ['Exdeath', 'Chaos'], capture: false },
        suppressSeconds: 5,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Phase 3 Enrage — Burn Boss!' },
        },
      },
      // --- Phase 5: Ultima Kefka ---
      {
        id: 'DMU P5 Ultima Repeater Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BB40', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: '4x Heavy Raidwide — Mitigate & Heal (Ultima Repeater)' },
        },
      },
      {
        id: 'DMU P5 Fell Forces Overlay',
        type: 'Ability',
        netRegex: { id: 'C652', source: 'Kefka', capture: false },
        suppressSeconds: 10,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Fell Forces — Shared Role Hits (Mitigate & Heal)' },
        },
      },
      {
        id: 'DMU P5 Flood Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'C13F', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Flood Sequence — Watch 4-Step Tells + Mitigate' },
        },
      },
      {
        id: 'DMU P5 Maddening Orchestra Overlay',
        type: 'StartsUsing',
        netRegex: { id: ['BB50', 'BB51'], source: 'Kefka', capture: false },
        suppressSeconds: 8,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate & Resolve Holy / Flare (Maddening Orchestra)' },
        },
      },
      {
        id: 'DMU P5 Celestriad Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BB42', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Celestriad — Heavy Raidwide + Prepare Elemental Towers' },
        },
      },
      {
        id: 'DMU P5 Catastrophic Choice Quake Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'C24E', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Out at Tower Soak (Quake / Chariot)' },
        },
      },
      {
        id: 'DMU P5 Catastrophic Choice Tornado Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'C24F', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'In at Tower Soak (Tornado / Dynamo)' },
        },
      },
      {
        id: 'DMU P5 Stray Apocalypse Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BB3B', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stray Apocalypse — Dodge 6x Exaflares' },
        },
      },
      {
        id: 'DMU P5 Stray Entropy Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BB3E', source: 'Kefka', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Heavy Raidwide — Mitigate (Stray Entropy)' },
        },
      },
      {
        id: 'DMU P5 Forsaken Sequence Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BB35', source: 'Kefka', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Forsaken Sequence — Mitigate, Dodge & Burn!' },
        },
      },
      {
        id: 'DMU P5 Forsaken Null Enrage Overlay',
        type: 'StartsUsing',
        netRegex: { id: 'BB3A', source: 'Kefka', capture: false },
        suppressSeconds: 10,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Final Enrage — Burn Kefka!' },
        },
      },
    ],
  });
})();
