// Windurst: The Third Walk (ZoneId 1368 — Patch 7.5 Echoes of Vana'diel Alliance Raid #3)
// Additive overlay (`mergeWithUpstream: true`): inherits ALL 132 upstream cactbot spatial & mechanical
// triggers (Shantotto Ley Line Collect + Circumscribed Fire, Superior Stone Crusher safe spots,
// Alexander Divine Spear triangle solver, Divine Arrow CW/CCW, Impartial Ruling Left/Right, Promathia,
// Shinryu, Hollow King) while adding 16 extra non-overlapping mechanic callouts.

Options.Triggers.push({
  id: 'WindurstThirdWalkExtras',
  zoneId: ZoneId.WindurstTheThirdWalk ?? 1368,
  mergeWithUpstream: true,
  triggers: [
    // Shantotto extras
    {
      id: 'Windurst Extra Shantotto Groundbreaking Quake',
      type: 'StartsUsing',
      netRegex: { id: 'C413', capture: false },
      suppressSeconds: 4,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Raidwide — Mitigate (Quake)' } },
    },
    {
      id: 'Windurst Extra Shantotto Meteoric Rhyme',
      type: 'StartsUsing',
      netRegex: { id: 'C406', capture: false },
      suppressSeconds: 4,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Meteors — Dodge Impacts & Mitigate' } },
    },

    // Alexander Resurrected extras
    {
      id: 'Windurst Extra Alexander Banishga IV',
      type: 'StartsUsing',
      netRegex: { id: 'C3F1', capture: false },
      suppressSeconds: 4,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Heavy Raidwide — Mitigate' } },
    },
    {
      id: 'Windurst Extra Alexander Radiant Sacrament',
      type: 'StartsUsing',
      netRegex: { id: 'C3DC', capture: false },
      suppressSeconds: 5,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Radiant Sacrament — Step Into Cleared Grid Tiles' } },
    },
    {
      id: 'Windurst Extra Alexander Perfect Defense',
      type: 'StartsUsing',
      netRegex: { id: 'C3E5', capture: false },
      suppressSeconds: 5,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Adds Phase — Kill Reinforcements & Avoid Lasers' } },
    },
    {
      id: 'Windurst Extra Alexander Divine Arrow Rings In To Out',
      type: 'StartsUsing',
      netRegex: { id: 'C3D3', capture: false },
      suppressSeconds: 4,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Rings Expanding Out — Start Out => Step In' } },
    },
    {
      id: 'Windurst Extra Alexander Divine Arrow Rings Out To In',
      type: 'StartsUsing',
      netRegex: { id: 'C3D8', capture: false },
      suppressSeconds: 4,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Rings Contracting In — Start Center => Step Out' } },
    },
    {
      id: 'Windurst Extra Alexander Gordius Shock',
      type: 'StartsUsing',
      netRegex: { id: 'C3E8', capture: false },
      suppressSeconds: 4,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Raidwide — Mitigate' } },
    },
    {
      id: 'Windurst Extra Alexander Reinforcements',
      type: 'StartsUsing',
      netRegex: { id: 'C3EA', capture: false },
      suppressSeconds: 5,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Burn Adds — Watch Directional Cleaves' } },
    },

    // Trash / Mini-boss extras
    {
      id: 'Windurst Extra Awzdei Optic Induration',
      type: 'StartsUsing',
      netRegex: { id: 'C3BA', capture: false },
      suppressSeconds: 4,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Look Away (Gaze!)' } },
    },

    // Promathia extras
    {
      id: 'Windurst Extra Promathia Empty Seed',
      type: 'StartsUsing',
      netRegex: { id: 'C4AD', capture: false },
      suppressSeconds: 4,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Empty Seed — Dodge Expanding Void Circles' } },
    },
    {
      id: 'Windurst Extra Promathia Deadly Rebirth Enrage',
      type: 'StartsUsing',
      netRegex: { id: 'C4AC', capture: false },
      alarmText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Burn Adds / Mitigate Heavy Raidwide!' } },
    },

    // Shinryu & Hollow King extras
    {
      id: 'Windurst Extra Shinryu Starflare',
      type: 'StartsUsing',
      netRegex: { id: ['BFE4', 'C016'], capture: false },
      suppressSeconds: 4,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Starflare — Dodge Expanding Star Circles' } },
    },
    {
      id: 'Windurst Extra Hollow King Burst',
      type: 'StartsUsing',
      netRegex: { id: 'C012', capture: false },
      suppressSeconds: 4,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Heavy Raidwide — Mitigate' } },
    },
    {
      id: 'Windurst Extra Hollow King Cosmic Flame',
      type: 'StartsUsing',
      netRegex: { id: 'C00E', capture: false },
      suppressSeconds: 4,
      infoText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Raidwide — Mitigate' } },
    },
    {
      id: 'Windurst Extra Hollow King Atomic Ray',
      type: 'StartsUsing',
      netRegex: { id: 'C00C', capture: false },
      suppressSeconds: 4,
      alertText: (_data, _matches, output) => output.text(),
      outputStrings: { text: { en: 'Spread / Dodge Atomic Ray Circles' } },
    },
  ],
});
