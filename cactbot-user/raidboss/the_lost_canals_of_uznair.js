// AetherGlass — The Lost Canals of Uznair (Zone 712, SB Treasure Dungeon)
// Additive strategy augmentation for Chamber 7 Elemental Beasts & Chamber 4-6 mini-bosses.

Options.Triggers.push({
  id: 'AetherLostCanalsOfUznair',
  zoneId: ZoneId.TheLostCanalsOfUznair,
  mergeWithUpstream: true,
  triggers: [
    // ---------------- Chamber 7 Bosses: Flamebeast, Icebeast, Windbeast ----------------
    {
      id: 'Lost Canals Canal Flamebeast Incinerating Lahar',
      type: 'StartsUsing',
      netRegex: { id: '2551', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Lost Canals Canal Flamebeast Inferno Blast',
      type: 'StartsUsing',
      netRegex: { id: '2553', capture: false },
      response: Responses.awayFromFront(),
    },
    {
      id: 'Lost Canals Canal Icebeast Eyeshine',
      type: 'StartsUsing',
      netRegex: { id: '2555', capture: false },
      response: Responses.lookAway('alarm'),
    },
    {
      id: 'Lost Canals Canal Icebeast Absolute Zero',
      type: 'StartsUsing',
      netRegex: { id: '2556', capture: false },
      response: Responses.awayFromFront(),
    },
    {
      id: 'Lost Canals Canal Icebeast Rime Wreath',
      type: 'StartsUsing',
      netRegex: { id: '2575', capture: false },
      response: Responses.aoe(),
    },
    {
      id: 'Lost Canals Canal Windbeast Twister',
      type: 'StartsUsing',
      netRegex: { id: '2559', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Move — Avoid Twisters!' } },
    },

    // ---------------- Chamber 4-6 Mini-Bosses ----------------
    {
      id: 'Lost Canals Canal Scorpion Molten Silk',
      type: 'StartsUsing',
      netRegex: { id: ['2536', '2537', '2538'], capture: false },
      suppressSeconds: 2,
      response: Responses.getOut(),
    },
    {
      id: 'Lost Canals Canal Wraith Scream',
      type: 'StartsUsing',
      netRegex: { id: '253B', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'Lost Canals Canal Arachne Dark Spike',
      type: 'StartsUsing',
      netRegex: { id: '2543' },
      response: Responses.tankBuster(),
    },
    {
      id: 'Lost Canals Canal Arachne Shadow Burst',
      type: 'StartsUsing',
      netRegex: { id: '2545' },
      condition: Conditions.targetIsYou(),
      response: Responses.spread(),
    },
    {
      id: 'Lost Canals Canal Arachne Frond Affeared',
      type: 'StartsUsing',
      netRegex: { id: '2546', capture: false },
      response: Responses.lookAway('alarm'),
    },
    {
      id: 'Lost Canals Tail Swing',
      type: 'StartsUsing',
      netRegex: { id: '254E', capture: false },
      suppressSeconds: 2,
      response: Responses.getOut(),
    },
  ],
});
