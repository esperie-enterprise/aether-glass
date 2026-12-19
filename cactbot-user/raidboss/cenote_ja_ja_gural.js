// AetherGlass — Cenote Ja Ja Gural (Zone 1209, Patch 7.05 Dawntrail Treasure Dungeon)
// Additive strategy augmentation for Bull Apollyon, Golden Molter, and chamber adds.

Options.Triggers.push({
  id: 'AetherCenoteJaJaGural',
  zoneId: ZoneId.CenoteJaJaGural,
  mergeWithUpstream: true,
  triggers: [
    // ---------------- Bull Apollyon ----------------
    {
      id: 'Cenote Ja Ja Bull Apollyon Flame Blade',
      type: 'StartsUsing',
      netRegex: { id: ['9569', '956A'], source: 'Bull Apollyon', capture: false },
      suppressSeconds: 3,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Line -> Step In After First' } },
    },
    {
      id: 'Cenote Ja Ja Bull Apollyon Crossfire Blade',
      type: 'StartsUsing',
      netRegex: { id: ['956D', '956E'], source: 'Bull Apollyon', capture: false },
      suppressSeconds: 3,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Go Intercardinal (Dodge Cross)' } },
    },
    {
      id: 'Cenote Ja Ja Bull Apollyon Blazing Breath',
      type: 'StartsUsing',
      netRegex: { id: '9571', source: 'Bull Apollyon', capture: false },
      response: Responses.awayFromFront(),
    },
    {
      id: 'Cenote Ja Ja Bull Apollyon Blazing Blast',
      type: 'StartsUsing',
      netRegex: { id: '9573', source: 'Bull Apollyon', capture: false },
      suppressSeconds: 3,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Spread / Dodge Fire Circles' } },
    },

    // ---------------- Golden Molter ----------------
    {
      id: 'Cenote Ja Ja Golden Molter Crypsis',
      type: 'StartsUsing',
      netRegex: { id: ['9579', '957A'], source: 'Golden Molter', capture: false },
      suppressSeconds: 3,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Boss Stealth — Watch Leap & Get Behind!' } },
    },
    {
      id: 'Cenote Ja Ja Golden Molter Vasoconstrictor',
      type: 'StartsUsing',
      netRegex: { id: ['957C', '95BF'], source: 'Golden Molter', capture: false },
      suppressSeconds: 4,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Expanding Poison Puddles — Dodge' } },
    },
    {
      id: 'Cenote Ja Ja Golden Molter Aetherial Light',
      type: 'StartsUsing',
      netRegex: { id: '957E', source: 'Golden Molter', capture: false },
      response: Responses.awayFromFront(),
    },
    {
      id: 'Cenote Ja Ja Golden Molter Golden Radiance',
      type: 'StartsUsing',
      netRegex: { id: '9580', source: 'Golden Molter', capture: false },
      suppressSeconds: 3,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Baited Circles' } },
    },

    // ---------------- Chamber Trash Mechanics ----------------
    {
      id: 'Cenote Ja Ja Trash Spin',
      type: 'StartsUsing',
      netRegex: { id: ['9587', '95AD', '95B7'], capture: false },
      suppressSeconds: 2,
      response: Responses.getOut(),
    },
    {
      id: 'Cenote Ja Ja Trash Incendiary Circle',
      type: 'StartsUsing',
      netRegex: { id: '95B8', capture: false },
      suppressSeconds: 2,
      response: Responses.getIn(),
    },
    {
      id: 'Cenote Ja Ja Trash Right Wingblade',
      type: 'StartsUsing',
      netRegex: { id: '95AE', capture: false },
      suppressSeconds: 2,
      response: Responses.goLeft(),
    },
    {
      id: 'Cenote Ja Ja Trash Left Wingblade',
      type: 'StartsUsing',
      netRegex: { id: '95AF', capture: false },
      suppressSeconds: 2,
      response: Responses.goRight(),
    },
    {
      id: 'Cenote Ja Ja Trash Pollen Corona',
      type: 'StartsUsing',
      netRegex: { id: '959A', capture: false },
      suppressSeconds: 2,
      response: Responses.getOut(),
    },
  ],
});
