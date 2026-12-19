// Supplemental triggers for AAC Cruiserweight M4 (Howling Blade Normal, ZoneId: 1262)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream r8n.txt.

(() => {
  Options.Triggers.push({
    id: 'AacCruiserweightM4',
    zoneId: ZoneId.AacCruiserweightM4 ?? 1262,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'R8N Bare Fangs',
        type: 'StartsUsing',
        netRegex: { id: 'A384', source: 'Howling Blade', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Watch Edge Fang Turrets — Dodge Sequential Line Lasers!' },
        },
      },
      {
        id: 'R8N Terrestrial Rage',
        type: 'StartsUsing',
        netRegex: { id: 'A386', source: 'Howling Blade', capture: false },
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Keep Moving — Bait & Dodge 3x Ground Puddles!' },
        },
      },
      {
        id: 'R8N Tactical Pack',
        type: 'StartsUsing',
        netRegex: { id: 'A37C', source: 'Howling Blade', capture: false },
        durationSeconds: 6,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Adds Phase — Burn Wolf of Stone & Wolf of Wind!' },
        },
      },
      {
        id: 'R8N Terrestrial Titans',
        type: 'StartsUsing',
        netRegex: { id: 'A935', source: 'Howling Blade', capture: false },
        suppressSeconds: 4,
        durationSeconds: 7,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Stone Pillars Spawning — Dodge Impact & Watch Fall Cracks!' },
        },
      },
      {
        id: 'R8N Titanic Pursuit',
        type: 'StartsUsing',
        netRegex: { id: ['A37B', 'A750'], source: 'Howling Blade', capture: false },
        suppressSeconds: 4,
        durationSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Pillars Toppling — Move Out of Falling Pillar Paths!' },
        },
      },
    ],
  });
})();
