// Supplemental triggers for Abyssos: The Seventh Circle (Savage) (P7S, ZoneId: 1086)
// Uses mergeWithUpstream: true so 100% of upstream triggers, solvers, and timeline are preserved.
// All ability IDs verified directly from upstream p7s.txt.

(() => {
  Options.Triggers.push({
    id: 'AbyssosTheSeventhCircleSavage',
    zoneId: ZoneId.AbyssosTheSeventhCircleSavage ?? 1086,
    mergeWithUpstream: true,
    triggers: [
      {
        id: 'P7S Immortal\'s Obol',
        type: 'StartsUsing',
        netRegex: { id: '780C', source: 'Agdistis', capture: false },
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Immortal\'s Obol — Move to Outer Edge!' },
        },
      },
      {
        id: 'P7S Blades of Attis',
        type: 'StartsUsing',
        netRegex: { id: '782F', source: 'Agdistis', capture: false },
        suppressSeconds: 6,
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Blades of Attis — Dodge Exaflares!' },
        },
      },
      {
        id: 'P7S Bough of Attis Close',
        type: 'StartsUsing',
        netRegex: { id: '7821', source: 'Agdistis', capture: false },
        response: Responses.getOut(),
      },
      {
        id: 'P7S Bough of Attis Far',
        type: 'StartsUsing',
        netRegex: { id: '7826', source: 'Agdistis', capture: false },
        response: Responses.getIn(),
      },
      {
        id: 'P7S Hemitheos\'s Aero IV Second',
        type: 'StartsUsing',
        netRegex: { id: '7834', source: 'Agdistis', capture: false },
        response: Responses.knockback(),
      },
      {
        id: 'P7S Hemitheos\'s Holy Spread',
        type: 'StartsUsing',
        netRegex: { id: '7832', source: 'Agdistis', capture: false },
        suppressSeconds: 5,
        response: Responses.spread('alert'),
      },
      {
        id: 'P7S Shadow of Attis',
        type: 'StartsUsing',
        netRegex: { id: '782B', source: 'Agdistis', capture: false },
        infoText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Shadow of Attis — Towers Spawning (Watch Bird Knockback)' },
        },
      },
      {
        id: 'P7S Hemitheos\'s Glare',
        type: 'StartsUsing',
        netRegex: { id: '7828', source: 'Agdistis', capture: false },
        suppressSeconds: 5,
        alertText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Hemitheos\'s Glare — Chasing AoEs, Keep Moving!' },
        },
      },
      {
        id: 'P7S Light of Life Enrage',
        type: 'StartsUsing',
        netRegex: { id: '783F', source: 'Agdistis', capture: false },
        alarmText: (_data, _matches, output) => output.text(),
        outputStrings: {
          text: { en: 'Enrage!' },
        },
      },
    ],
  });
})();
