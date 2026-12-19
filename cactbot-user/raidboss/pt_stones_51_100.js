// AetherGlass — Pilgrim's Traverse Stones 51-100 (High-Floor Lethal Mobs)
// Additive coverage for uncovered Stones 51-100 lethal mobs (Spike Flail, Rainbow Road, Execution, Interrupts).

Options.Triggers.push({
  id: 'AetherPTStones51To100',
  zoneId: [
    ZoneId.PilgrimsTraverseStones51_60,
    ZoneId.PilgrimsTraverseStones61_70,
    ZoneId.PilgrimsTraverseStones71_80,
    ZoneId.PilgrimsTraverseStones81_90,
    ZoneId.PilgrimsTraverseStones91_100,
  ],
  mergeWithUpstream: true,
  triggers: [
    {
      id: 'PT Deep Spike Flail (25y Rear Cone)',
      type: 'StartsUsing',
      netRegex: { id: 'AEBE', capture: false },
      alarmText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Spike Flail (Rear Cone) — Go Front!' } },
    },
    {
      id: 'PT Deep Rainbow Road (15y)',
      type: 'StartsUsing',
      netRegex: { id: ['AEE3', 'AF15'], capture: false },
      suppressSeconds: 3,
      alarmText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Rainbow Road (15y) — Get Far Out!' } },
    },
    {
      id: 'PT Deep Execution (Lethal Hit)',
      type: 'StartsUsing',
      netRegex: { id: 'AEF5' },
      alarmText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Execution — Stun / Heavy Mitigate!' } },
    },
    {
      id: 'PT Deep Abyssal Transfixion',
      type: 'StartsUsing',
      netRegex: { id: 'AEED', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Abyssal Transfixion — Interrupt / Stun!' } },
    },
    {
      id: 'PT Deep Interruptible Buffs (Rhino Guard / Soil Coat / Schiltron)',
      type: 'StartsUsing',
      netRegex: { id: ['AEC3', 'AEC5', 'AEC9'], capture: false },
      suppressSeconds: 2,
      response: Responses.interrupt(),
    },
    {
      id: 'PT Deep Frontal Cones (Heavy Toss / Odious Air / Poison Mist)',
      type: 'StartsUsing',
      netRegex: { id: ['AEAE', 'AEB6', 'AEC0'], capture: false },
      suppressSeconds: 2,
      response: Responses.awayFromFront(),
    },
    {
      id: 'PT Deep Point-Blank Out (Charged Whisker / Serrated Spin / Deathtrap)',
      type: 'StartsUsing',
      netRegex: { id: ['AEAD', 'AEBD', 'AF33'], capture: false },
      suppressSeconds: 2,
      response: Responses.getOut(),
    },
    {
      id: 'PT Deep Line Dashes (Blazing Trail / Barreling Smash)',
      type: 'StartsUsing',
      netRegex: { id: ['AEB2', 'AEBA'], capture: false },
      suppressSeconds: 2,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Line Dash — Sidestep!' } },
    },
  ],
});
