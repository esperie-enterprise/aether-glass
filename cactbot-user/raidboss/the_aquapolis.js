// AetherGlass — The Aquapolis (Zone 558, HW Treasure Dungeon)
// Additive strategy augmentation for Arges and Polis chamber bosses/adds.

Options.Triggers.push({
  id: 'AetherAquapolis',
  zoneId: ZoneId.TheAquapolis,
  mergeWithUpstream: true,
  triggers: [
    {
      id: 'Aquapolis Sucker',
      type: 'StartsUsing',
      netRegex: { id: '16C5', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Draw-In -> Move Out Immediately!' } },
    },
    {
      id: 'Aquapolis Flood',
      type: 'StartsUsing',
      netRegex: { id: '16C6', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'Aquapolis Water III',
      type: 'StartsUsing',
      netRegex: { id: '16C7', capture: false },
      suppressSeconds: 2,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Water Circles' } },
    },
    {
      id: 'Aquapolis Double Ray',
      type: 'StartsUsing',
      netRegex: { id: '16C9' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Aquapolis Wild Horn',
      type: 'StartsUsing',
      netRegex: { id: '16CB', capture: false },
      response: Responses.awayFromFront(),
    },
    {
      id: 'Aquapolis Banish III',
      type: 'StartsUsing',
      netRegex: { id: '16D9', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'Aquapolis Meteor Impact',
      type: 'StartsUsing',
      netRegex: { id: '195E', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Proximity AoE — Move Away' } },
    },
    {
      id: 'Aquapolis Sea of Flames',
      type: 'StartsUsing',
      netRegex: { id: '1968', capture: false },
      suppressSeconds: 3,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Fire Puddles' } },
    },
    {
      id: 'Aquapolis Divine Spark',
      type: 'StartsUsing',
      netRegex: { id: '1979', capture: false },
      response: Responses.lookAway('alarm'),
    },
    {
      id: 'Aquapolis Thunder III',
      type: 'StartsUsing',
      netRegex: { id: '1972', capture: false },
      response: Responses.getOut(),
    },
  ],
});
