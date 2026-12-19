// AetherGlass — The Shifting Altars of Uznair (Zone 794, SB Treasure Dungeon)
// Additive strategy augmentation for missing Altar boss mechanics.

Options.Triggers.push({
  id: 'AetherShiftingAltarsOfUznair',
  zoneId: ZoneId.TheShiftingAltarsOfUznair,
  mergeWithUpstream: true,
  triggers: [
    {
      id: 'Shifting Altars Ram',
      type: 'StartsUsing',
      netRegex: { id: '33CA' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Shifting Altars Tail Drive',
      type: 'StartsUsing',
      netRegex: { id: '33CD', capture: false },
      response: Responses.goFront(),
    },
    {
      id: 'Shifting Altars Center of Convection',
      type: 'StartsUsing',
      netRegex: { id: '33DE', capture: false },
      response: Responses.getIn(),
    },
    {
      id: 'Shifting Altars Raging Inferno',
      type: 'StartsUsing',
      netRegex: { id: '33E3', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Altars Ardent Caress',
      type: 'StartsUsing',
      netRegex: { id: '33E7', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Altars On the Properties of Gravity',
      type: 'StartsUsing',
      netRegex: { id: '3412' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Shifting Altars Thunderstorm',
      type: 'StartsUsing',
      netRegex: { id: '3413' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Shifting Altars On the Properties of Darkness',
      type: 'StartsUsing',
      netRegex: { id: '341C', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Altars Earthquake Inner',
      type: 'StartsUsing',
      netRegex: { id: '3422', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'Shifting Altars Earthquake Donut',
      type: 'StartsUsing',
      netRegex: { id: ['3420', '3421'], capture: false },
      suppressSeconds: 2,
      response: Responses.getIn(),
    },
    {
      id: 'Shifting Altars Bloodburst',
      type: 'StartsUsing',
      netRegex: { id: '3425', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Altars Tingle',
      type: 'StartsUsing',
      netRegex: { id: '3435', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'Shifting Altars Hypnotize',
      type: 'StartsUsing',
      netRegex: { id: '3438', capture: false },
      response: Responses.awayFromFront(),
    },
    {
      id: 'Shifting Altars Airavata Spin',
      type: 'StartsUsing',
      netRegex: { id: '343D', capture: false },
      response: Responses.getBehind(),
    },
    {
      id: 'Shifting Altars Barbarous Scream',
      type: 'StartsUsing',
      netRegex: { id: '343F', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'Shifting Altars Nitrospin',
      type: 'StartsUsing',
      netRegex: { id: '3455', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Altars Electric Burst',
      type: 'StartsUsing',
      netRegex: { id: '345E', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Altars Critical Rip',
      type: 'StartsUsing',
      netRegex: { id: '3463' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Shifting Altars Spark',
      type: 'StartsUsing',
      netRegex: { id: '3477', capture: false },
      response: Responses.getIn(),
    },
    {
      id: 'Shifting Altars Plasma Drop',
      type: 'StartsUsing',
      netRegex: { id: '3478', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Proximity AoE — Move Away' } },
    },
  ],
});
