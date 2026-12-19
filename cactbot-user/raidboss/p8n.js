// Supplemental triggers for Abyssos: The Eighth Circle (P8N, ZoneId: 1087)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p8n.txt.

(() => {
  Options.Triggers.push({
    id: 'AbyssosTheEighthCircle',
    zoneId: ZoneId.AbyssosTheEighthCircle ?? 1087,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P8N Quadrupedal Crush',
        type: 'StartsUsing',
        netRegex: { id: '7904', source: 'Hephaistos', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Get Away from Boss Jump (Huge Point-Blank AoE!)' },
        },
      },
      {
        id: 'P8N Blazing Footfalls',
        type: 'StartsUsing',
        netRegex: { id: ['7900', '790A'], source: 'Hephaistos', capture: false },
        suppressSeconds: 6,
        durationSeconds: 7,
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Line Knockback => Chain Circle Knockbacks (Aim Toward Next Safe Spot!)' },
        },
      },
      {
        id: 'P8N Cthonic Vent Followups',
        type: 'StartsUsing',
        netRegex: { id: ['794D', '78F6'], source: 'Suneater', capture: false },
        suppressSeconds: 5,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Moving Serpent Circles!' },
        },
      },
      {
        id: 'P8N Gorgospit',
        type: 'StartsUsing',
        netRegex: { id: ['78FF', '6FD7'], source: ['Hephaistos', 'Illusory Hephaistos'], capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Dodge Line Laser (Gorgospit)!' },
        },
      },
    ],
  });
})();
