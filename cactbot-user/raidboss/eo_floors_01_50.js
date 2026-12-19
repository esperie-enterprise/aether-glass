// AetherGlass — Eureka Orthos Floors 1-50 (Bosses & Lethal Mobs)
// Additive coverage for Floors 1-50 bosses (Gancanagh, Cloning Node, Tiamat Clone, Twintania Clone) and dangerous mobs.

Options.Triggers.push({
  id: 'AetherEOFloors1To50',
  zoneId: [
    ZoneId.EurekaOrthosFloors1_10,
    ZoneId.EurekaOrthosFloors11_20,
    ZoneId.EurekaOrthosFloors21_30,
    ZoneId.EurekaOrthosFloors31_40,
    ZoneId.EurekaOrthosFloors41_50,
  ],
  mergeWithUpstream: true,
  triggers: [
    // ---------------- Floor 10-40 Bosses ----------------
    {
      id: 'EO Boss 10 Gancanagh Percussive Foin',
      type: 'StartsUsing',
      netRegex: { id: '7AF1', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Line AoE' } },
    },
    {
      id: 'EO Boss 10 Gancanagh Authoritative Shriek',
      type: 'StartsUsing',
      netRegex: { id: '7AF5', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Watch Mandragora Adds!' } },
    },
    {
      id: 'EO Boss 10 Gancanagh Mandrashock',
      type: 'StartsUsing',
      netRegex: { id: '7AF6', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'EO Boss 20 Cloning Node Jittering Glare',
      type: 'StartsUsing',
      netRegex: { id: '7C58', capture: false },
      response: Responses.getBehind(),
    },
    {
      id: 'EO Boss 20 Cloning Node Jittering Jounce',
      type: 'StartsUsing',
      netRegex: { id: ['7C59', '7C5A'], capture: false },
      suppressSeconds: 2,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Charge Line' } },
    },
    {
      id: 'EO Boss 20 Cloning Node Gyrating Glare',
      type: 'StartsUsing',
      netRegex: { id: '7C5B', capture: false },
      response: Responses.getOut(),
    },
    {
      id: 'EO Boss 20 Cloning Node Jittering Jab',
      type: 'StartsUsing',
      netRegex: { id: '7C5D' },
      response: Responses.tankBuster(),
    },
    {
      id: 'EO Boss 30 Tiamat Clone Whei Morn',
      type: 'StartsUsing',
      netRegex: { id: '7C67', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Chasing AoEs — Keep Moving!' } },
    },
    {
      id: 'EO Boss 30 Tiamat Clone Dark Megaflare',
      type: 'StartsUsing',
      netRegex: { id: '7C69', capture: false },
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Dodge Ground Circles' } },
    },
    {
      id: 'EO Boss 40 Twintania Clone Homing Laser / Squall',
      type: 'StartsUsing',
      netRegex: { id: ['7AE5', '7AE9'], capture: false },
      suppressSeconds: 3,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Bait & Dodge Circles' } },
    },

    // ---------------- Dangerous Mobs (Floors 1-50) ----------------
    {
      id: 'EO Low Self-detonate (10s 40y)',
      type: 'StartsUsing',
      netRegex: { id: '7E9A', capture: false },
      alarmText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Self-detonate (40y) — Kill / LoS / Stun!' } },
    },
    {
      id: 'EO Low Bombination (25y)',
      type: 'StartsUsing',
      netRegex: { id: ['7EA8', '7ECD'], capture: false },
      suppressSeconds: 2,
      alarmText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Bombination (25y) — Interrupt / LoS!' } },
    },
    {
      id: 'EO Low Frontal Cones & Breaths',
      type: 'StartsUsing',
      netRegex: { id: ['7E7A', '7E7E', '7E81', '7E86', '7E8F', '7E92', '7E94', '7E96', '7EA3', '7EBD', '7ED5', '7ED7'], capture: false },
      suppressSeconds: 2,
      response: Responses.awayFromFront(),
    },
    {
      id: 'EO Low Long Line Lasers',
      type: 'StartsUsing',
      netRegex: { id: ['7E78', '7E89', '7E8C', '7E9B', '7EA2', '7EA7', '7EBE', '7ECF', '7EDA'], capture: false },
      suppressSeconds: 2,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Long Line AoE — Sidestep!' } },
    },
    {
      id: 'EO Low Point-Blank Out',
      type: 'StartsUsing',
      netRegex: { id: ['7E83', '7E88', '7E8E', '7EAA', '7EAE', '7EBA', '7EC2', '7EC3', '801D'], capture: false },
      suppressSeconds: 2,
      response: Responses.getOut(),
    },
    {
      id: 'EO Low Sucker Draw-In',
      type: 'StartsUsing',
      netRegex: { id: '7EDD', capture: false },
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Draw-In -> Move Out!' } },
    },
    {
      id: 'EO Low Interruptible Casts',
      type: 'StartsUsing',
      netRegex: { id: ['7EB9', '7EF6', '802A', '8038', '818E', '818F'], capture: false },
      suppressSeconds: 2,
      response: Responses.interrupt(),
    },
    {
      id: 'EO Low Tankbusters (Terror Touch / Spiked Tail)',
      type: 'StartsUsing',
      netRegex: { id: ['7E85', '7EA6'] },
      response: Responses.tankBuster(),
    },
  ],
});
