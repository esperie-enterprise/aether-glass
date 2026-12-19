// AetherGlass — The Shifting Gymnasion Agonon (Zone 1123, EW Treasure Dungeon)
// Additive strategy augmentation covering missing Fire Horse, Coeurl, and boss raidwides.

Options.Triggers.push({
  id: 'AetherShiftingGymnasionAgonon',
  zoneId: ZoneId.TheShiftingGymnasionAgonon,
  mergeWithUpstream: true,
  triggers: [
    // ---------------- Missing Raidwides & Combos on Existing Bosses ----------------
    {
      id: 'Shifting Gymnasion Floral Haze',
      type: 'StartsUsing',
      netRegex: { id: '7DEB', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Gymnasion Earth Quaker Out Then In',
      type: 'StartsUsing',
      netRegex: { id: '7DF8', capture: false },
      response: Responses.outThenIn(),
    },
    {
      id: 'Shifting Gymnasion Meganereis Immersion',
      type: 'StartsUsing',
      netRegex: { id: '7E07', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Gymnasion Sphinx Molting Plumage',
      type: 'StartsUsing',
      netRegex: { id: '7E0A', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Gymnasion Acheloios Volcanic Howl',
      type: 'StartsUsing',
      netRegex: { id: '7E14', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Gymnasion Narkissos Beguiling Gas',
      type: 'StartsUsing',
      netRegex: { id: '7E4B', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Gymnasion Narkissos Putrid Breath',
      type: 'StartsUsing',
      netRegex: { id: '7E52', capture: false },
      response: Responses.awayFromFront(),
    },

    // ---------------- Missing Boss: Gymnasiou Hippomenes / Fire Horse (7E3E..7E49) ----------------
    {
      id: 'Shifting Gymnasion Flame Burst',
      type: 'StartsUsing',
      netRegex: { id: '7E3F' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Shifting Gymnasion Illusive Fire',
      type: 'StartsUsing',
      netRegex: { id: '7E40', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Watch Fire Clones' } },
    },
    {
      id: 'Shifting Gymnasion Flare',
      type: 'StartsUsing',
      netRegex: { id: '7E43', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Gymnasion Heat Blast',
      type: 'StartsUsing',
      netRegex: { id: '7E45', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Shifting Gymnasion Gallop',
      type: 'StartsUsing',
      netRegex: { id: '7E48', capture: false },
      suppressSeconds: 2,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Line Charge' } },
    },
    {
      id: 'Shifting Gymnasion Flame Blast',
      type: 'StartsUsing',
      netRegex: { id: '7E49', capture: false },
      suppressSeconds: 2,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Go Intercardinal (Dodge Cross)' } },
    },

    // ---------------- Missing Boss: Gymnasiou Coeurl / Electric Boss (7E54..7E64) ----------------
    {
      id: 'Shifting Gymnasion Gouge',
      type: 'StartsUsing',
      netRegex: { id: '7E55' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Shifting Gymnasion Dibrid Blaster',
      type: 'StartsUsing',
      netRegex: { id: '7E59', capture: false },
      response: Responses.awayFromFront(),
    },
    {
      id: 'Shifting Gymnasion Tetrabrid Blaster',
      type: 'StartsUsing',
      netRegex: { id: '7E5A', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Rotating Cones' } },
    },
    {
      id: 'Shifting Gymnasion Electric Whisker',
      type: 'StartsUsing',
      netRegex: { id: '7E60', capture: false },
      response: Responses.awayFromFront(),
    },
    {
      id: 'Shifting Gymnasion Thunderbolt',
      type: 'StartsUsing',
      netRegex: { id: '7E62' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Shifting Gymnasion Electric Burst',
      type: 'StartsUsing',
      netRegex: { id: '7E63', capture: false },
      response: Responses.aoe(),
    },
  ],
});
