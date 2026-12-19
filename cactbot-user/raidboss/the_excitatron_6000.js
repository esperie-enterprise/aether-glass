// AetherGlass — The Excitatron 6000 (Zone 1000, EW Treasure Dungeon)
// Additive strategy augmentation for Lucky Sphinx, Lucky Face, and chamber adds.

Options.Triggers.push({
  id: 'AetherExcitatron6000',
  zoneId: ZoneId.TheExcitatron6000,
  mergeWithUpstream: true,
  triggers: [
    // ---------------- Lucky Face ----------------
    {
      id: 'Excitatron Merry Go-round',
      type: 'StartsUsing',
      netRegex: { id: ['6D4F', '6D50'], capture: false },
      suppressSeconds: 2,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Face Flipping — Watch Next Cast!' } },
    },
    {
      id: 'Excitatron Heart on Fire II',
      type: 'StartsUsing',
      netRegex: { id: '6D54', capture: false },
      suppressSeconds: 2,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Fire Circles' } },
    },

    // ---------------- Lucky Sphinx (Missing Mechanics) ----------------
    {
      id: 'Excitatron Riddle of Flame',
      type: 'StartsUsing',
      netRegex: { id: '6D63', capture: false },
      alarmText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Pyretic — Stop Moving & Acting!' } },
    },
    {
      id: 'Excitatron Icedrop Blast',
      type: 'StartsUsing',
      netRegex: { id: '6D6B' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Excitatron Gold Thunder',
      type: 'StartsUsing',
      netRegex: { id: '6D6C', capture: false },
      response: Responses.outThenIn(),
    },
    {
      id: 'Excitatron Superheat',
      type: 'StartsUsing',
      netRegex: { id: '6D6F' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Excitatron Lightning Bolt',
      type: 'StartsUsing',
      netRegex: { id: '6D71', capture: false },
      suppressSeconds: 3,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Lightning Circles' } },
    },
    {
      id: 'Excitatron Crackling Current',
      type: 'StartsUsing',
      netRegex: { id: '6D73', capture: false },
      response: Responses.aoe(),
    },

    // ---------------- Chamber Trash / Mini-Bosses ----------------
    {
      id: 'Excitatron Artificial Plasma',
      type: 'StartsUsing',
      netRegex: { id: '6D81', capture: false },
      suppressSeconds: 2,
      response: Responses.aoe(),
    },
    {
      id: 'Excitatron Devouring Brand',
      type: 'StartsUsing',
      netRegex: { id: '6D82', capture: false },
      suppressSeconds: 2,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Go Intercardinal (Dodge Cross)' } },
    },
    {
      id: 'Excitatron Print Workers',
      type: 'StartsUsing',
      netRegex: { id: '6DBC', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Burn Adds' } },
    },
  ],
});
