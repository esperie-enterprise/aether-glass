// AetherGlass — The Dungeons of Lyhe Ghiah (Zone 879, ShB Treasure Dungeon)
// Complete coverage for Final Chamber bosses Goliath & Alichino plus chamber adds.

Options.Triggers.push({
  id: 'AetherDungeonsOfLyheGhiah',
  zoneId: ZoneId.TheDungeonsOfLyheGhiah,
  mergeWithUpstream: true,
  triggers: [
    // ---------------- Final Chamber Boss: Goliath ----------------
    {
      id: 'Dungeons of Lyhe Ghiah Goliath Mechanical Blow',
      type: 'StartsUsing',
      netRegex: { id: '45D1' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Dungeons of Lyhe Ghiah Goliath Wellbore',
      type: 'StartsUsing',
      netRegex: { id: '45D2', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'Dungeons of Lyhe Ghiah Goliath Fount',
      type: 'StartsUsing',
      netRegex: { id: '45D3', capture: false },
      suppressSeconds: 3,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Puddles' } },
    },
    {
      id: 'Dungeons of Lyhe Ghiah Goliath Incinerate',
      type: 'StartsUsing',
      netRegex: { id: '45D4', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Dungeons of Lyhe Ghiah Goliath Accelerate',
      type: 'StartsUsing',
      netRegex: { id: '45D5' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Dungeons of Lyhe Ghiah Goliath Compress Line',
      type: 'StartsUsing',
      netRegex: { id: '45D6', capture: false },
      suppressSeconds: 2,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Line AoE' } },
    },
    {
      id: 'Dungeons of Lyhe Ghiah Goliath Compress Cross',
      type: 'StartsUsing',
      netRegex: { id: '45D7', capture: false },
      suppressSeconds: 2,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Go Intercardinal (Dodge Cross)' } },
    },

    // ---------------- Final Chamber Boss: Alichino ----------------
    {
      id: 'Dungeons of Lyhe Ghiah Alichino Knockout',
      type: 'StartsUsing',
      netRegex: { id: '45D8' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Dungeons of Lyhe Ghiah Alichino Heat Gaze Cone',
      type: 'StartsUsing',
      netRegex: { id: ['45D9', '45DE'], capture: false },
      suppressSeconds: 2,
      response: Responses.getBehind(),
    },
    {
      id: 'Dungeons of Lyhe Ghiah Alichino Heat Gaze Donut',
      type: 'StartsUsing',
      netRegex: { id: ['45DB', '45DF'], capture: false },
      suppressSeconds: 2,
      response: Responses.getIn(),
    },
    {
      id: 'Dungeons of Lyhe Ghiah Alichino Slapstick',
      type: 'StartsUsing',
      netRegex: { id: '45DA', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Dungeons of Lyhe Ghiah Alichino Maniacal Laughter',
      type: 'StartsUsing',
      netRegex: { id: '45DC', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Watch Doll Adds' } },
    },
    {
      id: 'Dungeons of Lyhe Ghiah Alichino Discordant Echo',
      type: 'StartsUsing',
      netRegex: { id: '45DD', capture: false },
      suppressSeconds: 3,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Circles' } },
    },
  ],
});
