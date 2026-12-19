// AetherGlass — The Hidden Canals of Uznair (Zone 725, SB Treasure Dungeon)
// Complete coverage for Chamber 7 Airavata and Chambers 1-6 Canal mini-bosses.

Options.Triggers.push({
  id: 'AetherHiddenCanalsOfUznair',
  zoneId: ZoneId.TheHiddenCanalsOfUznair,
  mergeWithUpstream: true,
  triggers: [
    // ---------------- Chamber 7 Final Boss: Airavata ----------------
    {
      id: 'Hidden Canals Airavata Hurl',
      type: 'StartsUsing',
      netRegex: { id: '26A3', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Targeted AoE' } },
    },
    {
      id: 'Hidden Canals Airavata Spin',
      type: 'StartsUsing',
      netRegex: { id: '26A4', capture: false },
      response: Responses.getBehind(),
    },
    {
      id: 'Hidden Canals Airavata Buffet',
      type: 'StartsUsing',
      netRegex: { id: '26A5' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Hidden Canals Airavata Barbarous Scream',
      type: 'StartsUsing',
      netRegex: { id: '26A6', capture: false },
      response: Responses.getOut(),
    },

    // ---------------- Shared Chambers 4-6 Canal Mini-Bosses ----------------
    {
      id: 'Hidden Canals Canal Scorpion Flying Press',
      type: 'StartsUsing',
      netRegex: { id: '2535', capture: false },
      suppressSeconds: 2,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Jump AoE' } },
    },
    {
      id: 'Hidden Canals Canal Scorpion Molten Silk',
      type: 'StartsUsing',
      netRegex: { id: ['2536', '2537', '2538'], capture: false },
      suppressSeconds: 2,
      response: Responses.getOut(),
    },
    {
      id: 'Hidden Canals Canal Wraith Shadow Flare',
      type: 'StartsUsing',
      netRegex: { id: '253A', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Hidden Canals Canal Wraith Scream',
      type: 'StartsUsing',
      netRegex: { id: '253B', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'Hidden Canals Canal Arachne Dark Spike',
      type: 'StartsUsing',
      netRegex: { id: '2543' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Hidden Canals Canal Arachne Shadow Burst',
      type: 'StartsUsing',
      netRegex: { id: '2545' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Hidden Canals Canal Arachne Frond Affeared',
      type: 'StartsUsing',
      netRegex: { id: '2546', capture: false },
      response: Responses.lookAway('alarm'),
    },
    {
      id: 'Hidden Canals Tail Swing',
      type: 'StartsUsing',
      netRegex: { id: '254E', capture: false },
      suppressSeconds: 2,
      response: Responses.getOut(),
    },
  ],
});
